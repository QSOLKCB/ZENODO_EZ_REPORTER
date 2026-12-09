// Local, untrusted arcade records. No player identity or network.
export const SCORE_KEY="zenodo-ez-reporter.arcade.v2.scores";
export const CATEGORIES=Object.freeze(["robot","empirical","executive"]);
const MAX=5, LIMIT=1000000000;
const integer=(n,min=0,max=LIMIT)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function validRecord(r){
 if(!r||typeof r!=="object"||!CATEGORIES.includes(r.category)||!integer(r.ticks,1)||!integer(r.work)||!integer(r.errors)||!integer(r.rewrites))return false;
 if(r.category==="robot")return r.work===12&&r.errors<=4&&r.rewrites===0;
 if(r.category==="empirical")return r.work===8&&r.errors<=3&&r.rewrites===0;
 return r.work<=12&&r.errors<=98&&r.rewrites>=1;
}
export function resultFor(game,s){
 if(game==="team-killer"&&s.phase==="won"){
   const r={category:"robot",ticks:s.tick,work:s.defeated,errors:s.damage,rewrites:0};
   return validRecord(r)?r:null;
 }
 if(game==="pencil-pusher"&&s.status==="won"){
   if(s.rewrites===0){const c=s.conditions;if(!c||c.goal!==8||c.credit!==0||c.missLimit!==4||c.speed!==2||c.preapproveBoss!==false)return null;}
   const r={category:s.rewrites>0?"executive":"empirical",ticks:s.tick,work:s.converted,errors:s.misses,rewrites:s.rewrites};
   return validRecord(r)?r:null;
 }
 return null;
}
function compare(a,b){return a.ticks-b.ticks||a.errors-b.errors||b.work-a.work||a.rewrites-b.rewrites;}
function clean(r){return {category:r.category,ticks:r.ticks,work:r.work,errors:r.errors,rewrites:r.rewrites};}
export function normalizeScores(value){
 const out={robot:[],empirical:[],executive:[]};
 if(!value||typeof value!=="object")return out;
 for(const category of CATEGORIES){
   const rows=Array.isArray(value[category])?value[category].slice(0,100):[];
   const seen=new Set();
   out[category]=rows.filter(r=>validRecord(r)&&r.category===category).map(clean).sort(compare).filter(r=>{const k=JSON.stringify(r);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,MAX);
 }
 return out;
}
export function insertScore(scores,r){
 const next=normalizeScores(scores);
 if(!validRecord(r))return next;
 next[r.category]=[r,...next[r.category]];
 return normalizeScores(next);
}
export function createScoreStore(storage){
 let memory=normalizeScores(null),persistent=false;
 function read(){try{const raw=storage?.getItem(SCORE_KEY);if(storage){memory=normalizeScores(raw&&raw.length<=32768?JSON.parse(raw):null);persistent=true;}}catch{persistent=false;}return normalizeScores(memory);}
 read();
 return {read(){if(persistent)read();return normalizeScores(memory);},
   record(r){if(persistent)read();memory=insertScore(memory,r);try{if(storage){storage.setItem(SCORE_KEY,JSON.stringify(memory));persistent=true;}}catch{persistent=false;}return normalizeScores(memory);},
   clear(){memory=normalizeScores(null);try{storage?.removeItem(SCORE_KEY);persistent=Boolean(storage);}catch{persistent=false;}return normalizeScores(memory);},
   persistent:()=>persistent};
}
export function certificateText(r){
 if(!validRecord(r))return "";
 const title=r.category==="executive"?"EXECUTIVE VICTORY™ — REWRITTEN CONDITIONS":r.category==="empirical"?"EMPIRICAL VICTORY™ — ORIGINAL CONDITIONS":"STRATEGIC ISOLATION™ — ROBOT VICTORY";
 return title+" | "+r.ticks+" ticks | "+r.work+" "+(r.category==="robot"?"opponents defeated":"ZIP conversions")+" | "+r.errors+" errors/damage | "+r.rewrites+" rewrites";
}
