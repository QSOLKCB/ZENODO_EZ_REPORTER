import {createBody2D,stepBody2D,MOTION2D_SCALE} from "../vendor/vanillajs/modules/motion2d/index.js";
import {withinRange2D} from "../vendor/vanillajs/modules/range2d/index.js";
export const SCALE=MOTION2D_SCALE,W=480,H=270,BEACON_COUNT=5;
export const beacons=Object.freeze([[92,45],[380,218],[240,135],[420,46],[54,220]].map(([x,y])=>Object.freeze({x:x*SCALE,y:y*SCALE})));
const bounds=Object.freeze({minX:10*SCALE,minY:10*SCALE,maxX:(W-10)*SCALE,maxY:(H-10)*SCALE});
const config={profile:"shmup",motor:{speed:512},bounds};
export function initialCalibration(){return Object.freeze({body:createBody2D({x:48*SCALE,y:45*SCALE}),score:0});}
export function stepCalibration(state,x=0,y=0){
  if(state.score===BEACON_COUNT)return state;
  const body=stepBody2D(state.body,{x,y},config);
  const score=state.score+(withinRange2D(body,beacons[state.score],12*SCALE)?1:0);
  return Object.freeze({body,score});
}
