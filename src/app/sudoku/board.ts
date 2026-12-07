export const SIZE = 4;
export const BOX = 2;

type Values = 1 | 2 | 3 | 4;
const ALL_VALUES: readonly Values[] = [1, 2, 3, 4];

/** Tracks which values (1-4) are still possible for one square. */
class Square {
  private possible = new Set<number>(ALL_VALUES);
  generated = false;

  hasAllPossibilities(): boolean {
    return this.possible.size === ALL_VALUES.length;
  }

  hasOnlyOnePossibility(): boolean {
    return this.possible.size === 1;
  }

  setValue(value: number): void {
    if (!ALL_VALUES.includes(value as Values)) {
      return;
    }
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
 * Generates a random, solvable 4x4 sudoku puzzle.
 * Returns a 4x4 grid where null means an empty square.
 */
export function generateBoard(random: () => number = Math.random): (number | null)[][] {
  const squares = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => new Square()),
  );
  const randomInt = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;

  const isSolvable = () => squares.every((row) => row.every((s) => !s.hasAllPossibilities()));

  const putNumber = (row: number, column: number, value: number) => {
    squares[row][column].setValue(value);
    for (let i = 0; i < SIZE; i++) {
      if (i !== column) squares[row][i].removePossibility(value);
      if (i !== row) squares[i][column].removePossibility(value);
    }
    const boxRow = row - (row % BOX);
    const boxColumn = column - (column % BOX);
    for (let r = boxRow; r < boxRow + BOX; r++) {
      for (let c = boxColumn; c < boxColumn + BOX; c++) {
        if (r !== row || c !== column) squares[r][c].removePossibility(value);
      }
    }
  };

  while (!isSolvable()) {
    let row = randomInt(0, SIZE - 1);
    let column = randomInt(0, SIZE - 1);
    while (!squares[row][column].hasAllPossibilities()) {
      row = randomInt(0, SIZE - 1);
      column = randomInt(0, SIZE - 1);
    }
    putNumber(row, column, randomInt(1, SIZE));
  }

  return squares.map((row) => row.map((s) => s.shownValue));
}

/** Returns the "row,column" keys of all filled squares that repeat a value in their row, column or box. */
export function findConflicts(values: (number | null)[][]): Set<string> {
  const conflicts = new Set<string>();
  const sameGroup = (r1: number, c1: number, r2: number, c2: number) =>
    r1 === r2 ||
    c1 === c2 ||
    (Math.floor(r1 / BOX) === Math.floor(r2 / BOX) && Math.floor(c1 / BOX) === Math.floor(c2 / BOX));

  for (let r1 = 0; r1 < SIZE; r1++) {
    for (let c1 = 0; c1 < SIZE; c1++) {
      const v = values[r1][c1];
      if (v === null) continue;
      for (let r2 = 0; r2 < SIZE; r2++) {
        for (let c2 = 0; c2 < SIZE; c2++) {
          if ((r1 !== r2 || c1 !== c2) && values[r2][c2] === v && sameGroup(r1, c1, r2, c2)) {
            conflicts.add(`${r1},${c1}`);
          }
        }
      }
    }
  }
  return conflicts;
}
