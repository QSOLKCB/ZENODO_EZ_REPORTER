import {createCollection} from "../collection.mjs";
import {createCRTDisplay} from "../crt-display.mjs";
import {S,W,H,MAX_HP,WAVES,aimHeading,initialGame,stepGame,review} from "./model.mjs";
import {direction2D} from "../../vendor/vanillajs/modules/motion2d/index.js";
import {FrameGate} from "../../vendor/vanillajs/modules/frame-gate/index.js";
import {createSound2D} from "../../vendor/vanillajs/modules/audio2d/index.js";

const $=id=>document.getElementById(id);
const canvas=$("arena"),ctx=canvas.getContext("2d"),gate=new FrameGate();
const crt=createCRTDisplay({source:canvas,output:$("crt-output"),select:$("display-mode"),status:$("display-status")});
const collection=createCollection("team-killer",$);
const controls=Object.freeze({KeyW:"up",ArrowUp:"up",KeyS:"down",ArrowDown:"down",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right",Space:"fire"});
const keys=new Set(),pointers=new Map(),pulses=new Set();
const tickMs=1000/60;
let state=initialGame(),started=false,paused=true,contextLost=false,epoch=0,raf=0,last=null,acc=0,aimPoint=null,queuedAim=null,firePointer=null;
let audio=null,sound=false,audioPending=false;
const voices=new Set();
const banks=Object.fromEntries([["shot",720,1800,"square",2200],["hit",180,4800,"triangle",5400],["damage",80,6000,"noise",3800]].map(([name,frequency,frames,wave,gain])=>[name,createSound2D({frames,events:[{id:1,sample:0,duration:frames,channel:0,frequency,wave,gain,seed:17}]}).renderAll()]));
function effect(name){
  if(!sound||!audio||audio.state!=="running")return;
  try{
    const pcm=banks[name],buf=audio.createBuffer(1,pcm.length,48000),data=buf.getChannelData(0);
    for(let i=0;i<pcm.length;i++)data[i]=pcm[i]/32768;
    const source=audio.createBufferSource();source.buffer=buf;source.connect(audio.destination);
    voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();};source.start();
  }catch{/* optional audio */}
}
function silence(){for(const source of voices){try{source.stop();}catch{/* already stopped */}}voices.clear();}
function setText(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=String(value);}
function terminal(){return state.phase==="won"||state.phase==="lost";}
function eligible(){return Boolean(ctx)&&!contextLost&&started&&!paused&&!document.hidden&&document.hasFocus()&&!terminal();}
function clearInputs(){keys.clear();pointers.clear();pulses.clear();firePointer=null;aimPoint=null;queuedAim=null;}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;acc=0;clearInputs();silence();collection.sync(false);}
function start(){if(eligible()&&!raf)raf=requestAnimationFrame(loop);}
function pause(){paused=true;stop();draw();}
function reset(){stop();state=initialGame();collection.reset();started=true;paused=false;gate.invalidate();draw();canvas.focus({preventScroll:true});start();}
function held(d){return [...keys].some(k=>controls[k]===d)||[...pointers.values()].includes(d)||pulses.has(d)||(d==="fire"&&firePointer!==null);}
function point(e){const rect=canvas.getBoundingClientRect(),sx=(e.clientX-rect.left-canvas.clientLeft)/Math.max(1,canvas.clientWidth),sy=(e.clientY-rect.top-canvas.clientTop)/Math.max(1,canvas.clientHeight);return {u:sx,v:sy};}
function update(){
  const x=Number(held("right"))-Number(held("left")),y=Number(held("up"))-Number(held("down"));
  const target=aimPoint??queuedAim;
  const mapped=target?crt.mapPoint(target.u,target.v):null;
  const aim=mapped?aimHeading(mapped.u*W*S-state.body.x,(1-mapped.v)*H*S-state.body.y,state.aim):null;
  const prev=state;state=stepGame(state,{x,y,aim,fire:held("fire")});pulses.clear();queuedAim=null;collection.observe(prev,state);
  if(state.fired>prev.fired)effect("shot");if(state.hits>prev.hits)effect("hit");if(state.damage>prev.damage)effect("damage");
  if(terminal()){clearInputs();paused=true;}
}
function loop(t){
  raf=0;if(!eligible())return;
  if(last===null)last=t;
  acc+=Math.min(100,Math.max(0,t-last));last=t;let count=0;
  while(acc>=tickMs&&count<6&&eligible()){update();acc-=tickMs;count++;}
  if(count===6&&acc>=tickMs)acc=0;
  draw();start();
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function robot(x,y,color,kind,hp,aim){
  // Original geometric pixel sprites, not borrowed game assets.
  rect(x-10,y+8,20,4,"#070a14");rect(x-9,y-7,18,15,"#141827");
  rect(x-7,y-10,14,5,color);rect(x-9,y-5,18,11,color);rect(x-7,y-9,12,1,"#d8e7ef");rect(x-7,y+4,14,2,"#243044");
  rect(x-5,y-3,10,5,"#17253c");rect(x-3,y-2,2,2,"#eafcff");rect(x+2,y-2,2,2,"#eafcff");
  rect(x-8,y+6,5,4,"#7688a4");rect(x+3,y+6,5,4,"#7688a4");
  rect(x-12,y-3,3,7,color);rect(x+9,y-3,3,7,color);
  if(kind==="player"){const [dx,dy]=direction2D(aim);rect(x+dx*13/4096-2,y-dy*13/4096-2,5,5,"#eefaff");}
  if(kind==="enemy"&&hp===2){rect(x-6,y-14,12,2,"#ffb174");}
}
function paint(){
  rect(0,0,W,H,"#0d1425");
  for(let y=0;y<H;y+=24)for(let x=0;x<W;x+=24){if(((x+y)/24)%2===0)rect(x,y,24,24,"#101a2d");}
  ctx.strokeStyle="#23364d";ctx.lineWidth=1;
  for(let x=0;x<W;x+=24){ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,H);ctx.stroke();}
  for(let y=0;y<H;y+=24){ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(W,y+.5);ctx.stroke();}
  ctx.strokeStyle="#655181";ctx.strokeRect(3.5,3.5,W-7,H-7);
  for(const [x,y] of [[12,12],[W-24,12],[12,H-24],[W-24,H-24]]){rect(x,y,12,2,"#a07bd5");rect(x,y,2,12,"#a07bd5");}
  for(const p of state.shots){const px=p.x/S,py=H-p.y/S;rect(px-p.vx/S*.5-2,py+p.vy/S*.5-2,4,4,"#36738f");rect(px-3,py-3,6,6,"#64c7e8");rect(px-1,py-1,2,2,"#fff");}
  for(const t of state.targets)robot(t.x/S,H-t.y/S,t.kind==="ally"?"#ffcb72":"#ff6d8e",t.kind,t.hp,0);
  const x=state.body.x/S,y=H-state.body.y/S;
  if(state.hp>0){robot(x,y,"#64f4e5","player",state.hp,state.aim);if(state.invulnerable){ctx.strokeStyle="#82dbff";ctx.strokeRect(Math.round(x)-15.5,Math.round(y)-15.5,31,31);}}
  else{rect(x-9,y-3,18,6,"#46516b");rect(x-3,y-9,6,18,"#46516b");}
  collection.paint(ctx,state.tick);
  if(state.briefing>0||terminal()){
    rect(0,9,W,23,"#070b17");ctx.fillStyle=state.phase==="lost"?"#ff809d":"#ffcb72";ctx.font="bold 11px monospace";ctx.textAlign="center";
    ctx.fillText(terminal()?(state.phase==="won"?"SHIFT COMPLETE™":"RESTRUCTURING COMPLETE™"):"WAVE "+state.wave+" / INCOMING",W/2,24);ctx.textAlign="start";
  }
}
function draw(){
  collection.sync(eligible());
  if(ctx&&!contextLost&&gate.present({key:state.tick,width:canvas.width,height:canvas.height,contextEpoch:epoch},paint))crt.present();
  setText("phase",state.phase==="squad"?"I / SQUAD":state.phase==="wave"?"II / "+state.wave+" OF "+WAVES:state.phase.toUpperCase());
  setText("hp",state.hp+" / "+MAX_HP);setText("removed",state.removed+" / 3");setText("defeated",state.defeated+" / 12");
  setText("fired",state.fired);setText("hits",state.hits);setText("damage",state.damage);setText("ticks",state.tick);setText("review",review(state));
  setText("run",!ctx||contextLost?"DISPLAY UNAVAILABLE":terminal()?"SHIFT ENDED":!started?"READY":paused?"PAUSED":state.briefing?"WAVE WARNING":"OPERATIONAL");
  setText("play",terminal()?"Start new shift":!started?"Start shift":paused?"Resume":"Pause");
  $("play").disabled=!ctx||contextLost;$("restart").disabled=!ctx||contextLost;
}
$("play").addEventListener("click",()=>{
  if(!ctx||contextLost)return;
  if(!started||terminal()){reset();return;}
  if(!paused){pause();return;}
  paused=false;clearInputs();canvas.focus({preventScroll:true});draw();start();
});
$("restart").addEventListener("click",reset);
$("sound").addEventListener("click",async()=>{
  if(audioPending)return;
  audioPending=true;const b=$("sound");b.disabled=true;
  try{if(sound){sound=false;silence();}else{audio??=new AudioContext();await audio.resume();sound=audio.state==="running";}}
  catch{sound=false;}finally{audioPending=false;b.disabled=false;b.setAttribute("aria-pressed",String(sound));b.textContent=sound?"Sound on":"Sound off";}
});
const displaySelect=$("display-mode");
displaySelect.addEventListener("focus",clearInputs);
for(const id of ["music","clear-rankings","print-certificate"])$(id).addEventListener("focus",clearInputs);
window.addEventListener("keydown",e=>{
  if(e.target===displaySelect||e.target?.parentElement===displaySelect||["music","clear-rankings","print-certificate"].some(id=>e.target===$(id)))return;
  if(!eligible()||!Object.hasOwn(controls,e.code)||e.ctrlKey||e.altKey||e.metaKey||(e.code==="Space"&&e.target instanceof HTMLButtonElement))return;
  e.preventDefault();keys.add(e.code);if(!e.repeat)pulses.add(controls[e.code]);
});
window.addEventListener("keyup",e=>keys.delete(e.code));
canvas.addEventListener("pointermove",e=>{if(eligible()&&(e.pointerType==="mouse"||e.pointerId===firePointer)){aimPoint=point(e);if(e.pointerId===firePointer&&pulses.has("fire"))queuedAim=aimPoint;}});
canvas.addEventListener("pointerdown",e=>{
  if(!eligible()||e.button!==0||firePointer!==null)return;
  e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);firePointer=e.pointerId;aimPoint=point(e);queuedAim=aimPoint;pulses.add("fire");
});
for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,e=>{
  if(firePointer!==e.pointerId)return;firePointer=null;if(event==="pointercancel"){pulses.delete("fire");queuedAim=null;}if(e.pointerType!=="mouse"||event!=="pointerup")aimPoint=null;
});
canvas.addEventListener("pointerleave",()=>{if(firePointer===null)aimPoint=null;});
for(const b of document.querySelectorAll("[data-control]")){
  const d=b.dataset.control;
  b.addEventListener("pointerdown",e=>{
    if(!eligible()||e.button!==0)return;
    e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,d);pulses.add(d);if(d!=="fire"){aimPoint=null;queuedAim=null;}
  });
  for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,e=>{if(pointers.delete(e.pointerId)&&event==="pointercancel")pulses.delete(d);});
  b.addEventListener("click",e=>{if(e.detail===0&&eligible()){pulses.add(d);if(d!=="fire"){aimPoint=null;queuedAim=null;}}});
}
window.addEventListener("blur",pause);
window.addEventListener("pagehide",pause);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();else draw();});
canvas.addEventListener("contextlost",e=>{e.preventDefault();contextLost=true;pause();});
canvas.addEventListener("contextrestored",()=>{contextLost=false;epoch++;gate.invalidate();draw();});
draw();
