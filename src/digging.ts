import type { Pair, DiggingMethod } from './engine';
export type DigCell = readonly [0 | 1, number, number];
export const shuffleDig = <T,>(values: T[], random = Math.random): T[] => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
export function removalGroups(size: number, method: DiggingMethod): DigCell[][] {
  const positions = Array.from({length:size*size}, (_, i) => [Math.floor(i/size), i%size] as const);
  if (method === 'single') return ([0,1] as const).flatMap(side => positions.map(([r,c]) => [[side,r,c] as DigCell]));
  if (method === 'matched') return positions.map(([r,c]) => [[0,r,c],[1,r,c]]);
  const orbits = positions.filter(([r,c]) => r*size+c <= (size-1-r)*size+size-1-c);
  const orbit = (side:0|1,r:number,c:number):DigCell[] => r===size-1-r && c===size-1-c ? [[side,r,c]] : [[side,r,c],[side,size-1-r,size-1-c]];
  return method === 'rotational' ? ([0,1] as const).flatMap(side => orbits.map(([r,c]) => orbit(side,r,c))) : orbits.map(([r,c]) => [...orbit(0,r,c),...orbit(1,r,c)]);
}
/** Memory belongs to this puzzle only. Rejected removals stay non-unique as clues decrease. */
export function createDigger(puzzle: Pair, countSolutions: (pair:Pair,limit?:number)=>number) {
  const rejected = new Set<string>();
  const stats = { checks:0, skipped:0 };
  const attempt = (group: readonly DigCell[]) => {
    const cells = [...new Map(group.map(cell => [cell.join(','),cell])).values()];
    const key = cells.map(cell=>cell.join(',')).sort().join(';');
    if (rejected.has(key)) { stats.skipped++; return false; }
    const saved = cells.map(([s,r,c]) => ({s,r,c,value:(s?puzzle.right:puzzle.left)[r][c]}));
    if (saved.every(cell=>!cell.value)) return true;
    saved.forEach(({s,r,c}) => {(s?puzzle.right:puzzle.left)[r][c]=0;});
    let count:number;
    try { stats.checks++; count=countSolutions(puzzle,2); }
    catch(error) { saved.forEach(({s,r,c,value})=>{(s?puzzle.right:puzzle.left)[r][c]=value;}); throw error; }
    if(count===1)return true;
    saved.forEach(({s,r,c,value})=>{(s?puzzle.right:puzzle.left)[r][c]=value;});
    if(count===0)throw new Error('Removing clues unexpectedly eliminated every solution.');
    rejected.add(key); return false;
  };
  return {attempt,stats};
}
export function digCompletePair(solution:Pair,method:DiggingMethod,countSolutions:(pair:Pair,limit?:number)=>number,random=Math.random) {
  const puzzle={left:solution.left.map(row=>[...row]),right:solution.right.map(row=>[...row])};
  const digger=createDigger(puzzle,countSolutions),size=puzzle.left.length;
  if(method==='single')for(const group of shuffleDig(removalGroups(size,'matched'),random)) {
    const [first,second]=random()<.5?group:[...group].reverse();
    if(!digger.attempt([first])&&!digger.attempt([second]))return null;
  }
  for(const group of shuffleDig(removalGroups(size,method),random))digger.attempt(group);
  return {puzzle,diggingStats:digger.stats};
}
