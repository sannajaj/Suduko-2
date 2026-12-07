import { boxSize, findConflicts, generateBoard, SIZES } from './board';

const empty = (size: number) => Array.from({ length: size }, () => Array<number | null>(size).fill(null));

describe('boxSize', () => {
  it('only splits boards whose size is a perfect square', () => {
    expect(boxSize(2)).toBe(0);
    expect(boxSize(3)).toBe(0);
    expect(boxSize(4)).toBe(2);
  });
});

describe('generateBoard', () => {
  for (const size of SIZES) {
    describe(`${size}x${size}`, () => {
      it('creates a grid with values 1..size or null', () => {
        const board = generateBoard(size);
        expect(board.length).toBe(size);
        for (const row of board) {
          expect(row.length).toBe(size);
          for (const v of row) {
            expect(v === null || (v >= 1 && v <= size)).toBe(true);
          }
        }
      });

      it('never produces conflicting clues and always gives at least one clue', () => {
        for (let n = 0; n < 200; n++) {
          const board = generateBoard(size);
          expect(findConflicts(board).size).toBe(0);
          expect(board.flat().some((v) => v !== null)).toBe(true);
        }
      });
    });
  }
});

describe('findConflicts', () => {
  it('finds nothing on an empty board', () => {
    expect(findConflicts(empty(4)).size).toBe(0);
  });

  it('flags repeats in a row, column and box', () => {
    const row = empty(4);
    row[0][0] = 1;
    row[0][3] = 1;
    expect([...findConflicts(row)].sort()).toEqual(['0,0', '0,3']);

    const col = empty(4);
    col[0][0] = 2;
    col[3][0] = 2;
    expect([...findConflicts(col)].sort()).toEqual(['0,0', '3,0']);

    const box = empty(4);
    box[0][0] = 3;
    box[1][1] = 3;
    expect([...findConflicts(box)].sort()).toEqual(['0,0', '1,1']);
  });

  it('does not use boxes on boards without them', () => {
    const board = empty(3);
    board[0][0] = 1;
    board[1][1] = 1;
    expect(findConflicts(board).size).toBe(0);
  });
});
