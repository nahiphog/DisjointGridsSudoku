import {expect,it} from "vitest";
import {findRemotePairs} from "../src/remotePairs";
for(const size of [6,9] as const)for(const side of [0,1] as const){
 it("eliminates both pair digits within grid "+side+" at size "+size,()=>{
  const states=[Array(size*size).fill(0),Array(size*size).fill(0)];
  const row=size===6?2:3;
  for(const cell of [0,3,row*size+3,row*size])states[side][cell]=3;
  states[side][1]=7;
  const result=findRemotePairs(states,size);
  expect(result?.technique).toBe("Remote Pairs");
  expect(result?.removed).toEqual([{side,row:0,column:1,digit:1},{side,row:0,column:1,digit:2}]);
  expect(states[side][1]).toBe(7);
 });
 it("does not link pairs across grids at size "+size+" side "+side,()=>{
  const states=[Array(size*size).fill(0),Array(size*size).fill(0)];
  states[0][0]=3;states[0][3]=3;
  states[1][(size===6?2:3)*size]=3;states[1][(size===6?2:3)*size+3]=3;
  states[side][1]=7;
  expect(findRemotePairs(states,size)).toBeNull();
 });
}
it("skips a component with conflicting colors",()=>{
 const states=[Array(81).fill(0),Array(81).fill(0)];
 for(const cell of [0,1,2,3])states[0][cell]=3;
 states[0][9]=7;
 expect(findRemotePairs(states,9)).toBeNull();
});
