import * as THREE from "./vendor/three/three.module.min.js";
const stage=document.getElementById("core-stage"), canvas=document.getElementById("core-canvas"), status=document.getElementById("core-status"), toggle=document.getElementById("core-toggle"), fallback=stage.querySelector(".core-fallback");
const motion=matchMedia("(prefers-reduced-motion: reduce)");
let renderer,scene,camera,assembly,particleCloud,rings=[],frame=0,last=0,visible=true,paused=motion.matches,lost=false,ready=false,resizeObserver,intersectionObserver;
function fallbackMode(message){ready=false;stop();canvas.hidden=true;fallback.hidden=false;toggle.disabled=true;status.textContent=message;}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
function eligible(){return ready&&!lost&&!paused&&visible&&!document.hidden;}
function start(){if(eligible()&&!frame)frame=requestAnimationFrame(tick);}
function tick(t){frame=0;if(!eligible())return;const dt=last?Math.min((t-last)/1000,.05):0;last=t;assembly.rotation.y+=dt*.22;assembly.rotation.x+=dt*.08;particleCloud.rotation.y-=dt*.035;rings.forEach((r,i)=>{r.rotation.z+=dt*(i%2?-.12:.16);});renderer.render(scene,camera);start();}
function draw(){if(ready&&!lost)renderer.render(scene,camera);}
function resize(){if(!ready||lost)return;const w=stage.clientWidth,h=stage.clientHeight;if(w<1||h<1)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
function setPaused(value){paused=value;toggle.textContent=paused?"Resume animation":"Pause animation";status.textContent=paused?"Decorative core · paused":"Decorative core · operational";if(paused){stop();draw();}else start();}
function seeded(){let s=0x12345678;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
try{
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x101324,0);
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(0,1.1,9.5);camera.lookAt(0,0,0);
  assembly=new THREE.Group();scene.add(assembly);
  const geo=new THREE.IcosahedronGeometry(1.08,2);
  const inner=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x9973ff,wireframe:true,transparent:true,opacity:.75}));assembly.add(inner);
  const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(.85,1),new THREE.MeshBasicMaterial({color:0x5a38ca,transparent:true,opacity:.23}));assembly.add(shell);
  for(let i=0;i<4;i++){
    const g=new THREE.Group();g.rotation.set(i*.72+.25,i*.57+.4,i*.4);
    const torus=new THREE.Mesh(new THREE.TorusGeometry(1.48+i*.23,.018,8,96),new THREE.MeshBasicMaterial({color:i%2?0x65e8ed:0xb69aff,transparent:true,opacity:.85}));g.add(torus);
    for(let j=0;j<6;j++){const a=j*Math.PI/3+i*.5;const n=new THREE.Mesh(new THREE.OctahedronGeometry(.067),new THREE.MeshBasicMaterial({color:i%2?0x65e8ed:0xf0ddff}));n.position.set(Math.cos(a)*(1.48+i*.23),Math.sin(a)*(1.48+i*.23),0);g.add(n);}
    assembly.add(g);rings.push(g);
  }
  const rnd=seeded(),positions=new Float32Array(480*3);
  for(let i=0;i<480;i++){const u=rnd()*2-1,a=rnd()*Math.PI*2,r=2.4+rnd()*2.2,q=Math.sqrt(1-u*u);positions[i*3]=r*q*Math.cos(a);positions[i*3+1]=r*u;positions[i*3+2]=r*q*Math.sin(a);}
  const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(positions,3));particleCloud=new THREE.Points(pg,new THREE.PointsMaterial({color:0xa7a2f8,size:.035,transparent:true,opacity:.7}));scene.add(particleCloud);
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();lost=true;fallbackMode("Decorative core · WebGL unavailable");});
  ready=true;canvas.hidden=false;fallback.hidden=true;toggle.disabled=false;
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);
  intersectionObserver=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();else stop();});intersectionObserver.observe(stage);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else start();});
  motion.addEventListener("change",e=>setPaused(e.matches));
  toggle.addEventListener("click",()=>setPaused(!paused));
  resize();setPaused(paused);
}catch(error){fallbackMode("Decorative core · static fallback");}
