import { expect, it } from "vitest";
import { buildWalkthrough, candidates, isValid, TECHNIQUE_DIFFICULTY } from "../src/engine";

const read = (text: string) => Array.from({ length: 9 }, (_, row) =>
  [...text.slice(row * 9, row * 9 + 9)].map(Number));
const [left, right] = ["640000023310000089000000000000000000000000000000000000000000000860000045530000012","050000000000000000000000000000000000001500000000000000000000000000000000000000020"].map(read);
const [solvedLeft, solvedRight] = ["645987123312654789978321456423765891189432567756198234291543678867219345534876912","756198234423765891189432567534876912291543678867219345312654789978321456645987123"].map(read);

it.each([0, 1] as const)("uses and scores Phistomefel Ring on side %s", side => {
  const puzzle = side ? { left: right, right: left } : { left, right };
  const solution = side ? { left: solvedRight, right: solvedLeft } : { left: solvedLeft, right: solvedRight };
  expect(isValid(solution)).toBe(true);
  const walk = buildWalkthrough(puzzle, solution);
  const ringSteps = walk.steps.filter(step => step.technique === "Phistomefel Ring");
  expect(ringSteps).toHaveLength(1);
  const step = ringSteps[0];
  expect(walk.steps[0]).toBe(step);
  expect(step.side).toBe(side);
  expect(step.kind).toBe("elimination");
  const corners = [0, 1, 7, 8].flatMap(row =>
    [0, 1, 7, 8].map(column => (side ? puzzle.right : puzzle.left)[row][column]));
  expect(corners.every(value => value !== 0 && value !== 7)).toBe(true);
  const expected = [];
  for (let row = 2; row <= 6; row++) for (let column = 2; column <= 6; column++) {
    if (row !== 2 && row !== 6 && column !== 2 && column !== 6) continue;
    expect(candidates(puzzle, side, row, column)).toContain(7);
    expect((side ? solution.right : solution.left)[row][column]).not.toBe(7);
    expected.push({ side, row, column, digit: 7 });
  }
  expect(step.removed).toEqual(expected);
  for (const grid of [0, 1] as const) {
    const otherPoints = walk.steps.filter(s => s.side === grid && s.technique !== "Phistomefel Ring")
      .reduce((sum, s) => sum + TECHNIQUE_DIFFICULTY[s.technique], 0);
    expect(walk.ratings[grid] - otherPoints).toBe(grid === side ? 200 : 0);
  }
  expect(walk.totalRating).toBe(walk.ratings[0] + walk.ratings[1]);
});
