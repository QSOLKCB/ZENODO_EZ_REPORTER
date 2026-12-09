// Fictional archive simulation. No filesystem, uploads or external effects.
import {createBody2D,stepBody2D} from "../../vendor/vanillajs/modules/motion2d/index.js";
import {withinRange2D} from "../../vendor/vanillajs/modules/range2d/index.js";
export const S=256,W=480,H=270,STAMP_Y=48,LANES=Object.freeze([120,240,360]),MAX_FILES=24;
export const DEFAULT=Object.freeze({"goal":8,"credit":0,"missLimit":4,"speed":2,"preapproveBoss":false});
export const GUARANTEED=Object.freeze({"goal":0,"credit":0,"missLimit":99,"speed":1,"preapproveBoss":true});
const bounds=Object.freeze({minX:16*S,maxX:(W-16)*S,minY:STAMP_Y*S,maxY:(STAMP_Y+1)*S});
const motor={profile:"shmup",motor:{speed:512},bounds};
export function validateConditions(c){
  if(!c||typeof c!=="object"||Object.keys(c).length!==5||!["goal","credit","missLimit","speed","preapproveBoss"].every(k=>Object.hasOwn(c,k)))throw new TypeError("invalid starting conditions");
  for(const [key,lo,hi] of [["goal",0,12],["credit",0,12],["missLimit",1,99],["speed",1,4]])if(!Number.isInteger(c[key])||c[key]<lo||c[key]>hi)throw new RangeError(key+" out of range");
  if(typeof c.preapproveBoss!=="boolean")throw new TypeError("invalid boss policy");
  return Object.freeze({goal:c.goal,credit:c.credit,missLimit:c.missLimit,speed:c.speed,preapproveBoss:c.preapproveBoss});
}

export function initialGame(c=DEFAULT,rewrites=0){
  return {conditions:validateConditions(c),rewrites,status:"ready",phase:"conveyor",tick:0,body:createBody2D({x:240*S,y:STAMP_Y*S}),files:[],spawned:0,converted:0,misses:0,protected:0,cooldown:0,stamps:0,bossHP:3,bossTime:240};
}

export function start(s){return s.status==="ready"||s.status==="paused"?{...s,status:"playing"}:s;}

export function pause(s){return s.status==="playing"?{...s,status:"paused"}:s;}

export function rewrite(s,c){
  if(s.status!=="paused")throw new Error("Executive Override requires a paused shift");
  const n=initialGame(c,s.rewrites+1);
  return {...n,status:"paused"};
}

function finish(s,win){return {...s,status:win?"won":"lost",files:[]};}

export function stepGame(s,input={}){
  if(s.status!=="playing")return s;
  const x=input.x??0,stamp=input.stamp??false;
  if(![-1,0,1].includes(x)||typeof stamp!=="boolean")throw new RangeError("invalid controls");
  const c=s.conditions;
  let n={...s,tick:s.tick+1,body:stepBody2D(s.body,{x},motor),cooldown:Math.max(0,s.cooldown-1)};
  if(n.phase==="conveyor"&&c.credit+n.converted>=c.goal){
    if(c.preapproveBoss)return finish(n,true);
    return {...n,phase:"boss",files:[],cooldown:0};
  }
  const hit=stamp&&n.cooldown===0;
  if(hit){n.stamps++;n.cooldown=12;}
  if(n.phase==="boss"){
    if(hit&&withinRange2D(n.body,{x:240*S,y:STAMP_Y*S},32*S))n.bossHP--;
    if(n.bossHP===0)return finish(n,true);
    n.bossTime--;
    return n.bossTime===0?finish(n,false):n;
  }
  const files=s.files.map(p=>({...p,y:p.y-p.speed*S}));
  if(n.spawned<MAX_FILES&&(n.tick-1)%95===0){
    const i=n.spawned,kind=i%4===3?"md":"zip",lane=[0,1,2,1][i%4];
    files.push({id:i+1,kind,x:LANES[lane]*S,y:244*S,speed:Math.min(4,c.speed+Math.floor(i/8))});
    n.spawned++;
  }
  const kept=[];
  let used=false;
  for(const p of files){
    if(hit&&!used&&p.kind!=="converted"&&withinRange2D(n.body,p,24*S)){
      used=true;
      if(p.kind==="zip"){n.converted++;kept.push({...p,kind:"converted"});continue;}
      n.misses++;continue;
    }
    if(p.y<20*S){if(p.kind==="zip")n.misses++;else if(p.kind==="md")n.protected++;continue;}
    kept.push(p);
  }
  n.files=kept;
  if(n.misses>=c.missLimit)return finish(n,false);
  if(c.credit+n.converted>=c.goal){
    if(c.preapproveBoss)return finish(n,true);
    return {...n,phase:"boss",files:[],cooldown:0};
  }
  if(n.spawned===MAX_FILES&&kept.length===0)return finish(n,false);
  return n;
}

export function review(s){
  if(s.status==="won")return s.rewrites?"EXECUTIVE VICTORY™ — Starting conditions rewritten. Result administratively predetermined.":"ARCHIVE SHIFT COMPLETE™ — Victory achieved under original conditions.";
  if(s.status==="lost")return "PRODUCTIVITY FAILURE™ — The committee recommends revising the starting conditions.";
  if(s.status==="paused")return "Executive Override™ available. Change the starting conditions, not the evidence.";
  if(s.phase==="boss")return "THE ONTOLOGICAL ZIP PARADOX™ — ZIP containing only Markdown. Apply three stamps at the centre.";
  return "Convert ZIPs to Markdown. Leave existing Markdown alone.";
}
