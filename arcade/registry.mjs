// Original local allowlist. Concept entries have no launch action.
export const cartridges=Object.freeze([
  Object.freeze({id:"calibration",title:"QUANTUM CALIBRATION™",art:"[ ◇ ]",status:"playable",description:"Collect five imaginary beacons in the engine acceptance deck."}),
  Object.freeze({id:"team-killer",title:"TEAM-KILLER™",art:"[ + ]",status:"playable",description:"Retire your fictional robot squad, then survive three enemy waves alone."}),
  Object.freeze({id:"pencil-pusher",title:"PENCIL PUSHER™",art:"[ ZIP ]",status:"playable",description:"Convert fictional ZIPs into Markdown, or pause and rewrite the rules to guarantee victory."})
]);
export function canLaunch(id){return cartridges.some(c=>c.id===id&&c.status==="playable");}
