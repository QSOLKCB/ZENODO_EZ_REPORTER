import {createCollection} from "../collection.mjs";
import {createCRTDisplay} from "../crt-display.mjs";
import {S,W,H,STAMP_Y,LANES,GUARANTEED,initialGame,start,pause,rewrite,stepGame,review} from "./model.mjs";
import {FrameGate} from "../../vendor/vanillajs/modules/frame-gate/index.js";
import {createSound2D} from "../../vendor/vanillajs/modules/audio2d/index.js";
const $=id=>document.getElementById(id);
const canvas=$("arena"),ctx=canvas.getContext("2d"),gate=new FrameGate();
const crt=createCRTDisplay({source:canvas,output:$("crt-output"),select:$("display-mode"),status:$("display-status")});
const collection=createCollection("pencil-pusher",$);
const keys=new Set(),pointers=new Map(),pulses=new Set();
const bindings=Object.freeze({KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right",Space:"stamp"});
let state=initialGame(),raf=0,last=null,acc=0,lost=false,epoch=0,audio=null,sound=false,pending=false;
const voices=new Set(),tickMs=1000/60;
const banks=Object.fromEntries([["stamp",160,2400,"triangle",3600],["convert",880,4800,"square",1900],["error",92,4800,"noise",3500],["win",1040,7200,"triangle",4400]].map(([name,frequency,frames,wave,gain])=>[name,createSound2D({frames,events:[{id:1,sample:0,duration:frames,channel:0,frequency,wave,gain,seed:11}]}).renderAll()]));
function effect(name){if(!sound||!audio||audio.state!=="running")return;try{const p=banks[name],b=audio.createBuffer(1,p.length,48000),out=b.getChannelData(0);for(let i=0;i<p.length;i++)out[i]=p[i]/32768;const src=audio.createBufferSource();src.buffer=b;src.connect(audio.destination);voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();};src.start();}catch{/* optional sound */}}
function silence(){for(const v of voices){try{v.stop();}catch{}}voices.clear();}
function text(id,v){const el=$(id),s=String(v);if(el.textContent!==s)el.textContent=s;}
function clear(){keys.clear();pointers.clear();pulses.clear();}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;acc=0;clear();silence();collection.sync(false);}
function eligible(){return Boolean(ctx)&&!lost&&state.status==="playing"&&!document.hidden&&document.hasFocus();}
function schedule(){if(eligible()&&!raf)raf=requestAnimationFrame(loop);}
function held(d){return [...keys].some(k=>bindings[k]===d)||[...pointers.values()].includes(d)||pulses.has(d);}
function update(){const before=state;state=stepGame(state,{x:Number(held("right"))-Number(held("left")),stamp:held("stamp")});pulses.clear();collection.observe(before,state);if(state.stamps>before.stamps)effect("stamp");if(state.converted>before.converted||state.bossHP<before.bossHP)effect("convert");if(state.misses>before.misses)effect("error");if(state.status==="won")effect("win");if(state.status!=="playing")clear();}
function loop(t){raf=0;if(!eligible())return;if(last===null)last=t;acc+=Math.min(100,Math.max(0,t-last));last=t;let steps=0;while(acc>=tickMs&&steps<6&&eligible()){update();acc-=tickMs;steps++;}if(steps===6&&acc>=tickMs)acc=0;draw();schedule();}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function label(s,x,y,color,size=10){ctx.fillStyle=color;ctx.font="bold "+size+"px monospace";ctx.textAlign="center";ctx.fillText(s,x,y);ctx.textAlign="start";}
function fileSprite(x,y,kind){const color=kind==="zip"?"#ffcb72":kind==="converted"?"#8df0a6":"#64f4e5";rect(x-19,y-13,38,26,"#080c15");rect(x-18,y-12,36,24,color);rect(x-15,y-9,30,18,"#283045");label(kind==="zip"?".ZIP":".MD",x,y+3,color);if(kind==="zip"){rect(x+13,y-8,2,12,color);rect(x+11,y-3,5,2,color);}}
function paint(){
  rect(0,0,W,H,"#111728");
  for(let i=0;i<LANES.length;i++){const x=LANES[i];rect(x-49,0,98,H,"#1c2437");for(let y=-16+(state.tick%16);y<H;y+=16){rect(x-48,y,96,2,"#303a50");rect(x-44,y+3,5,3,"#66728b");rect(x+39,y+3,5,3,"#66728b");}rect(x-49,0,2,H,"#555477");rect(x+47,0,2,H,"#555477");label("LANE "+(i+1),x,12,"#ada5c4",9);}
  const y=H-STAMP_Y;rect(0,y-1,W,2,"#ffcb72");label("APPROVAL LINE",W-62,y-5,"#ffcb72",8);
  for(const p of state.files)fileSprite(p.x/S,H-p.y/S,p.kind);
  if(state.phase==="boss"){rect(187,y-33,106,65,"#090e1a");rect(190,y-30,100,60,"#ffcb72");rect(194,y-26,92,52,"#30304a");label("ZIP OF .MD",240,y-8,"#ffcb72",13);label("APPROVALS: "+state.bossHP,240,y+11,"#fff",10);label("TIME "+Math.ceil(state.bossTime/60),240,44,"#ffcb72");}
  const x=state.body.x/S;rect(x-5,y-15,10,30,"#f3ad59");rect(x-5,y-20,10,6,"#f7a5b2");rect(x-3,y-14,2,24,"#ffe3a1");rect(x+3,y-14,2,24,"#ac633b");rect(x-5,y+11,10,5,"#d7b48a");rect(x-2,y+16,4,5,"#20212c");if(state.cooldown){ctx.strokeStyle="#64f4e5";ctx.strokeRect(Math.round(x)-23,y-23,46,46);}
  collection.paint(ctx,state.tick);
  if(state.status==="won"||state.status==="lost"){rect(0,85,W,75,"#090d19");label(state.status==="won"?(state.rewrites?"EXECUTIVE VICTORY™":"SHIFT COMPLETE™"):"SHIFT FAILED™",W/2,119,state.status==="won"?"#64f4e5":"#ff809d",19);label(state.rewrites?"STARTING CONDITIONS REWRITTEN":"ORIGINAL CONDITIONS",W/2,142,"#ffcb72",10);}
}
function fillForm(){const c=state.conditions;$("goal").value=c.goal;$("start-credit").value=c.credit;$("miss-limit").value=c.missLimit;$("speed").value=c.speed;$("preapprove").checked=c.preapproveBoss;}
function draw(){
  collection.sync(eligible());
 if(ctx&&!lost&&gate.present({key:state.tick+":"+state.status+":"+state.rewrites,width:canvas.width,height:canvas.height,contextEpoch:epoch},paint))crt.present();
 const c=state.conditions;
 text("score",state.converted+" / "+c.goal);text("misses",state.misses+" / "+c.missLimit);text("credit",c.credit);text("rewrites",state.rewrites);text("stamps",state.stamps);text("protected",state.protected);text("boss",c.preapproveBoss?"PRE-APPROVED":state.bossHP);text("ticks",state.tick);text("review",review(state));
 text("run",!ctx||lost?"DISPLAY UNAVAILABLE":state.status.toUpperCase()+" / "+(state.rewrites?"REWRITTEN":"ORIGINAL"));
 text("play",state.status==="playing"?"Pause / Executive Override™":state.status==="paused"?"Resume shift":state.status==="ready"?"Start shift":"Start new shift");
 $("play").disabled=!ctx||lost;$("restart").disabled=!ctx||lost;$("override").hidden=state.status!=="paused";
}
function pauseShift(){if(state.status!=="playing")return;state=pause(state);stop();fillForm();text("override-note","Paused. Starting conditions may now be rewritten.");draw();}
function reset(){if(!ctx||lost)return;stop();state=start(initialGame());collection.reset();gate.invalidate();canvas.focus({preventScroll:true});draw();schedule();}
function play(){if(!ctx||lost)return;if(state.status==="playing"){pauseShift();return;}if(state.status==="won"||state.status==="lost"){reset();return;}state=start(state);clear();canvas.focus({preventScroll:true});draw();schedule();}
function apply(c){if(state.status!=="paused")return;try{const n=rewrite(state,c);stop();state=n;collection.reset();gate.invalidate();fillForm();text("override-note","Starting conditions rewritten. Shift reset and still paused. Resume to enact the new rules.");draw();}catch(e){text("override-note","Rejected: "+e.message);}}
$("play").addEventListener("click",play);$("restart").addEventListener("click",reset);
$("apply").addEventListener("click",()=>apply({goal:$("goal").valueAsNumber,credit:$("start-credit").valueAsNumber,missLimit:$("miss-limit").valueAsNumber,speed:$("speed").valueAsNumber,preapproveBoss:$("preapprove").checked}));
$("guarantee").addEventListener("click",()=>apply(GUARANTEED));
$("sound").addEventListener("click",async()=>{if(pending)return;pending=true;const b=$("sound");b.disabled=true;try{if(sound){sound=false;silence();}else{audio??=new AudioContext();await audio.resume();sound=audio.state==="running";}}catch{sound=false;}finally{pending=false;b.disabled=false;b.setAttribute("aria-pressed",String(sound));b.textContent=sound?"Sound on":"Sound off";}});
const displaySelect=$("display-mode");
displaySelect.addEventListener("focus",clear);
for(const id of ["music","clear-rankings","print-certificate"])$(id).addEventListener("focus",clear);
window.addEventListener("keydown",e=>{if(e.target===displaySelect||e.target?.parentElement===displaySelect||["music","clear-rankings","print-certificate"].some(id=>e.target===$(id)))return;if(e.ctrlKey||e.altKey||e.metaKey)return;if(e.code==="KeyP"&&state.status==="playing"&&!e.repeat){e.preventDefault();pauseShift();return;}if(!eligible()||!Object.hasOwn(bindings,e.code)||(e.code==="Space"&&e.target instanceof HTMLButtonElement))return;e.preventDefault();keys.add(e.code);if(!e.repeat)pulses.add(bindings[e.code]);});
window.addEventListener("keyup",e=>keys.delete(e.code));
for(const b of document.querySelectorAll("[data-control]")){const d=b.dataset.control;b.addEventListener("pointerdown",e=>{if(!eligible()||e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,d);pulses.add(d);});for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,e=>{if(pointers.delete(e.pointerId)&&event==="pointercancel")pulses.delete(d);});b.addEventListener("click",e=>{if(e.detail===0&&eligible())pulses.add(d);});}
window.addEventListener("blur",pauseShift);window.addEventListener("pagehide",pauseShift);document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseShift();else draw();});
canvas.addEventListener("contextlost",e=>{e.preventDefault();lost=true;pauseShift();draw();});canvas.addEventListener("contextrestored",()=>{lost=false;epoch++;gate.invalidate();draw();});
draw();
