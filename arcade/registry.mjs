// Original local allowlist. Concept entries have no launch action.
export const cartridges=Object.freeze([
  Object.freeze({id:"calibration",title:"QUANTUM CALIBRATION™",art:"[ ◇ ]",status:"playable",description:"Collect five imaginary beacons in the engine acceptance deck."}),
  Object.freeze({id:"team-killer",title:"TEAM-KILLER™",art:"[ + ]",status:"concept",description:"A fictional robot arcade combat concept. Future cartridge; not implemented."}),
  Object.freeze({id:"pencil-pusher",title:"PENCIL PUSHER™",art:"[ ZIP ]",status:"concept",description:"A fictional archive conveyor puzzle. Future cartridge; not implemented."})
]);
export function canLaunch(id){return cartridges.some(c=>c.id===id&&c.status==="playable");}
