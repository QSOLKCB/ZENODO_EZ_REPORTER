// Original fictional arcade simulation. No real targets or external effects.
import {createBody2D,stepBody2D,direction2D,MOTION2D_SCALE} from "../../vendor/vanillajs/modules/motion2d/index.js";
import {withinRange2D} from "../../vendor/vanillajs/modules/range2d/index.js";
const S=MOTION2D_SCALE,W=480,H=270,MAX_HP=5,WAVES=3;
export {S,W,H,MAX_HP,WAVES};
const bounds=Object.freeze({minX:12*S,minY:12*S,maxX:(W-12)*S,maxY:(H-12)*S});
const movement=Object.freeze({profile:"shmup",motor:Object.freeze({speed:512}),bounds});
const dirs=Array.from({length:16},(_,i)=>direction2D(i));
const allies=Object.freeze([[155,135],[325,135],[240,218]].map(([x,y],i)=>Object.freeze({id:i+1,x:x*S,y:y*S,hp:1,kind:"ally"})));
const spawns=Object.freeze([[20,25],[460,245],[20,245],[460,25],[240,252],[240,18]]);
export function aimHeading(dx,dy,fallback=0){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||(!dx&&!dy))return fallback;
  let best=-Infinity,heading=fallback;
  const scale=Math.max(Math.abs(dx),Math.abs(dy));
  for(let i=0;i<dirs.length;i++){const [x,y]=dirs[i],dot=(dx/scale)*x+(dy/scale)*y;if(dot>best){best=dot;heading=i;}}
  return heading;
}

export function initialGame(){
  return {tick:0,phase:"squad",wave:0,briefing:0,body:createBody2D({x:240*S,y:135*S}),aim:0,hp:MAX_HP,cooldown:0,invulnerable:0,targets:allies.map(a=>({...a})),shots:[],nextShot:1,removed:0,defeated:0,fired:0,hits:0,damage:0};
}

function spawnWave(wave){
  return Array.from({length:wave+2},(_,i)=>({id:wave*10+i,x:spawns[i][0]*S,y:spawns[i][1]*S,hp:wave===3?2:1,kind:"enemy"}));
}

function beginWave(s,wave){
  return {...s,phase:"wave",wave,briefing:60,targets:spawnWave(wave),shots:[],cooldown:0};
}

export function stepGame(s,input={}){
  if(s.phase==="won"||s.phase==="lost")return s;
  const x=input.x??0,y=input.y??0,fire=input.fire??false;
  if(![-1,0,1].includes(x)||![-1,0,1].includes(y)||typeof fire!=="boolean"|| (input.aim!=null&&(!Number.isInteger(input.aim)||input.aim<0||input.aim>15)))throw new RangeError("invalid game controls");
  const body=stepBody2D(s.body,{x,y},movement);
  const aim=input.aim??aimHeading(x,y,s.aim);
  let n={...s,body,aim,tick:s.tick+1,cooldown:Math.max(0,s.cooldown-1),invulnerable:Math.max(0,s.invulnerable-1)};
  if(s.briefing>0)return {...n,briefing:s.briefing-1};
  let shots=s.shots;
  if(fire&&n.cooldown===0){
    const [dx,dy]=dirs[aim];
    shots=[...shots,{id:n.nextShot,x:body.x,y:body.y,vx:Math.round(dx*6*S/4096),vy:Math.round(dy*6*S/4096),life:85}];
    n.nextShot++;n.fired++;n.cooldown=10;
  }
  let targets=s.targets.map(t=>{
    if(t.kind==="ally")return {...t};
    const dx=body.x-t.x,dy=body.y-t.y,heading=aimHeading(dx,dy);
    const [ux,uy]=dirs[heading],speed=144+s.wave*40;
    const mx=dx===0&&dy===0?0:Math.round(ux*speed/4096),my=dx===0&&dy===0?0:Math.round(uy*speed/4096);
    return {...t,x:Math.max(bounds.minX,Math.min(bounds.maxX,t.x+mx)),y:Math.max(bounds.minY,Math.min(bounds.maxY,t.y+my))};
  });
  const retained=[];
  for(const p of shots){
    const q={...p,x:p.x+p.vx,y:p.y+p.vy,life:p.life-1};
    const hit=targets.find(t=>t.hp>0&&withinRange2D(q,t,11*S));
    if(hit){hit.hp--;n.hits++;if(hit.hp===0){if(hit.kind==="ally")n.removed++;else n.defeated++;}continue;}
    if(q.life>0&&q.x>=0&&q.x<=W*S&&q.y>=0&&q.y<=H*S)retained.push(q);
  }
  targets=targets.filter(t=>t.hp>0);n.targets=targets;n.shots=retained;
  if(s.phase==="wave"&&n.invulnerable===0&&targets.some(t=>withinRange2D(body,t,16*S))){
    n.hp--;n.damage++;n.invulnerable=60;
  }
  if(n.hp===0)return {...n,phase:"lost",shots:[]};
  if(targets.length===0){
    if(s.phase==="squad")return beginWave(n,1);
    if(s.wave===WAVES)return {...n,phase:"won",shots:[]};
    return beginWave(n,s.wave+1);
  }
  return n;
}

export function review(s){
  if(s.phase==="won")return "Against all management forecasts, the robot survived. Please submit an explanation for this unexpected efficiency.";
  if(s.phase==="lost")return "Internal opposition eliminated. External opposition remains operational. Management has declared the restructuring a success.";
  if(s.phase==="squad")return "PHASE I — Retire three fictional support robots.";
  if(s.briefing>0)return "PHASE II — Wave "+s.wave+" incoming. Reposition during the warning.";
  return "PHASE II — Strategic isolation. No support robots remain.";
}
