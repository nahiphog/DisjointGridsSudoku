import type { CandidateRemoval } from "./engine";

/** Adapted from SudokUI techniques/chains.ts (GPL-3.0-or-later).
 * Each connected component of identical bivalue cells alternates its digits.
 * Components and peer links always stay within one grid.
 */
export function findRemotePairs(states:number[][],size:6|9) {
  const height=size===6?2:3;
  const sees=(a:number,b:number)=>a!==b&&(Math.floor(a/size)===Math.floor(b/size)||a%size===b%size||(Math.floor(Math.floor(a/size)/height)===Math.floor(Math.floor(b/size)/height)&&Math.floor(a%size/3)===Math.floor(b%size/3)));
  const digits=(mask:number)=>Array.from({length:size},(_,i)=>i+1).filter(d=>mask&(1<<(d-1)));
  for(const side of [0,1] as const){
    const masks=states[side],groups=new Map<number,number[]>();
    masks.forEach((mask,cell)=>{if(digits(mask).length===2){const cells=groups.get(mask)??[];cells.push(cell);groups.set(mask,cells)}});
    for(const [mask,cells] of groups){
      const colors=new Map<number,number>();
      for(const start of cells){
        if(colors.has(start))continue;
        const queue=[start],component:number[]=[];colors.set(start,0);let valid=true;
        for(let i=0;i<queue.length;i++){
          const cell=queue[i];component.push(cell);
          for(const next of cells)if(sees(cell,next)){
            if(!colors.has(next)){colors.set(next,1-colors.get(cell)!);queue.push(next)}
            else if(colors.get(next)===colors.get(cell))valid=false;
          }
        }
        if(!valid||component.length<4)continue;
        const removed:CandidateRemoval[]=[];
        masks.forEach((candidate,cell)=>{
          if(component.includes(cell)||!(candidate&mask))return;
          if(![0,1].every(color=>component.some(peer=>colors.get(peer)===color&&sees(cell,peer))))return;
          for(const digit of digits(candidate&mask))removed.push({side,row:Math.floor(cell/size),column:cell%size,digit});
        });
        if(removed.length)return {technique:"Remote Pairs" as const,side,removed,message:"Grid "+(side?"B":"A")+": Remote Pairs on {"+digits(mask).join(", ")+"} in "+component.map(c=>"r"+(Math.floor(c/size)+1)+"c"+(c%size+1)).join(", ")+" alternate between two colors. Cells seeing both colors lose these digits."};
      }
    }
  }
  return null;
}
