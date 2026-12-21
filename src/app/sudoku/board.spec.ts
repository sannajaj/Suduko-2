import { boxSize, createSolution, findConflicts, generatePuzzle, SIZES } from './board';
import { countSolutions } from './solver';

describe('boxSize', () => {
  it('is the square root of the board size', () => {
    expect(SIZES.map(boxSize)).toEqual([2, 3, 4]);
  });
});

for (const size of SIZES) {
  describe(`${size}x${size}`, () => {
    it('creates complete, valid solutions', () => {
      for (let n = 0; n < 50; n++) {
        const solution = createSolution(size);
        expect(solution.length).toBe(size);
        for (const row of solution) {
          expect([...row].sort((a, b) => a - b)).toEqual(Array.from({ length: size }, (_, i) => i + 1));
        }
        expect(findConflicts(solution).size).toBe(0);
      }
    });

    it('creates puzzles with exactly one solution, matching the stored one', () => {
      const runs = size === 16 ? 10 : 30;
      for (let n = 0; n < runs; n++) {
        const { puzzle, solution } = generatePuzzle(size);
        expect(countSolutions(puzzle)).toBe(1);
        const filled = puzzle.map((row, r) => row.map((v, c) => v ?? solution[r][c]));
        expect(findConflicts(filled).size).toBe(0);
      }
    }, 30_000);

    it('creates puzzles that are a subset of a valid solution', () => {
      for (let n = 0; n < (size === 16 ? 10 : 50); n++) {
        const { puzzle, solution } = generatePuzzle(size);
        let clues = 0;
        puzzle.forEach((row, r) =>
          row.forEach((v, c) => {
            if (v !== null) {
              clues++;
              expect(v).toBe(solution[r][c]);
            }
          }),
        );
        expect(clues).toBeGreaterThan(0);
        expect(clues).toBeLessThan(size * size);
        expect(findConflicts(puzzle).size).toBe(0);
      }
    }, 30_000);
  });
}

describe('findConflicts', () => {
  const empty = () => Array.from({ length: 4 }, () => Array<number | null>(4).fill(null));

  it('finds nothing on an empty board', () => {
    expect(findConflicts(empty()).size).toBe(0);
  });

  it('flags repeats in a row, column and box', () => {
    const row = empty();
    row[0][0] = 1;
    row[0][3] = 1;
    expect([...findConflicts(row)].sort()).toEqual(['0,0', '0,3']);

    const col = empty();
    col[0][0] = 2;
    col[3][0] = 2;
    expect([...findConflicts(col)].sort()).toEqual(['0,0', '3,0']);

    const box = empty();
    box[0][0] = 3;
    box[1][1] = 3;
    expect([...findConflicts(box)].sort()).toEqual(['0,0', '1,1']);
  });
});

describe('countSolutions', () => {
  it('counts 1 for a puzzle with a single solution', () => {
    const puzzle = [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, null],
    ];
    expect(countSolutions(puzzle)).toBe(1);
  });

  it('counts more than 1 for an empty board', () => {
    expect(countSolutions(Array.from({ length: 4 }, () => Array<number | null>(4).fill(null)))).toBe(2);
  });

  it('counts 0 for contradicting clues', () => {
    const puzzle = Array.from({ length: 4 }, () => Array<number | null>(4).fill(null));
    puzzle[0][0] = 1;
    puzzle[0][1] = 1;
    expect(countSolutions(puzzle)).toBe(0);
  });
});

describe('difficulty', () => {
  it('gives fewer clues on harder levels', () => {
    const clues = (d: 'easy' | 'medium' | 'hard') =>
      generatePuzzle(9, Math.random, d).puzzle.flat().filter((v) => v !== null).length;
    expect(clues('easy')).toBeGreaterThan(clues('hard'));
  });
});
