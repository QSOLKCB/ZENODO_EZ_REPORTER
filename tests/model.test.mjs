import {test,expect} from "bun:test";
import {papers,initial,report,appeal,reset} from "../model.mjs";
import {scenes} from "../scenes.mjs";
test("unique imaginary papers",()=>{expect(new Set(papers.map(p=>p[0])).size).toBe(8);});
for(const [id] of papers)test("report "+id+" changes simulation only",()=>{const before=initial(),after=report(before,id);expect(before.hidden).toBe(false);expect(after.hidden).toBe(true);expect(after.receipt).toBe(id);expect(report(after,id)).toBe(after);expect(appeal(after).appeals).toBe(1);expect(reset()).toEqual(initial());});
test("invalid report and premature appeal are ignored",()=>{const s=initial();expect(report(s,"INVALID")).toBe(s);expect(appeal(s)).toBe(s);});
test("theatre has seven complete scenes",()=>{expect(scenes.length).toBe(7);expect(scenes.every(s=>s.length===3&&s.every(v=>typeof v==="string"&&v.length>0))).toBe(true);});
