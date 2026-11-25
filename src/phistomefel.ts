import type { CandidateRemoval, Pair } from "./engine";

const ring = Array.from({ length: 81 }, (_, index) => index).filter(index => {
  const row = Math.floor(index / 9), column = index % 9;
  return row >= 2 && row <= 6 && column >= 2 && column <= 6 &&
    (row === 2 || row === 6 || column === 2 || column === 6);
});
const corners = [0, 1, 7, 8].flatMap(row => [0, 1, 7, 8].map(column => row * 9 + column));

export function findPhistomefelRing(pair: Pair, states: number[][]) {
  if (pair.left.length !== 9 || pair.right.length !== 9) return null;
  for (const side of [0, 1] as const) {
    const values = (side ? pair.right : pair.left).flat();
    for (let digit = 1; digit <= 9; digit++) {
      const bit = 1 << (digit - 1);
      const bounds = (cells: number[]) => {
        const placed = cells.filter(cell => values[cell] === digit).length;
        const possible = cells.filter(cell => !values[cell] && (states[side][cell] & bit));
        return { placed, possible, maximum: placed + possible.length };
      };
      const ringBounds = bounds(ring), cornerBounds = bounds(corners);
      for (const [target, other, name, otherName] of [
        [ringBounds, cornerBounds, "ring", "corners"],
        [cornerBounds, ringBounds, "corners", "ring"],
      ] as const) {
        const removed: CandidateRemoval[] = [];
        let reason: string;
        if (target.placed === other.maximum) {
          for (const cell of target.possible) {
            removed.push({ side, row: Math.floor(cell / 9), column: cell % 9, digit });
          }
          reason = `The ${name} already contain ${target.placed} copies of ${digit}, the most the ${otherName} can contain.`;
        } else if (target.maximum === other.placed) {
          for (const cell of target.possible) {
            for (let candidate = 1; candidate <= 9; candidate++) {
              if (candidate !== digit && (states[side][cell] & (1 << (candidate - 1)))) {
                removed.push({ side, row: Math.floor(cell / 9), column: cell % 9, digit: candidate });
              }
            }
          }
          reason = `The ${otherName} already contain ${other.placed} copies of ${digit}, so every remaining ${digit} candidate in the ${name} is required.`;
        } else continue;
        if (removed.length) return {
          technique: "Phistomefel Ring" as const, side, removed,
          message: `Grid ${side ? "B" : "A"} · Phistomefel Ring. ${reason}`,
        };
      }
    }
  }
  return null;
}
