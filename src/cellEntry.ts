import { emptyGrid, Grid, Pair } from "./engine";

export type Side = "left" | "right";
export type CellRef = [Side, number, number];

export const TWIN_GRID_SIZE = 9;
export const TWIN_STRING_LENGTH = TWIN_GRID_SIZE * TWIN_GRID_SIZE * 2;

export const emptyPair = (): Pair => ({ left: emptyGrid(), right: emptyGrid() });

export const clonePair = (pair: Pair): Pair => ({
  left: pair.left.map(row => [...row]),
  right: pair.right.map(row => [...row]),
});

export const normalizePuzzleString = (text: string) => text.replace(/\s/g, "");

const readGrid = (source: string, start: number, size: number): Grid =>
  Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const character = source[start + row * size + column];
      return character === "." || character === "0" ? 0 : Number(character);
    }),
  );

export function parseTwinGrid(text: string, size = TWIN_GRID_SIZE): Pair | null {
  const normalized = normalizePuzzleString(text);
  const expected = size * size * 2;
  if (normalized.length !== expected) return null;
  const allowed = size === 6 ? /^[1-6.0]+$/ : /^[1-9.0]+$/;
  if (!allowed.test(normalized)) return null;
  return { left: readGrid(normalized, 0, size), right: readGrid(normalized, size * size, size) };
}

export function serializeTwinGrid(pair: Pair): string {
  return [...pair.left.flat(), ...pair.right.flat()].map(digit => digit || ".").join("");
}

export function setPairCell(pair: Pair, side: Side, row: number, column: number, digit: number): Pair {
  const next = clonePair(pair);
  next[side][row][column] = digit;
  return next;
}

export function applyEntryKey(key: string, size = TWIN_GRID_SIZE): { type: "digit"; digit: number } | { type: "clear" } | { type: "move"; dRow: number; dColumn: number } | { type: "tab"; reverse: boolean } | null {
  if (key === "Backspace" || key === "Delete" || key === "0" || key === ".") return { type: "clear" };
  if (/^[1-9]$/.test(key)) {
    const digit = Number(key);
    return digit <= size ? { type: "digit", digit } : null;
  }
  if (key === "ArrowUp") return { type: "move", dRow: -1, dColumn: 0 };
  if (key === "ArrowDown") return { type: "move", dRow: 1, dColumn: 0 };
  if (key === "ArrowLeft") return { type: "move", dRow: 0, dColumn: -1 };
  if (key === "ArrowRight") return { type: "move", dRow: 0, dColumn: 1 };
  if (key === "Tab") return { type: "tab", reverse: false };
  return null;
}

export function moveCell(selected: CellRef, dRow: number, dColumn: number, size = TWIN_GRID_SIZE): CellRef {
  const [side, row, column] = selected;
  let nextSide = side;
  let nextRow = row + dRow;
  let nextColumn = column + dColumn;
  if (nextColumn < 0) {
    if (side === "right") {
      nextSide = "left";
      nextColumn = size - 1;
    } else nextColumn = 0;
  } else if (nextColumn >= size) {
    if (side === "left") {
      nextSide = "right";
      nextColumn = 0;
    } else nextColumn = size - 1;
  }
  nextRow = Math.max(0, Math.min(size - 1, nextRow));
  return [nextSide, nextRow, nextColumn];
}

export function tabCell(selected: CellRef, reverse: boolean, size = TWIN_GRID_SIZE): CellRef {
  const [side, row, column] = selected;
  const index = (side === "left" ? 0 : size * size) + row * size + column;
  const last = size * size * 2 - 1;
  const next = reverse ? Math.max(0, index - 1) : Math.min(last, index + 1);
  const nextSide: Side = next < size * size ? "left" : "right";
  const local = nextSide === "left" ? next : next - size * size;
  return [nextSide, Math.floor(local / size), local % size];
}

export function cellFromInput(value: string, size = TWIN_GRID_SIZE): { type: "digit"; digit: number } | { type: "clear" } | null {
  const character = value.slice(-1);
  if (!character) return null;
  if (character === "0" || character === ".") return { type: "clear" };
  if (/^[1-9]$/.test(character)) {
    const digit = Number(character);
    return digit <= size ? { type: "digit", digit } : null;
  }
  return null;
}
