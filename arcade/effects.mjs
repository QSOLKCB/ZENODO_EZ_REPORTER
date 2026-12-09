// Presentation only; no ambient random source, no mutation of game state.
export function createEffects(){
 let particles=[];
 function burst(x,y,tick,color,count=16){
   for(let i=0;i<count;i++){const a=i*Math.PI*2/count,velocity=1+(i%4)*.55;
     particles.push({x,y,vx:Math.cos(a)*velocity,vy:Math.sin(a)*velocity,born:tick,life:18+i%9,color});
   }particles=particles.slice(-192);
 }
 return {reset(){particles=[];},observe(game,prev,next){
   particles=particles.filter(p=>next.tick-p.born<p.life);
   if(game==="team-killer"){
     for(const t of prev.targets)if(!next.targets.some(n=>n.id===t.id))burst(t.x/256,270-t.y/256,next.tick,t.kind==="ally"?"#ffcb72":"#ff6d8e");
     if(next.damage>prev.damage)burst(next.body.x/256,270-next.body.y/256,next.tick,"#64f4e5");
   }else{
     for(const p of prev.files)if(p.kind==="zip"&&next.files.some(n=>n.id===p.id&&n.kind==="converted"))burst(p.x/256,270-p.y/256,next.tick,"#8df0a6");
     if(next.converted>prev.converted&&!next.files.some(p=>p.kind==="converted"&&!prev.files.some(q=>q.id===p.id&&q.kind==="converted")))burst(next.body.x/256,222,next.tick,"#8df0a6");
     if(next.bossHP<prev.bossHP||next.misses>prev.misses)burst(next.body.x/256,222,next.tick,next.misses>prev.misses?"#ff809d":"#ffcb72");
   }
 },sample(tick){return particles.filter(p=>tick>=p.born&&tick-p.born<p.life).map(p=>{const age=tick-p.born;return {x:Math.round(p.x+p.vx*age),y:Math.round(p.y+p.vy*age),size:age<9?3:2,color:p.color};});}};
}
