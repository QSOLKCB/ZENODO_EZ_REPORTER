import {createArtwork} from "./artwork.mjs";
import {createScoreStore} from "./scores.mjs";
import {showRankings} from "./collection.mjs";
import {cartridges,canLaunch} from "./registry.mjs";
import {initialCalibration,stepCalibration,beacons,SCALE,W,H,BEACON_COUNT} from "./calibration.mjs";
import {FrameGate} from "../vendor/vanillajs/modules/frame-gate/index.js";
import {createSound2D} from "../vendor/vanillajs/modules/audio2d/index.js";
const $=id=>document.getElementById(id);
let storage=null;try{storage=globalThis.localStorage;}catch{}
const scores=createScoreStore(storage);
showRankings($,scores);
$("clear-rankings").addEventListener("click",()=>{scores.clear();showRankings($,scores);});
window.addEventListener("pageshow",()=>showRankings($,scores));
window.addEventListener("storage",()=>showRankings($,scores));
const attract=$("attract-toggle");
let attractOn=true;
attract.addEventListener("click",()=>{attractOn=!attractOn;$("cartridges").classList.toggle("still-art",!attractOn);$("attract-copy").classList.toggle("still-art",!attractOn);attract.textContent=attractOn?"Attract animation on":"Attract animation off";attract.setAttribute("aria-pressed",String(attractOn));});
const canvas=$("playfield"),deck=$("calibration"),ctx=canvas.getContext("2d");
const gate=new FrameGate(),keys=new Set(),pointers=new Map();
const controls={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"};
const tickMs=1000/60;
let state=initialCalibration(),active=false,focused=document.hasFocus(),raf=0,last=null,acc=0,sound=false,audio=null,epoch=0,contextLost=false,soundPending=false;
const ping=createSound2D({frames:4800,events:[{id:1,sample:0,duration:4800,channel:0,frequency:660,gain:4800,wave:"triangle"}]});
function playPing(){if(!sound||!audio||audio.state!=="running")return;try{const pcm=ping.renderAll(),buffer=audio.createBuffer(1,pcm.length,ping.sampleRate),out=buffer.getChannelData(0);for(let i=0;i<pcm.length;i++)out[i]=pcm[i]/32768;const src=audio.createBufferSource();src.buffer=buffer;src.connect(audio.destination);src.start();}catch{/* Audio is optional. */}}
function clearInputs(){keys.clear();pointers.clear();}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=null;acc=0;clearInputs();}
function running(){return active&&focused&&!document.hidden&&!contextLost&&state.score<BEACON_COUNT;}
function start(){if(running()&&!raf)raf=requestAnimationFrame(loop);}
function direction(d){return [...keys].some(k=>controls[k]===d)||[...pointers.values()].includes(d);}
function update(x,y){const prior=state.score;state=stepCalibration(state,x,y);if(prior!==state.score)playPing();if(state.score===BEACON_COUNT)clearInputs();}
function draw(){
  if(!ctx||contextLost)return;
  const {body,score}=state;const key=body.x+":"+body.y+":"+score;
  gate.present({key,width:canvas.width,height:canvas.height,contextEpoch:epoch},()=>{
    ctx.fillStyle="#0b1021";ctx.fillRect(0,0,W,H);
    ctx.strokeStyle="#252d4c";ctx.lineWidth=1;
    for(let x=0;x<W;x+=24){ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,H);ctx.stroke();}
    for(let y=0;y<H;y+=24){ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(W,y+.5);ctx.stroke();}
    if(score<BEACON_COUNT){const p=beacons[score],x=p.x/SCALE,y=H-p.y/SCALE;ctx.strokeStyle="#ffcb72";ctx.lineWidth=2;ctx.strokeRect(x-10,y-10,20,20);ctx.fillStyle="#ffcb72";ctx.fillRect(x-3,y-3,6,6);}
    const x=body.x/SCALE,y=H-body.y/SCALE;ctx.fillStyle="#64f4e5";ctx.fillRect(x-7,y-7,14,14);ctx.strokeStyle="#fff";ctx.strokeRect(x-7.5,y-7.5,15,15);
  });
  const scoreText="BEACONS "+score+" / "+BEACON_COUNT, statusText=score===BEACON_COUNT?"CALIBRATION COMPLETE™":running()?"OPERATIONAL":"STANDBY";
  if($("score").textContent!==scoreText)$("score").textContent=scoreText;
  if($("run-status").textContent!==statusText)$("run-status").textContent=statusText;
}
function loop(t){raf=0;if(!running())return;if(last===null)last=t;acc+=Math.min(100,Math.max(0,t-last));last=t;let steps=0;while(acc>=tickMs&&steps<6&&running()){update(Number(direction("right"))-Number(direction("left")),Number(direction("up"))-Number(direction("down")));acc-=tickMs;steps++;}if(steps===6&&acc>=tickMs)acc=0;draw();start();}
function reset(){stop();state=initialCalibration();gate.invalidate();draw();start();}
function launch(id){if(!canLaunch(id)||!ctx)return;active=true;deck.hidden=false;reset();$("calibration-title").focus();}
function close(){active=false;stop();deck.hidden=true;document.getElementById("launch-calibration")?.focus();}
for(const card of cartridges){const el=document.createElement("article");el.className="cartridge";const art=createArtwork(card.id);const tag=document.createElement("span");tag.className="tag";tag.textContent=card.status==="playable"?(card.id==="calibration"?"PLAYABLE ENGINE DEMO":"PLAYABLE CARTRIDGE"):"CONCEPT / COMING SOON";const title=document.createElement("h3");title.textContent=card.title;const p=document.createElement("p");p.textContent=card.description;const button=document.createElement("button");button.type="button";button.id="launch-"+card.id;button.disabled=!canLaunch(card.id)||(card.id==="calibration"&&!ctx);button.textContent=canLaunch(card.id)?button.disabled?"Canvas unavailable":"Insert cartridge":"Not implemented";if(!button.disabled)button.addEventListener("click",()=>{if(card.id==="team-killer")location.assign(new URL("./team-killer/",location.href).href);else if(card.id==="pencil-pusher")location.assign(new URL("./pencil-pusher/",location.href).href);else launch(card.id);});el.append(art,tag,title,p,button);$("cartridges").append(el);}
$("close-deck").addEventListener("click",close);$("restart-deck").addEventListener("click",reset);
$("sound-toggle").addEventListener("click",async()=>{if(soundPending)return;soundPending=true;const button=$("sound-toggle");button.disabled=true;try{if(sound){sound=false;}else{audio??=new AudioContext();await audio.resume();sound=audio.state==="running";}}catch{sound=false;}finally{soundPending=false;button.disabled=false;button.setAttribute("aria-pressed",String(sound));button.textContent=sound?"Sound on":"Sound off";}});
window.addEventListener("keydown",e=>{if(!running()||!Object.hasOwn(controls,e.code)||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();keys.add(e.code);});
window.addEventListener("keyup",e=>keys.delete(e.code));
window.addEventListener("blur",()=>{focused=false;stop();if(active)draw();});
window.addEventListener("focus",()=>{focused=true;if(active){draw();start();}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else{focused=document.hasFocus();if(active){draw();start();}}});
canvas.addEventListener("contextlost",e=>{e.preventDefault();contextLost=true;stop();if(active)$("run-status").textContent="DISPLAY UNAVAILABLE";});
canvas.addEventListener("contextrestored",()=>{contextLost=false;epoch++;gate.invalidate();if(active){draw();start();}});
for(const b of document.querySelectorAll("[data-dir]")){
 const d=b.dataset.dir;
 b.addEventListener("pointerdown",e=>{if(!running()||e.button!==0)return;b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,d);});
 for(const evt of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(evt,e=>pointers.delete(e.pointerId));
 b.addEventListener("click",e=>{if(e.detail!==0||!running())return;update(Number(d==="right")-Number(d==="left"),Number(d==="up")-Number(d==="down"));draw();});
}
