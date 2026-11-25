import {expect,it} from "vitest";
import {buildWalkthrough,candidates,type Pair} from "../src/engine";
import {buildWalkthrough6,candidates6} from "../src/engine6";
const fixtures: {size:6|9;puzzle:Pair}[]=[{size:6,puzzle:{left:[[1,2,3,0,0,0],[4,0,0,1,2,0],[2,0,0,0,0,0],[0,0,0,0,0,0],[0,4,0,0,0,2],[0,1,0,0,0,0]],right:[[0,3,0,0,0,0],[0,6,0,2,0,0],[0,0,0,0,0,0],[6,0,2,3,4,0],[4,0,0,0,2,3],[0,0,3,0,0,0]]}}];
fixtures.push({size:9,puzzle:{left:[[0,2,0,4,5,0,0,8,0],[4,0,6,0,0,0,0,2,0],[0,0,9,1,2,0,4,0,0],[0,0,0,0,6,7,0,0,1],[0,0,7,0,9,0,0,0,0],[0,0,0,0,0,0,0,0,0],[3,4,0,6,0,0,0,0,0],[0,0,0,9,0,0,3,4,0],[0,0,2,0,0,0,0,0,0]],right:[[0,0,4,0,0,7,0,0,0],[5,0,0,0,0,1,2,3,0],[0,0,0,0,0,0,5,0,0],[3,0,0,0,0,0,0,1,0],[6,7,0,0,0,0,0,0,0],[9,0,0,0,0,0,6,0,0],[0,5,0,0,0,0,1,2,0],[0,0,0,1,0,0,0,0,6],[0,2,0,0,0,0,7,8,0]]}});
for(const {size,puzzle} of fixtures)for(const swap of [false,true])it('invokes Remote Pairs in '+size+' walkthrough, swap='+swap,()=>{
 const height=size===6?2:3;
 const left=Array.from({length:size},(_,r)=>Array.from({length:size},(_,c)=>(r*3+Math.floor(r/height)+c)%size+1));
 let solution:Pair={left,right:left.map(row=>row.map(d=>d%size+1))},input=puzzle;
 if(swap){solution={left:solution.right,right:solution.left};input={left:puzzle.right,right:puzzle.left}}
 const walkthrough=(size===6?buildWalkthrough6:buildWalkthrough)(input,solution);
 const pair:Pair={left:input.left.map(r=>[...r]),right:input.right.map(r=>[...r])};
 const excluded=new Set<string>(),key=(s:number,r:number,c:number,d:number)=>[s,r,c,d].join(',');
 const options=(s:0|1,r:number,c:number)=>(size===6?candidates6:candidates)(pair,s,r,c).filter(d=>!excluded.has(key(s,r,c,d)));
 // Independent exhaustive search: ask whether a rejected digit could still
 // complete both grids under all deductions made before the current step.
 const possible=():boolean=>{
  let best:{s:0|1;r:number;c:number;values:number[]}|undefined;
  for(const s of [0,1] as const)for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!(s?pair.right:pair.left)[r][c]){
   const values=options(s,r,c);if(!values.length)return false;
   if(!best||values.length<best.values.length)best={s,r,c,values};
  }
  if(!best)return true;
  const grid=best.s?pair.right:pair.left;
  for(const d of best.values){grid[best.r][best.c]=d;const ok=possible();grid[best.r][best.c]=0;if(ok)return true}
  return false;
 };
 let hits=0,eliminations=0;
 for(const step of walkthrough.steps){
  if(step.technique==='Remote Pairs'){
   hits++;expect(possible()).toBe(true);
   for(const removal of step.removed){
    const {side,row,column,digit}=removal,grid=side?pair.right:pair.left;
    expect(grid[row][column]).toBe(0);
    expect(options(side,row,column)).toContain(digit);
    expect((side?solution.right:solution.left)[row][column]).not.toBe(digit);
    grid[row][column]=digit;expect(possible()).toBe(false);grid[row][column]=0;eliminations++;
   }
  }
  if(step.kind==='placement')(step.side?pair.right:pair.left)[step.row][step.column]=step.digit;
  for(const x of step.removed)excluded.add(key(x.side,x.row,x.column,x.digit));
 }
 expect(hits).toBeGreaterThan(0);expect(eliminations).toBeGreaterThan(0);
 expect(pair).toEqual(solution);
});
