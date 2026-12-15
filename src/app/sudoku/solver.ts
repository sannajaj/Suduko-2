import { boxSize } from './board';

/**
 * Counts the solutions of a puzzle, stopping once `max` are found.
 * Returns `null` if the search used more than `nodeBudget` steps, so the answer is unknown.
 */
export function countSolutions(
  puzzle: (number | null)[][],
  max = 2,
  nodeBudget = 1_500,
): number | null {
  const size = puzzle.length;
  const box = boxSize(size);
  const full = (1 << size) - 1; // bit v-1 set = value v is still free
  const grid = puzzle.map((row) => row.map((v) => v ?? 0));
  const rows = new Array<number>(size).fill(full);
  const columns = new Array<number>(size).fill(full);
  const boxes = new Array<number>(size).fill(full);
  const boxOf = (r: number, c: number) => Math.floor(r / box) * box + Math.floor(c / box);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid[r][c];
      if (v === 0) continue;
      const bit = 1 << (v - 1);
      if (!(rows[r] & columns[c] & boxes[boxOf(r, c)] & bit)) return 0; // clues contradict each other
      rows[r] &= ~bit;
      columns[c] &= ~bit;
      boxes[boxOf(r, c)] &= ~bit;
    }
  }

  const popcount = (n: number) => {
    let count = 0;
    for (; n; n &= n - 1) count++;
    return count;
  };

  let found = 0;
  let nodes = 0;
  let exhausted = false;

  const search = (): void => {
    if (found >= max || exhausted) return;
    if (++nodes > nodeBudget) {
      exhausted = true;
      return;
    }
    // Pick the empty square with the fewest candidates.
    let bestR = -1;
    let bestC = -1;
    let bestMask = 0;
    let bestCount = size + 1;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] !== 0) continue;
        const mask = rows[r] & columns[c] & boxes[boxOf(r, c)];
        const count = popcount(mask);
        if (count < bestCount) {
          bestCount = count;
          bestR = r;
          bestC = c;
          bestMask = mask;
          if (count === 0) return; // dead end
        }
      }
    }
    if (bestR === -1) {
      found++;
      return;
    }
    const b = boxOf(bestR, bestC);
    for (let v = 1; v <= size; v++) {
      const bit = 1 << (v - 1);
      if (!(bestMask & bit)) continue;
      grid[bestR][bestC] = v;
      rows[bestR] &= ~bit;
      columns[bestC] &= ~bit;
      boxes[b] &= ~bit;
      search();
      grid[bestR][bestC] = 0;
      rows[bestR] |= bit;
      columns[bestC] |= bit;
      boxes[b] |= bit;
      if (found >= max || exhausted) return;
    }
  };

  search();
  return exhausted && found < max ? null : found;
}
