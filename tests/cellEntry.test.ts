import { describe, expect, it } from "vitest";
import { applyEntryKey, cellFromInput, emptyPair, moveCell, parseTwinGrid, serializeTwinGrid, setPairCell, tabCell, TWIN_STRING_LENGTH } from "../src/cellEntry";

const suppliedTwinGrid = "............1....4..5.4.1.3.8..14.2...92634...4.85..7.5.6.8.2..3....7.......................4........2.783.44..1..59...17.96...89..4..18.754.1........2...........";

describe("import and verify cell entry", () => {
  it("parses a pasted twin-grid string into both boards", () => {
    const pair = parseTwinGrid(suppliedTwinGrid);
    expect(pair).not.toBeNull();
    expect(pair!.left[1][3]).toBe(1);
    expect(pair!.left[2][2]).toBe(5);
    expect(pair!.right[1][2]).toBe(4);
    expect(serializeTwinGrid(pair!)).toBe(suppliedTwinGrid);
  });

  it("treats 0 as an empty cell and ignores surrounding whitespace", () => {
    const zeros = "0".repeat(TWIN_STRING_LENGTH);
    const pair = parseTwinGrid("  " + zeros.slice(0, 81) + "\n" + zeros.slice(81) + "  ");
    expect(pair).toEqual(emptyPair());
    expect(serializeTwinGrid(pair!)).toBe(".".repeat(TWIN_STRING_LENGTH));
  });

  it("writes typed givens back into the 162-character string", () => {
    let pair = emptyPair();
    pair = setPairCell(pair, "left", 0, 0, 5);
    pair = setPairCell(pair, "right", 8, 8, 9);
    const text = serializeTwinGrid(pair);
    expect(text).toHaveLength(TWIN_STRING_LENGTH);
    expect(text[0]).toBe("5");
    expect(text[161]).toBe("9");
    expect(parseTwinGrid(text)).toEqual(pair);
  });

  it("clears a cell with backspace, delete, 0, or a dot", () => {
    expect(applyEntryKey("Backspace")).toEqual({ type: "clear" });
    expect(applyEntryKey("Delete")).toEqual({ type: "clear" });
    expect(applyEntryKey("0")).toEqual({ type: "clear" });
    expect(applyEntryKey(".")).toEqual({ type: "clear" });
    expect(applyEntryKey("7")).toEqual({ type: "digit", digit: 7 });
    expect(applyEntryKey("8", 6)).toBeNull();
    expect(cellFromInput("35")).toEqual({ type: "digit", digit: 5 });
    expect(cellFromInput("0")).toEqual({ type: "clear" });
  });

  it("moves the selection with arrows and Tab across both grids", () => {
    expect(moveCell(["left", 0, 0], 0, -1)).toEqual(["left", 0, 0]);
    expect(moveCell(["left", 4, 8], 0, 1)).toEqual(["right", 4, 0]);
    expect(moveCell(["right", 4, 0], 0, -1)).toEqual(["left", 4, 8]);
    expect(moveCell(["left", 0, 3], -1, 0)).toEqual(["left", 0, 3]);
    expect(moveCell(["right", 8, 2], 1, 0)).toEqual(["right", 8, 2]);
    expect(tabCell(["left", 0, 8], false)).toEqual(["left", 1, 0]);
    expect(tabCell(["left", 8, 8], false)).toEqual(["right", 0, 0]);
    expect(tabCell(["right", 0, 0], true)).toEqual(["left", 8, 8]);
    expect(tabCell(["right", 8, 8], false)).toEqual(["right", 8, 8]);
  });
});
