import { expect, it } from "vitest";
import { emptyGrid, TECHNIQUE_DIFFICULTY } from "../src/engine";
import { findPhistomefelRing } from "../src/phistomefel";

it.each([0, 1] as const)("uses an absent ring digit to eliminate from corners on side %s", side => {
  const pair = { left: emptyGrid(), right: emptyGrid() };
  const states = [Array(81).fill(255), Array(81).fill(255)];
  states[side][0] |= 256;
  expect(findPhistomefelRing(pair, states)?.removed).toEqual([{ side, row: 0, column: 0, digit: 9 }]);
});

it("forces the last available ring occurrence to match a corner placement", () => {
  const pair = { left: emptyGrid(), right: emptyGrid() };
  pair.left[0][0] = 9;
  const states = [Array(81).fill(255), Array(81).fill(255)];
  states[0][20] = 257;
  const result = findPhistomefelRing(pair, states);
  expect(result?.technique).toBe("Phistomefel Ring");
  expect(result?.removed).toEqual([{ side: 0, row: 2, column: 2, digit: 1 }]);
  expect(TECHNIQUE_DIFFICULTY["Phistomefel Ring"]).toBe(200);
});
