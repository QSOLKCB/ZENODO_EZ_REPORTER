// Original geometric cabinet art. No imported artwork.
const NS="http://www.w3.org/2000/svg";
export function createArtwork(id,doc=document){
 const svg=doc.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 240 112");svg.setAttribute("class","cartridge-art");svg.setAttribute("aria-hidden","true");
 let parent=svg;
 function node(tag,attrs){const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n;}
 const rect=(x,y,width,height,fill,extra={})=>node("rect",{x,y,width,height,fill,...extra});
 rect(0,0,240,112,"#12152b");
 for(let i=0;i<8;i++)node("path",{d:"M0 "+(i*16)+"H240",stroke:"#303052","stroke-width":1});
 if(id==="team-killer"){
   for(const [x,y,c] of [[40,35,"#ffcb72"],[120,28,"#64f4e5"],[190,52,"#ff6d8e"]]){
     parent=node("g",{class:"spark"});rect(x-13,y,26,27,c);rect(x-9,y-8,18,12,c);rect(x-7,y+5,14,5,"#17253c");rect(x-4,y+6,2,2,"#fff");rect(x+2,y+6,2,2,"#fff");parent=svg;
   }rect(142,47,15,3,"#64f4e5");
 }else if(id==="pencil-pusher"){
   for(let i=0;i<3;i++){rect(30+i*65,0,47,112,"#242b43");parent=node("g",{class:"spark"});rect(37+i*65,15+i*15,33,24,i===1?"#64f4e5":"#ffcb72");rect(42+i*65,22+i*15,23,10,"#30304a");parent=svg;}
   rect(0,88,240,2,"#ffcb72");rect(115,76,10,30,"#f3ad59");rect(115,72,10,6,"#f7a5b2");
 }else{for(let i=0;i<5;i++)rect(30+i*42,38+(i%2)*20,13,13,i===2?"#64f4e5":"#ffcb72",{class:"spark"});}
 return svg;
}
