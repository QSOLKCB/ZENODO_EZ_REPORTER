import {createScoreStore,resultFor,certificateText} from "./scores.mjs";
import {createEffects} from "./effects.mjs";
import {createMusic} from "./music.mjs";
function localStorageOrNull(){try{return globalThis.localStorage??null;}catch{return null;}}
export function showRankings(get,store){
 const scores=store.read();
 for(const [category,rows] of Object.entries(scores)){
   const el=get("rank-"+category);
   if(el)el.textContent=rows.length?rows.map((r,i)=>(i+1)+". "+r.ticks+" ticks · "+r.work+" completed · "+r.errors+" errors · "+r.rewrites+" rewrites").join("\n"):"No local victories yet.";
 }
 const status=get("ranking-status");if(status)status.textContent=store.persistent()?"Local browser scores · not independently verified":"Session-only scores · storage unavailable";
}
export function createCollection(game,get,{storage=localStorageOrNull(),host=window,makeAudio}={}){
 const store=createScoreStore(storage),effects=createEffects(),music=createMusic({game,button:get("music"),makeAudio});
 const cert=get("certificate"),print=get("print-certificate");let last=null;
 function reset(){effects.reset();last=null;cert.hidden=true;print.disabled=true;music.sync(false);}
 function observe(prev,next){
   effects.observe(game,prev,next);
   if(last)return;
   const result=resultFor(game,next);
   if(!result)return;
   last=result;store.record(result);get("certificate-result").textContent=certificateText(result);cert.hidden=false;print.disabled=false;showRankings(get,store);
 }
 print.addEventListener("click",()=>{if(last)host.print();});
 get("clear-rankings").addEventListener("click",()=>{store.clear();showRankings(get,store);});
 host.addEventListener("pageshow",()=>showRankings(get,store));
 host.addEventListener("storage",()=>showRankings(get,store));
 showRankings(get,store);reset();
 return {reset,observe,sync:music.sync,paint(ctx,tick){for(const p of effects.sample(tick)){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);}}};
}
