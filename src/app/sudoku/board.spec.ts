import { generateBoard, SIZE } from './board';

describe('generateBoard', () => {
  it('creates a 4x4 grid with values 1-4 or null', () => {
    const board = generateBoard();
    expect(board.length).toBe(SIZE);
    for (const row of board) {
      expect(row.length).toBe(SIZE);
      for (const v of row) {
        expect(v === null || (v >= 1 && v <= 4)).toBe(true);
      }
    }
  });

  it('never repeats a value in a row, column or 2x2 box', () => {
    for (let n = 0; n < 200; n++) {
      const board = generateBoard();
      const groups: (number | null)[][] = [];
      for (let i = 0; i < SIZE; i++) {
        groups.push(board[i], board.map((r) => r[i]));
      }
      for (let br = 0; br < SIZE; br += 2) {
        for (let bc = 0; bc < SIZE; bc += 2) {
          groups.push([board[br][bc], board[br][bc + 1], board[br + 1][bc], board[br + 1][bc + 1]]);
        }
      }
      for (const group of groups) {
        const values = group.filter((v) => v !== null);
        expect(new Set(values).size).toBe(values.length);
      }
    }
  });

  it('gives at least one clue', () => {
    expect(generateBoard().flat().some((v) => v !== null)).toBe(true);
  });
});
