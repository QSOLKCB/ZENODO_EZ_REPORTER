import {test,expect} from "bun:test";
import {readFileSync} from "node:fs";
import * as motion from "../vendor/vanillajs/modules/motion2d/index.js";
import {FrameGate} from "../vendor/vanillajs/modules/frame-gate/index.js";
import {createSound2D} from "../vendor/vanillajs/modules/audio2d/index.js";
import * as robot from "../arcade/team-killer/model.mjs";
import * as pencil from "../arcade/pencil-pusher/model.mjs";

// Execute the real game adapters with fake DOM/RAF; no browser or WebGL claim.
class Target {
  constructor(){this.events={};this.textContent="";this.dataset={};this.hidden=false;}
  addEventListener(name,fn){(this.events[name]??=[]).push(fn);}
  emit(name,fields={}){const event={target:this,defaultPrevented:false,preventDefault(){this.defaultPrevented=true;},...fields};for(const fn of this.events[name]??[])fn(event);return event;}
  focus(){} setPointerCapture(){} setAttribute(){}
}
class Button extends Target{}
function fixture(slug,api){
  const source=readFileSync(new URL("../arcade/"+slug+"/game.mjs",import.meta.url),"utf8");
  const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new Button());return elements.get(id);};
  const canvas=new Target();elements.set("arena",canvas);
  Object.assign(canvas,{width:480,height:270,getContext:()=>new Proxy({},{get:(o,k)=>o[k]??(()=>{})})});
  const document=Object.assign(new Target(),{getElementById:get,querySelectorAll:()=>[],hasFocus:()=>true});
  const window=new Target(),pending=new Map();let serial=0,clock=0;
  const deps={...motion,...api,FrameGate,createSound2D,createCRTDisplay:()=>({present(){},mapPoint(u,v){return {u,v};}}),createCollection:()=>({sync(){},reset(){},observe(){},paint(){}}),document,window,HTMLButtonElement:Button,requestAnimationFrame:fn=>{pending.set(++serial,fn);return serial;},cancelAnimationFrame:id=>pending.delete(id)};
  const state=new Function(...Object.keys(deps),source.replace(/^import .*;\n/gm,"")+"\nreturn ()=>state;")(...Object.values(deps));
  function tick(n=1){for(let i=0;i<n;i++){clock+=17;const jobs=[...pending.values()];pending.clear();for(const fn of jobs)fn(clock);}}
  get("play").emit("click");tick(2);
  return {state,get,window,canvas,tick};
}
for(const [slug,api,counter] of [["team-killer",robot,"fired"],["pencil-pusher",pencil,"stamps"]]){
  test(slug+" display selector keeps native keys and cancels queued gameplay input",()=>{
    const f=fixture(slug,api),selector=f.get("display-mode");
    const before=f.state();
    // Queue movement and fire before focus transfers; neither may leak into the next tick.
    f.window.emit("keydown",{target:f.canvas,code:"KeyD",repeat:false});
    f.window.emit("keydown",{target:f.canvas,code:"Space",repeat:false});
    selector.emit("focus");
    for(const target of [selector,{parentElement:selector}]){
      for(const code of ["Space","ArrowRight","KeyP"]){
        const e=f.window.emit("keydown",{target,code,repeat:false});
        expect(e.defaultPrevented).toBe(false);
        f.window.emit("keyup",{target,code});
      }
    }
    f.tick(2);expect(f.state().body.x).toBe(before.body.x);expect(f.state()[counter]).toBe(before[counter]);
    expect(f.state().tick).toBeGreaterThan(before.tick);
    const e=f.window.emit("keydown",{target:f.canvas,code:"Space",repeat:false});
    f.window.emit("keyup",{target:f.canvas,code:"Space"});
    expect(e.defaultPrevented).toBe(true);f.tick(2);expect(f.state()[counter]).toBe(before[counter]+1);
    const x=f.state().body.x;
    f.window.emit("keydown",{target:f.canvas,code:"ArrowRight",repeat:false});
    f.window.emit("keyup",{target:f.canvas,code:"ArrowRight"});f.tick(2);
    expect(f.state().body.x).toBe(x+2*api.S);
  });
}

for(const [slug,api,counter] of [["team-killer",robot,"fired"],["pencil-pusher",pencil,"stamps"]]){
  test(slug+" collection controls do not leak queued game input",()=>{
    const f=fixture(slug,api),before=f.state();
    for(const id of ["music","clear-rankings","print-certificate"]){
      f.window.emit("keydown",{target:f.canvas,code:"KeyD",repeat:false});
      f.window.emit("keydown",{target:f.canvas,code:"Space",repeat:false});
      const button=f.get(id);button.emit("focus");
      for(const code of ["Space","ArrowRight","KeyP"]){
        expect(f.window.emit("keydown",{target:button,code,repeat:false}).defaultPrevented).toBe(false);
        f.window.emit("keyup",{target:button,code});
      }
      f.tick(2);
    }
    expect(f.state().body.x).toBe(before.body.x);expect(f.state()[counter]).toBe(before[counter]);
    expect(f.state().tick).toBeGreaterThan(before.tick);
  });
}
