// Shared presentation-only contract. Coordinates are normalized, top-down.
export const MODES=Object.freeze(["pixel","crt","curved"]);
export const CURVATURE=0.045;
export function curvatureFor(mode){if(!MODES.includes(mode))throw new RangeError("unknown display mode");return mode==="curved"?CURVATURE:0;}
export function mapDisplayPoint(u,v,curvature=0){
  if(!Number.isFinite(u)||!Number.isFinite(v)||![0,CURVATURE].includes(curvature))throw new RangeError("invalid display coordinates");
  if(curvature===0)return {u,v};
  const x=2*u-1,y=2*v-1;
  return {u:(x*(1+curvature*y*y)+1)/2,v:(y*(1+curvature*x*x)+1)/2};
}
