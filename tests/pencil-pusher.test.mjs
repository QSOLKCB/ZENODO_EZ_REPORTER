import {test,expect} from "bun:test";
import * as api from "../arcade/pencil-pusher/model.mjs";
function normalRoute(api){
  let s=api.start(api.initialGame());
  for(let i=0;i<5000&&s.status==="playing";i++){
    const t=s.files.filter(p=>p.kind==="zip").sort((a,b)=>a.y-b.y)[0];
    const next=s.phase==="boss"?240*api.S:t?.x??s.body.x;
    const x=Math.sign(next-s.body.x);
    const stamp=s.phase==="boss"?Math.abs(s.body.x-next)<=24*api.S:!!t&&Math.abs(s.body.x-t.x)<=14*api.S&&Math.abs(t.y-api.STAMP_Y*api.S)<=18*api.S;
    s=api.stepGame(s,{x,stamp});
  }
  return s;
}
test("original rules admit a complete win with deterministic replay",()=>{const a=normalRoute(api);expect(a.status).toBe("won");expect(a.rewrites).toBe(0);expect(a.converted).toBe(8);expect(a.bossHP).toBe(0);expect(a).toEqual(normalRoute(api));});
test("idle shift loses and terminal state is fixed",()=>{let s=api.start(api.initialGame());for(let i=0;i<5000&&s.status==="playing";i++)s=api.stepGame(s);expect(s.status).toBe("lost");expect(s.misses).toBe(4);expect(api.stepGame(s)).toBe(s);});
test("pause freezes and rejects rewriting while active",()=>{const s=api.stepGame(api.start(api.initialGame()),{x:1});expect(()=>api.rewrite(s,api.GUARANTEED)).toThrow(Error);const p=api.pause(s);expect(api.stepGame(p,{x:1,stamp:true})).toBe(p);expect(api.start(p).status).toBe("playing");});
test("guaranteed override resets conditions and wins only on resumed tick",()=>{const p=api.pause(api.start(api.initialGame()));const r=api.rewrite(p,api.GUARANTEED);expect(r.status).toBe("paused");expect(r.tick).toBe(0);expect(r.rewrites).toBe(1);expect(api.stepGame(r)).toBe(r);const w=api.stepGame(api.start(r));expect(w.status).toBe("won");expect(w.converted).toBe(0);expect(api.review(w).includes("predetermined")).toBe(true);expect(api.initialGame().rewrites).toBe(0);});
test("multiple overrides retain rewrite count and custom conditions",()=>{let s=api.pause(api.start(api.initialGame()));s=api.rewrite(s,{...api.DEFAULT,goal:4,credit:2});s=api.rewrite(s,{...api.DEFAULT,speed:4});expect(s.rewrites).toBe(2);expect(s.conditions.speed).toBe(4);expect(s.conditions.goal).toBe(8);expect(s.spawned).toBe(0);});
test("conditions reject invalid ranges and invalid types",()=>{for(const c of [{...api.DEFAULT,goal:-1},{...api.DEFAULT,credit:13},{...api.DEFAULT,missLimit:0},{...api.DEFAULT,speed:5},{...api.DEFAULT,preapproveBoss:"true"},{...api.DEFAULT,extra:1}])expect(()=>api.validateConditions(c)).toThrow(Error);});
test("movement uses pinned integer subunits and stamps have cooldown",()=>{const s=api.start(api.initialGame());let n=api.stepGame(s,{x:1,stamp:true});expect(n.body.x-s.body.x).toBe(2*api.S);expect(n.stamps).toBe(1);for(let i=0;i<11;i++)n=api.stepGame(n,{stamp:true});expect(n.stamps).toBe(1);n=api.stepGame(n,{stamp:true});expect(n.stamps).toBe(2);expect(s.tick).toBe(0);});
test("Markdown errors and ZIP misses are accounted for separately",()=>{let s=api.start(api.initialGame());const file={id:1,kind:"md",x:s.body.x,y:(api.STAMP_Y+2)*api.S,speed:2};s={...s,tick:1,files:[file]};const n=api.stepGame(s,{stamp:true});expect(n.misses).toBe(1);expect(n.converted).toBe(0);expect(n.files.length).toBe(0);const a=api.stepGame({...s,files:[{...file,y:21*api.S}]});expect(a.protected).toBe(1);expect(a.misses).toBe(0);});

test("converted ZIP visibly becomes MD and cannot be converted twice",()=>{let s=api.start(api.initialGame());s={...s,tick:1,files:[{id:1,kind:"zip",x:s.body.x,y:(api.STAMP_Y+2)*api.S,speed:2}]};let n=api.stepGame(s,{stamp:true});expect(n.converted).toBe(1);expect(n.files[0].kind).toBe("converted");n=api.stepGame({...n,cooldown:0},{stamp:true});expect(n.converted).toBe(1);expect(n.misses).toBe(0);n=api.stepGame({...n,files:[{...n.files[0],y:21*api.S}]});expect(n.protected).toBe(0);expect(n.files.length).toBe(0);});
