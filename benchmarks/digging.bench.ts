import {performance} from 'node:perf_hooks';
import {countSolutions,solve,emptyGrid, type Pair, type DiggingMethod} from '../src/engine';
import {solve6,emptyGrid6,candidates6} from '../src/engine6';
import {createDigger,removalGroups,shuffleDig,type DigCell} from '../src/digging';
const rng=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
const clone=(p:Pair):Pair=>({left:p.left.map(r=>[...r]),right:p.right.map(r=>[...r])});
// Same 6×6 counter as production, including its copy-per-branch behavior.
function count6(pair:Pair,limit=2){let total=0;const search=(state:Pair)=>{if(total>=limit)return;let best:{s:0|1;r:number;c:number;values:number[]}|undefined;for(const s of [0,1] as const)for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(!(s?state.right:state.left)[r][c]){const values=candidates6(state,s,r,c);if(!values.length)return;if(!best||values.length<best.values.length)best={s,r,c,values}}if(!best){total++;return}for(const digit of best.values){const next=clone(state);(best.s?next.right:next.left)[best.r][best.c]=digit;search(next)}};search(clone(pair));return total}
function run(solution:Pair,method:DiggingMethod,seed:number,cached:boolean){
 const size=solution.left.length,random=rng(seed),puzzle=clone(solution),count=size===9?countSolutions:count6;
 let checks=0;const measured=(p:Pair,limit=2)=>{checks++;return count(p,limit)};
 const digger=createDigger(puzzle,measured);
 const attempt=(group:DigCell[])=>{if(cached)return digger.attempt(group);const saved=group.map(([s,r,c])=>({s,r,c,d:(s?puzzle.right:puzzle.left)[r][c]}));if(saved.every(x=>!x.d))return true;saved.forEach(x=>{(x.s?puzzle.right:puzzle.left)[x.r][x.c]=0});if(measured(puzzle)===1)return true;saved.forEach(x=>{(x.s?puzzle.right:puzzle.left)[x.r][x.c]=x.d});return false};
 const start=performance.now();
 if(method==='single')for(const group of shuffleDig(removalGroups(size,'matched'),random)){const [a,b]=random()<.5?group:[...group].reverse();if(!attempt([a])&&!attempt([b]))throw Error('split failed')}
 const groups=shuffleDig(removalGroups(size,method),random);
 for(const group of groups)attempt(group);
 // Old 6×6 single digging revisited coordinates: repeat the same remaining
 // groups to isolate redundant work without changing the first-pass order.
 if(size===6&&method==='single')for(const group of groups)attempt(group);
 measured(puzzle);
 return {ms:performance.now()-start,checks,puzzle};
}
const results=[];
for(const size of [6,9]){
 for(const method of ['single','matched','rotational','quadruple'] as const){
  const rows=[];for(let trial=-1;trial<8;trial++){
   const oldRandom=Math.random;Math.random=rng(9000+size*100+trial);
   const started=performance.now();let solution:Pair;
   try{solution=size===9?solve({left:emptyGrid(),right:emptyGrid()},true)!:solve6({left:emptyGrid6(),right:emptyGrid6()},true)!}finally{Math.random=oldRandom}
   const fillMs=performance.now()-started;const seed=700+trial;
   let first:ReturnType<typeof run>,second:ReturnType<typeof run>;
   try{first=run(solution,method,seed,trial%2===0);second=run(solution,method,seed,trial%2!==0)}catch(error){if((error as Error).message!=='split failed')throw error;console.log('Split layout rejected for seed '+seed);continue}
   const old=trial%2===0?second:first,improved=trial%2===0?first:second;
   if(JSON.stringify(old.puzzle)!==JSON.stringify(improved.puzzle))throw Error('different outputs');
   if(trial>=0)rows.push({oldMs:old.ms,newMs:improved.ms,oldTotal:fillMs+old.ms,newTotal:fillMs+improved.ms,oldChecks:old.checks,newChecks:improved.checks});
  }
  const mean=(key:keyof typeof rows[number])=>rows.reduce((sum,row)=>sum+row[key],0)/rows.length;
  const row={size,method,trials:rows.length,oldDigMs:mean('oldMs'),newDigMs:mean('newMs'),oldTotalMs:mean('oldTotal'),newTotalMs:mean('newTotal'),oldChecks:mean('oldChecks'),newChecks:mean('newChecks')};
  results.push(row);console.log(JSON.stringify(row));
 }
}
console.log('RESULTS '+JSON.stringify(results));
