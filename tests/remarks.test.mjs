import {test,expect} from "bun:test";
import {corpus,selectMessage} from "../remarks.mjs";
for(const [category,items] of Object.entries(corpus)){
  test(category+" cycles every unique statement",()=>{
    expect(items.length).toBeGreaterThan(1);
    expect(new Set(items).size).toBe(items.length);
    expect(Object.isFrozen(items)).toBe(true);
    for(let i=0;i<items.length;i++)expect(selectMessage(category,i)).toBe(items[i]);
    expect(selectMessage(category,items.length)).toBe(items[0]);
    expect(selectMessage(category,items.length*100+1)).toBe(items[1]);
  });
}
test("invalid categories and indices are rejected",()=>{
  for(const k of ["missing","__proto__","constructor"])expect(selectMessage(k,0)).toBeNull();
  for(const i of [-1,1.5,NaN,Infinity,"0",Number.MAX_SAFE_INTEGER+1])expect(selectMessage("support",i)).toBeNull();
});
