import {MODES,curvatureFor,mapDisplayPoint} from "./crt-math.mjs";
const loadDefault=()=>import("../vendor/three/three.module.min.js");
export const vertexShader=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}
`;
export const fragmentShader=`
uniform sampler2D picture;
uniform vec2 sourceSize;
uniform float curvature;
varying vec2 vUv;
void main(){
 vec2 p=vUv*2.0-1.0;
 vec2 uv=(p*(1.0+curvature*p.yx*p.yx)+1.0)*0.5;
 if(any(lessThan(uv,vec2(0.0)))||any(greaterThan(uv,vec2(1.0)))){gl_FragColor=vec4(0.015,0.02,0.035,1.0);return;}
 vec2 d=1.0/sourceSize;
 vec3 c=texture2D(picture,uv).rgb;
 vec3 glow=(texture2D(picture,clamp(uv+vec2(d.x,0.0),0.0,1.0)).rgb+
 texture2D(picture,clamp(uv-vec2(d.x,0.0),0.0,1.0)).rgb+
 texture2D(picture,clamp(uv+vec2(0.0,d.y),0.0,1.0)).rgb+
 texture2D(picture,clamp(uv-vec2(0.0,d.y),0.0,1.0)).rgb)*0.25;
 c=c*1.13+max(glow-c,vec3(0.0))*0.16;
 float scan=0.85+0.15*sin(6.2831853*uv.y*sourceSize.y);
 float stripe=mod(floor(gl_FragCoord.x),3.0);
 vec3 mask=vec3(0.94);
 if(stripe<1.0)mask.r=1.0;else if(stripe<2.0)mask.g=1.0;else mask.b=1.0;
 float vignette=1.0-0.10*dot(p,p);
 gl_FragColor=vec4(clamp(c*scan*mask*vignette,0.0,1.0),1.0);
}
`;

// The Canvas 2D remains authoritative, visible on failure, and owns all input.
// No independent animation loop. Upload only on a new source frame or mode change.
export function createCRTDisplay({source,output,select,status,loadThree=loadDefault}){
 let requested=MODES.includes(select.value)?select.value:"crt",active="pixel",resources=null,failed=false,lost=false,dirty=true,initializing=false;
 function show(mode,message){active=mode;output.hidden=mode==="pixel";if(status.textContent!==message)status.textContent=message;}
 function raw(message){show("pixel",message);}
 function render(){
   if(requested==="pixel"){raw("PIXEL / NATIVE CANVAS");return;}
   if(failed||lost||!resources){raw(lost?"PIXEL / WEBGL CONTEXT LOST":failed?"PIXEL / WEBGL UNAVAILABLE":"PIXEL / CRT INITIALISING");return;}
   if(!dirty&&active===requested)return;
   try{
     const {renderer,texture,material,scene,camera}=resources;
     material.uniforms.curvature.value=curvatureFor(requested);
     texture.needsUpdate=true;
     renderer.render(scene,camera);
     if(renderer.getContext().isContextLost()){lost=true;dirty=true;raw("PIXEL / WEBGL CONTEXT LOST");return;}
     if(failed)throw Error("CRT shader unavailable");
     dirty=false;show(requested,requested==="curved"?"CRT / CURVED PHOSPHOR":"CRT / FLAT PHOSPHOR");
   }catch{if(lost){dirty=true;raw("PIXEL / WEBGL CONTEXT LOST");}else{failed=true;raw("PIXEL / WEBGL UNAVAILABLE");}}
 }
 async function init(){
   if(initializing||resources||failed||requested==="pixel")return;
   initializing=true;
   try{
     const T=await loadThree();
     const renderer=new T.WebGLRenderer({canvas:output,alpha:false,antialias:false,powerPreference:"low-power"});
     renderer.setPixelRatio(1);renderer.setSize(source.width*2,source.height*2,false);
     renderer.debug.onShaderError=()=>{failed=true;};
     const texture=new T.CanvasTexture(source);
     texture.minFilter=T.NearestFilter;texture.magFilter=T.NearestFilter;texture.generateMipmaps=false;
     const material=new T.ShaderMaterial({uniforms:{picture:{value:texture},sourceSize:{value:new T.Vector2(source.width,source.height)},curvature:{value:0}},vertexShader,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false});
     const scene=new T.Scene(),camera=new T.Camera(),geometry=new T.PlaneGeometry(2,2);
     const quad=new T.Mesh(geometry,material);quad.frustumCulled=false;scene.add(quad);
     resources={renderer,texture,material,scene,camera,geometry};
     // Three registers its restoration listener in the renderer constructor.
     // Register after it, so the retained frame is drawn only after its synchronous rebuild.
     output.addEventListener("webglcontextlost",e=>{e.preventDefault();lost=true;dirty=true;raw("PIXEL / WEBGL CONTEXT LOST");});
     output.addEventListener("webglcontextrestored",()=>{lost=false;dirty=true;render();});
     dirty=true;render();
   }catch{failed=true;raw("PIXEL / WEBGL UNAVAILABLE");}
   finally{initializing=false;}
 }
 function choose(){
   requested=MODES.includes(select.value)?select.value:"pixel";
   dirty=true;render();if(requested!=="pixel")void init();
 }
 select.addEventListener("change",choose);
 choose();
 return Object.freeze({
   present(){dirty=true;render();},
   mapPoint(u,v){return mapDisplayPoint(u,v,curvatureFor(active));},
   mode(){return active;}
 });
}
