import {buildWalkthrough, type Pair} from '../src/engine';
import {buildWalkthrough6} from '../src/engine6';
let seed=4321;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
for(const size of [6,9] as const){
 const height=size===6?2:3;
 const solution:Pair={left:[],right:[]};
 for(let r=0;r<size;r++){const row=Array.from({length:size},(_,c)=>(r*3+Math.floor(r/height)+c)%size+1);solution.left.push(row);solution.right.push(row.map(d=>d%size+1))}
 let hits=0;
 for(let trial=0;trial<20000;trial++){
  const density=.18+random()*.27;
  const puzzle:Pair={left:solution.left.map(row=>row.map(d=>random()<density?d:0)),right:solution.right.map(row=>row.map(d=>random()<density?d:0))};
  const walk=(size===6?buildWalkthrough6:buildWalkthrough)(puzzle,solution);
  for(const step of walk.steps)for(const rem of step.removed)if((rem.side?solution.right:solution.left)[rem.row][rem.column]===rem.digit)throw Error('unsound '+step.technique+' size '+size);
  if(walk.steps.some(s=>s.technique==='Remote Pairs')){
    console.log('FOUND '+JSON.stringify({size,trial,puzzle,solution,steps:walk.steps.map((s,i)=>s.technique==='Remote Pairs'?{index:i,step:s}:null).filter(Boolean)}));hits++;break;
  }
  if(trial%1000===0)console.log('progress '+size+' '+trial);
 }
 console.log('hits '+size+' '+hits);
}
