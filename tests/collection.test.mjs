import {test,expect} from "bun:test";
import {SCORE_KEY,validRecord,resultFor,normalizeScores,insertScore,createScoreStore,certificateText} from "../arcade/scores.mjs";
import {createCollection} from "../arcade/collection.mjs";
import {createEffects} from "../arcade/effects.mjs";
import {composeTrack,createMusic} from "../arcade/music.mjs";
import {DEFAULT,GUARANTEED,initialGame,start,pause,rewrite,stepGame} from "../arcade/pencil-pusher/model.mjs";
const record=(category,ticks)=>({category,ticks,work:category==="robot"?12:category==="empirical"?8:0,errors:0,rewrites:category==="executive"?1:0});
test("only terminal victories recorded and executive stays separate",()=>{
 expect(resultFor("pencil-pusher",initialGame())).toBeNull();
 const s=stepGame(start(rewrite(pause(start(initialGame())),GUARANTEED)));
 const r=resultFor("pencil-pusher",s);expect(r).toEqual(record("executive",1));
 expect(resultFor("pencil-pusher",{...s,rewrites:0,converted:8})).toBeNull();
 const original={...s,conditions:DEFAULT,rewrites:0,converted:8,tick:1322};
 expect(resultFor("pencil-pusher",original)).toEqual(record("empirical",1322));
 expect(certificateText(r).includes("REWRITTEN CONDITIONS")).toBe(true);
 expect(certificateText(resultFor("pencil-pusher",original)).includes("ORIGINAL CONDITIONS")).toBe(true);
 expect(resultFor("team-killer",{phase:"lost",tick:50})).toBeNull();
});
test("rankings bounded sorted deduplicated and isolated",()=>{
 let s=normalizeScores(null);for(let i=10;i>=1;i--)s=insertScore(s,record("empirical",i));
 s=insertScore(s,record("empirical",1));s=insertScore(s,record("executive",1));s=insertScore(s,record("robot",20));
 expect(s.empirical.map(r=>r.ticks)).toEqual([1,2,3,4,5]);expect(s.executive.length).toBe(1);expect(s.robot.length).toBe(1);
 expect(normalizeScores({empirical:[record("executive",1),{...record("empirical",2),rewrites:1}]}).empirical).toEqual([]);
 expect(validRecord({...record("robot",1),ticks:Infinity})).toBe(false);
});
test("score store persists and clears only its own key",()=>{
 const data=new Map([["unrelated","keep"]]),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const a=createScoreStore(storage);a.record(record("executive",1));
 const b=createScoreStore(storage);expect(b.read().executive.length).toBe(1);expect(b.persistent()).toBe(true);
 b.clear();expect(data.has(SCORE_KEY)).toBe(false);expect(data.get("unrelated")).toBe("keep");expect(a.read().executive).toEqual([]);
});
test("denied storage and malformed JSON do not prevent play",()=>{
 const fail=()=>{throw Error("blocked");},a=createScoreStore({getItem:fail,setItem:fail,removeItem:fail});
 a.record(record("robot",10));expect(a.read().robot.length).toBe(1);expect(a.persistent()).toBe(false);a.clear();expect(a.read().robot.length).toBe(0);
 const b=createScoreStore({getItem:()=>"{broken",setItem:fail});expect(b.read().empirical).toEqual([]);b.record(record("empirical",50));expect(b.read().empirical.length).toBe(1);
});
test("particle bursts deterministic bounded and resettable",()=>{
 const a=createEffects(),b=createEffects(),prev={tick:1,targets:[{id:1,x:2560,y:2560,kind:"ally"}],damage:0},next={tick:2,targets:[],damage:0};
 a.observe("team-killer",prev,next);b.observe("team-killer",prev,next);expect(a.sample(2)).toEqual(b.sample(2));expect(a.sample(2).length).toBe(16);
 for(let i=0;i<30;i++)a.observe("team-killer",prev,next);expect(a.sample(2).length).toBe(192);expect(a.sample(100).length).toBe(0);a.reset();expect(a.sample(2)).toEqual([]);
});
test("both original chip loops are bounded deterministic and different",()=>{
 const a=composeTrack("team-killer"),b=composeTrack("pencil-pusher");expect(a.frames).toBe(192000);expect(b.frames).toBe(192000);expect(a.eventCount).toBe(40);expect(a.renderRange(0,512)).toEqual(composeTrack("team-killer").renderRange(0,512));
 const other=b.renderRange(0,512);expect(a.renderRange(0,512).some((v,i)=>v!==other[i])).toBe(true);expect(()=>composeTrack("unknown")).toThrow(RangeError);
});
function audioFixture(){
 const calls={start:0,stop:0,disconnect:0,buffers:0};
 const audio={state:"running",resume:async()=>{},destination:{},createBuffer:(channels,n)=>{calls.buffers++;const data=new Float32Array(n);return {getChannelData:()=>data};},createBufferSource:()=>({connect(){},start(){calls.start++;},stop(){calls.stop++;},disconnect(){calls.disconnect++;}})};
 const button={textContent:"",disabled:false,setAttribute(){},addEventListener(){}};
 return {calls,audio,button};
}
test("music is opt-in and a single loop follows pause resume mute",async()=>{
 const f=audioFixture(),m=createMusic({game:"team-killer",button:f.button,makeAudio:()=>f.audio});m.sync(true);expect(f.calls.start).toBe(0);await m.toggle();expect(f.calls.start).toBe(1);
 m.sync(true);expect(f.calls.start).toBe(1);m.sync(false);expect(f.calls.stop).toBe(1);m.sync(true);expect(f.calls.start).toBe(2);expect(f.calls.buffers).toBe(1);await m.toggle();expect(f.calls.stop).toBe(2);
});
test("pending audio activation cannot start music after pause",async()=>{
 const f=audioFixture();let release;f.audio.resume=()=>new Promise(resolve=>{release=resolve;});const m=createMusic({game:"pencil-pusher",button:f.button,makeAudio:()=>f.audio});
 m.sync(true);const pending=m.toggle();m.sync(false);release();await pending;expect(f.calls.start).toBe(0);m.sync(true);expect(f.calls.start).toBe(1);m.sync(false);
});

test("collection controller records a win once, prints only current certificate and resets",()=>{
 const data=new Map(),calls={write:0,print:0},storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{calls.write++;data.set(k,v);},removeItem:k=>data.delete(k)};
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,{textContent:"",hidden:false,disabled:false,events:{},setAttribute(){},addEventListener(n,fn){this.events[n]=fn;}});return els.get(id);};
 const host={print(){calls.print++;},addEventListener(){}};
 const c=createCollection("pencil-pusher",get,{storage,host});
 expect(get("certificate").hidden).toBe(true);get("print-certificate").events.click();expect(calls.print).toBe(0);
 const before=start(rewrite(pause(start(initialGame())),GUARANTEED)),after=stepGame(before);
 c.observe(before,after);c.observe(before,after);
 expect(calls.write).toBe(1);expect(get("certificate").hidden).toBe(false);expect(get("certificate-result").textContent.includes("REWRITTEN CONDITIONS")).toBe(true);
 expect(get("rank-executive").textContent.includes("1 ticks")).toBe(true);expect(get("rank-empirical").textContent).toBe("No local victories yet.");
 get("print-certificate").events.click();expect(calls.print).toBe(1);
 get("clear-rankings").events.click();expect(data.has(SCORE_KEY)).toBe(false);expect(get("certificate").hidden).toBe(false);
 c.reset();expect(get("certificate").hidden).toBe(true);get("print-certificate").events.click();expect(calls.print).toBe(1);
});
