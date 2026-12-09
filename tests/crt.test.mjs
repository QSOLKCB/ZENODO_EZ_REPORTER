import {test,expect} from "bun:test";
import {MODES,CURVATURE,curvatureFor,mapDisplayPoint} from "../arcade/crt-math.mjs";
import {createCRTDisplay,fragmentShader} from "../arcade/crt-display.mjs";
test("flat and raw displays map pointer identity",()=>{for(const mode of ["pixel","crt"])for(const [u,v] of [[0,0],[.5,.5],[.25,.75],[.1,.2],[1,1]])expect(mapDisplayPoint(u,v,curvatureFor(mode))).toEqual({u,v});});
test("curved sampling matches shader and preserves centre",()=>{expect(mapDisplayPoint(.5,.5,CURVATURE)).toEqual({u:.5,v:.5});for(const [u,v] of [[.1,.2],[.9,.8],[0,0],[1,1]]){const p=mapDisplayPoint(u,v,CURVATURE);const x=2*u-1,y=2*v-1;expect(p.u).toBe((x*(1+CURVATURE*y*y)+1)/2);expect(p.v).toBe((y*(1+CURVATURE*x*x)+1)/2);}});
test("invalid display settings rejected",()=>{expect(MODES.length).toBe(3);expect(()=>curvatureFor("unknown")).toThrow(RangeError);expect(()=>mapDisplayPoint(NaN,0)).toThrow(RangeError);expect(()=>mapDisplayPoint(0,0,1)).toThrow(RangeError);});

class Element {
  constructor(value=""){this.value=value;this.hidden=true;this.textContent="";this.events={};}
  addEventListener(name,fn){(this.events[name]??=[]).push(fn);}
  emit(name){for(const fn of this.events[name]??[])fn({preventDefault(){}});}
}
function fixture(){
  const source={width:480,height:270},output=new Element(),select=new Element("crt"),status=new Element();
  const calls={loads:0,renders:0,successful:0,lost:false,internalLost:false,fail:false};
  class Renderer{
    constructor(){this.debug={};output.addEventListener("webglcontextlost",()=>{calls.internalLost=true;});output.addEventListener("webglcontextrestored",()=>{calls.internalLost=false;});}
    setPixelRatio(){}
    setSize(w,h){calls.size=[w,h];}
    render(){calls.renders++;if(calls.internalLost)return;if(calls.fail)this.debug.onShaderError();else calls.successful++;}
    getContext(){return {isContextLost:()=>calls.lost};}
  }
  class Texture{constructor(s){calls.source=s;}}
  class Material{constructor(opts){Object.assign(this,opts);calls.material=this;}}
  const T={WebGLRenderer:Renderer,CanvasTexture:Texture,ShaderMaterial:Material,NearestFilter:1,Vector2:class{},Scene:class{add(){}},Camera:class{},PlaneGeometry:class{},Mesh:class{}};
  const options={source,output,select,status,loadThree:async()=>{calls.loads++;return T;}};
  return {options,calls,output,select,status,source};
}
async function flush(){await Promise.resolve();await Promise.resolve();await Promise.resolve();}
test("CRT loads once, uses same source, switches and restores without independent clock",async()=>{
  const f=fixture(),d=createCRTDisplay(f.options);
  expect(d.mode()).toBe("pixel");await flush();
  expect(d.mode()).toBe("crt");expect(f.calls.source).toBe(f.source);expect(f.calls.size).toEqual([960,540]);expect(f.output.hidden).toBe(false);
  const count=f.calls.renders;d.present();expect(f.calls.renders).toBe(count+1);
  f.select.value="curved";f.select.emit("change");expect(d.mode()).toBe("curved");expect(d.mapPoint(.1,.2)).toEqual(mapDisplayPoint(.1,.2,CURVATURE));
  f.calls.lost=true;f.output.emit("webglcontextlost");expect(d.mode()).toBe("pixel");expect(f.output.hidden).toBe(true);expect(d.mapPoint(.1,.2)).toEqual({u:.1,v:.2});
  f.calls.lost=false;f.output.emit("webglcontextrestored");await flush();expect(d.mode()).toBe("curved");
  f.select.value="pixel";f.select.emit("change");const n=f.calls.renders;d.present();expect(f.calls.renders).toBe(n);expect(f.output.hidden).toBe(true);
  f.select.value="crt";f.select.emit("change");expect(d.mode()).toBe("crt");expect(f.calls.loads).toBe(1);
});
test("failed import and shader fail closed to raw pixels",async()=>{
  const a=fixture(),d=createCRTDisplay({...a.options,loadThree:async()=>{throw Error("unavailable");}});await flush();
  expect(d.mode()).toBe("pixel");expect(a.output.hidden).toBe(true);
  const b=fixture(),e=createCRTDisplay(b.options);await flush();b.calls.fail=true;e.present();
  expect(e.mode()).toBe("pixel");expect(b.output.hidden).toBe(true);expect(e.mapPoint(.1,.2)).toEqual({u:.1,v:.2});
});
test("native selection during pending load remains native",async()=>{
  const f=fixture(),d=createCRTDisplay(f.options);f.select.value="pixel";f.select.emit("change");await flush();
  expect(d.mode()).toBe("pixel");expect(f.calls.renders).toBe(0);expect(f.output.hidden).toBe(true);
  f.select.value="curved";f.select.emit("change");expect(d.mode()).toBe("curved");expect(f.calls.loads).toBe(1);
});

test("two-times CRT output has alternating scanline intensity",()=>{expect(fragmentShader.includes("0.85+0.15*sin(6.2831853*uv.y*sourceSize.y)")).toBe(true);const scan=y=>0.85+0.15*Math.sin(6.2831853*y);expect(scan(.25)-scan(.75)).toBeGreaterThan(.29);});

// A browser can perform a microtask checkpoint between native listener callbacks.
test("paused CRT restores only after renderer internals are rebuilt",async()=>{
  const f=fixture(),d=createCRTDisplay(f.options);await flush();
  f.calls.lost=true;f.output.emit("webglcontextlost");expect(f.calls.internalLost).toBe(true);expect(f.output.hidden).toBe(true);
  const before=f.calls.successful;f.calls.lost=false;
  for(const fn of f.output.events.webglcontextrestored){fn({preventDefault(){}});await flush();}
  expect(f.calls.internalLost).toBe(false);expect(f.calls.successful).toBe(before+1);expect(d.mode()).toBe("crt");expect(f.output.hidden).toBe(false);
});
