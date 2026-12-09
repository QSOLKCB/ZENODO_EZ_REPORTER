import {test,expect} from "bun:test";
import {MODES,CURVATURE,curvatureFor,mapDisplayPoint} from "../arcade/crt-math.mjs";
test("flat and raw displays map pointer identity",()=>{for(const mode of ["pixel","crt"])for(const [u,v] of [[0,0],[.5,.5],[.25,.75],[1,1]])expect(mapDisplayPoint(u,v,curvatureFor(mode))).toEqual({u,v});});
test("curved sampling matches shader and preserves centre",()=>{expect(mapDisplayPoint(.5,.5,CURVATURE)).toEqual({u:.5,v:.5});for(const [u,v] of [[.1,.2],[.9,.8],[0,0],[1,1]]){const p=mapDisplayPoint(u,v,CURVATURE);const x=2*u-1,y=2*v-1;expect(p.u).toBe((x*(1+CURVATURE*y*y)+1)/2);expect(p.v).toBe((y*(1+CURVATURE*x*x)+1)/2);}});
test("invalid display settings rejected",()=>{expect(MODES.length).toBe(3);expect(()=>curvatureFor("unknown")).toThrow(RangeError);expect(()=>mapDisplayPoint(NaN,0)).toThrow(RangeError);expect(()=>mapDisplayPoint(0,0,1)).toThrow(RangeError);});
