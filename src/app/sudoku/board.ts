export const SIZES = [2, 3, 4] as const;
export type Size = (typeof SIZES)[number];

/**
 * Side of the inner boxes, or 0 if the board has none.
 * Only sizes that are perfect squares (4 -> 2x2 boxes) can be split into boxes.
 */
export function boxSize(size: number): number {
  const root = Math.sqrt(size);
  return Number.isInteger(root) && root > 1 ? root : 0;
}

/** True if two squares must hold different values: same row, column or box. */
function sharesGroup(size: number, r1: number, c1: number, r2: number, c2: number): boolean {
  if (r1 === r2 || c1 === c2) return true;
  const box = boxSize(size);
  return box > 0 && Math.floor(r1 / box) === Math.floor(r2 / box) && Math.floor(c1 / box) === Math.floor(c2 / box);
}

/** Tracks which values (1..size) are still possible for one square. */
class Square {
  private possible: Set<number>;
  generated = false;

  constructor(private readonly size: number) {
    this.possible = new Set(Array.from({ length: size }, (_, i) => i + 1));
  }

  hasAllPossibilities(): boolean {
    return this.possible.size === this.size;
  }

  hasOnlyOnePossibility(): boolean {
    return this.possible.size === 1;
  }

  setValue(value: number): void {
    if (value < 1 || value > this.size) return;
    this.possible = new Set([value]);
    this.generated = true;
  }

  removePossibility(value: number): void {
    if (!this.hasOnlyOnePossibility()) {
      this.possible.delete(value);
    }
  }

  /** The value shown to the player, or null if the square is empty. */
  get shownValue(): number | null {
    return this.generated && this.hasOnlyOnePossibility() ? [...this.possible][0] : null;
  }
}

/**
 * Generates a random, solvable size x size puzzle.
 * Returns a grid where null means an empty square.
 */
export function generateBoard(size: number, random: () => number = Math.random): (number | null)[][] {
  const squares = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => new Square(size)),
  );
  const randomInt = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;

  const isDone = () => squares.every((row) => row.every((s) => !s.hasAllPossibilities()));

  const putNumber = (row: number, column: number, value: number) => {
    squares[row][column].setValue(value);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if ((r !== row || c !== column) && sharesGroup(size, row, column, r, c)) {
          squares[r][c].removePossibility(value);
        }
      }
    }
  };

  while (!isDone()) {
    let row = randomInt(0, size - 1);
    let column = randomInt(0, size - 1);
    while (!squares[row][column].hasAllPossibilities()) {
      row = randomInt(0, size - 1);
      column = randomInt(0, size - 1);
    }
    putNumber(row, column, randomInt(1, size));
  }

  return squares.map((row) => row.map((s) => s.shownValue));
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
