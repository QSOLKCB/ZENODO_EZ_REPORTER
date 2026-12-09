import {createSound2D} from "../vendor/vanillajs/modules/audio2d/index.js";
export function composeTrack(game){
 if(!["team-killer","pencil-pusher"].includes(game))throw new RangeError("unknown track");
 const melody=game==="team-killer"?[220,330,440,330,196,294,392,294,220,330,494,440,196,294,330,247]:[262,330,392,523,294,349,440,587,262,330,392,659,294,349,440,392];
 const frames=192000,events=[];
 for(let i=0;i<16;i++){
   events.push({id:i+1,sample:i*12000,duration:8500,channel:0,frequency:melody[i],gain:1400,wave:"square"});
   if(i%2===0)events.push({id:33+i,sample:i*12000,duration:18000,channel:1,frequency:i<8?110:98,gain:2000,wave:"triangle"});
   events.push({id:65+i,sample:i*12000,duration:1200,channel:2,frequency:100,gain:i%2?400:900,wave:"noise",seed:i+1});
 }
 return createSound2D({frames,events});
}
// Music is independent of existing effects. No timers; loop a single buffer.
export function createMusic({game,button,makeAudio=()=>new AudioContext()}){
 let enabled=false,playing=false,pending=false,audio=null,buffer=null,source=null;
 function stop(){if(source){const old=source;source=null;try{old.stop();}catch{}try{old.disconnect();}catch{}}}
 function sync(on){
   playing=Boolean(on);
   if(!playing||!enabled||!audio||audio.state!=="running"){stop();return;}
   if(source)return;
   try{
     if(!buffer){const track=composeTrack(game),pcm=track.renderAll();buffer=audio.createBuffer(1,pcm.length,track.sampleRate);const out=buffer.getChannelData(0);for(let i=0;i<pcm.length;i++)out[i]=pcm[i]/32768;}
     const node=audio.createBufferSource();node.buffer=buffer;node.loop=true;node.connect(audio.destination);source=node;node.start();
   }catch{stop();enabled=false;label();}
 }
 function label(){button.textContent=enabled?"Music on":"Music off";button.setAttribute("aria-pressed",String(enabled));}
 async function toggle(){
   if(pending)return;
   if(enabled){enabled=false;stop();label();return;}
   pending=true;button.disabled=true;
   try{audio??=makeAudio();await audio.resume();enabled=audio.state==="running";sync(playing);}
   catch{enabled=false;stop();}finally{pending=false;button.disabled=false;label();}
 }
 button.addEventListener("click",toggle);label();
 return {sync,stop,toggle};
}
