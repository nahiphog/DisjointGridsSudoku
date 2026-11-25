import {expect,it} from 'vitest';
import {createDigger,digCompletePair,removalGroups} from '../src/digging';
import {generate6} from '../src/engine6';
it('remembers exact rejected groups after other removals',()=>{
 const puzzle={left:[[1,2]],right:[[2,1]]};let calls=0;
 const digger=createDigger(puzzle,()=>++calls===1?2:1);
 expect(digger.attempt([[0,0,0]])).toBe(false);
 expect(digger.attempt([[1,0,1]])).toBe(true);
 expect(digger.attempt([[0,0,0]])).toBe(false);
 expect(calls).toBe(2);expect(puzzle.left[0][0]).toBe(1);
});
it('deduplicates centres and covers both grids',()=>{
 expect(removalGroups(9,'rotational')).toHaveLength(82);
 expect(removalGroups(6,'rotational')).toHaveLength(36);
 expect(removalGroups(9,'quadruple').filter(group=>group.length===2)).toHaveLength(1);
});
for(const method of ['single','matched','rotational','quadruple'] as const)it('preserves '+method+' patterns and exhausts removals',()=>{
 const result=generate6(method),p=result.puzzle;
 for(let r=0;r<6;r++)for(let c=0;c<6;c++){
  const a=!!p.left[r][c],b=!!p.right[r][c];
  if(method==='single')expect(a&&b).toBe(false);
  if(method==='matched'||method==='quadruple')expect(a).toBe(b);
  if(method==='rotational'||method==='quadruple')for(const grid of [p.left,p.right])expect(!!grid[r][c]).toBe(!!grid[5-r][5-c]);
 }
 // Re-digging the same pair may remove nothing: every surviving group was rejected.
 // Use an independent backtracking counter to validate uniqueness and exhaustion.
 const count=(pair:typeof p,limit=2)=>{const state={left:pair.left.map(row=>[...row]),right:pair.right.map(row=>[...row])};let total=0;
 const visit=()=>{if(total>=limit)return;let best:{grid:number[][];r:number;c:number;values:number[]}|undefined;
 for(const [grid,other] of [[state.left,state.right],[state.right,state.left]])for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(!grid[r][c]){
 const values=[1,2,3,4,5,6].filter(d=>other[r][c]!==d&&!grid[r].includes(d)&&!grid.some(row=>row[c]===d)&&!grid.slice(Math.floor(r/2)*2,Math.floor(r/2)*2+2).some(row=>row.slice(Math.floor(c/3)*3,Math.floor(c/3)*3+3).includes(d)));
 if(!values.length)return;if(!best||values.length<best.values.length)best={grid,r,c,values};}
 if(!best){total++;return;}for(const d of best.values){best.grid[best.r][best.c]=d;visit();best.grid[best.r][best.c]=0;}};visit();return total;};
 expect(count(p)).toBe(1);
 const digger=createDigger(p,count);
 for(const group of removalGroups(6,method))if(group.some(([s,r,c])=>(s?p.right:p.left)[r][c]))expect(digger.attempt(group)).toBe(false);
});
