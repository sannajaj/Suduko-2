/** Board sizes (squares per side). Each is a perfect square, so it splits into boxes. */
export const SIZES = [4, 9, 16] as const;

/** Side of the inner boxes: 2 for 4x4, 3 for 9x9, 4 for 16x16. */
export function boxSize(size: number): number {
  return Math.round(Math.sqrt(size));
}

/** Share of squares that are given as clues, per board size. */
const CLUE_FRACTION: Record<number, number> = { 4: 0.5, 9: 0.45, 16: 0.4 };

export interface Puzzle {
  /** The puzzle shown to the player; null is an empty square. */
  puzzle: (number | null)[][];
  /** A complete valid solution the puzzle was made from, so it is always solvable. */
  solution: number[][];
}

/** True if two squares must hold different values: same row, column or box. */
function sharesGroup(size: number, r1: number, c1: number, r2: number, c2: number): boolean {
  if (r1 === r2 || c1 === c2) return true;
  const box = boxSize(size);
  return Math.floor(r1 / box) === Math.floor(r2 / box) && Math.floor(c1 / box) === Math.floor(c2 / box);
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Creates a complete valid board: a base pattern that satisfies every rule,
 * then shuffled in ways that keep it valid (bands, rows within bands, stacks,
 * columns within stacks and the digits themselves).
 */
export function createSolution(size: number, random: () => number = Math.random): number[][] {
  const box = boxSize(size);
  const order = () =>
    shuffle(Array.from({ length: box }, (_, i) => i), random).flatMap((group) =>
      shuffle(Array.from({ length: box }, (_, i) => i), random).map((i) => group * box + i),
    );
  const rows = order();
  const columns = order();
  const digits = shuffle(Array.from({ length: size }, (_, i) => i + 1), random);
  return rows.map((r) =>
    columns.map((c) => digits[(box * (r % box) + Math.floor(r / box) + c) % size]),
  );
}

/** Generates a random puzzle that is guaranteed to have a solution. */
export function generatePuzzle(size: number, random: () => number = Math.random): Puzzle {
  const solution = createSolution(size, random);
  const positions = shuffle(
    Array.from({ length: size * size }, (_, i) => i),
    random,
  );
  const clues = new Set(positions.slice(0, Math.round(size * size * CLUE_FRACTION[size])));
  const puzzle = solution.map((row, r) =>
    row.map((value, c) => (clues.has(r * size + c) ? value : null)),
  );
  return { puzzle, solution };
}

/** Returns the "row,column" keys of all filled squares that repeat a value in their row, column or box. */
export function findConflicts(values: (number | null)[][]): Set<string> {
  const size = values.length;
  const conflicts = new Set<string>();
  for (let r1 = 0; r1 < size; r1++) {
    for (let c1 = 0; c1 < size; c1++) {
      const v = values[r1][c1];
      if (v === null) continue;
      for (let r2 = 0; r2 < size; r2++) {
        for (let c2 = 0; c2 < size; c2++) {
          if ((r1 !== r2 || c1 !== c2) && values[r2][c2] === v && sharesGroup(size, r1, c1, r2, c2)) {
            conflicts.add(`${r1},${c1}`);
          }
        }
      }
    }
  }
  return conflicts;
}
