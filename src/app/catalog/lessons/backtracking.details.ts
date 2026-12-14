import type { LessonDetails } from '../lesson';
import type { backtracking } from './backtracking';

export const details = {
  subsets: {
    steps: [
      'Start with an empty subset and a cursor at the first index.',
      'Explore the branch that skips the current element.',
      'Add the element, explore the branch that includes it, then remove it to restore the previous subset.',
      'When the cursor reaches the end, save a copy of the current subset.',
    ],
    example: 'With [1, 2], skipping 1 produces [] and [2]. Including 1 produces [1] and [1, 2].',
    code: `function subsets(values: number[]): number[][] {
  const result: number[][] = [];
  const path: number[] = [];
  function visit(i: number): void {
    if (i === values.length) {
      result.push([...path]);
      return;
    }
    visit(i + 1);
    path.push(values[i]);
    visit(i + 1);
    path.pop();
  }
  visit(0);
  return result;
}`,
    tip: 'The path and recursion stack need O(n) space. Copying all 2ⁿ subsets accounts for O(n × 2ⁿ) time and output space.',
  },
  permutations: {
    steps: [
      'Treat the prefix before index i as fixed.',
      'Choose each remaining element in turn by swapping it into position i.',
      'Recursively fill the next position and undo the swap before trying another candidate.',
      'Save a copy when the full array is fixed.',
    ],
    example:
      'For [1, 2, 3], fixing 1 gives [1, 2, 3] and [1, 3, 2]. Fix 2 and 3 in turn to get six total arrangements.',
    code: `function permutations(values: number[]): number[][] {
  const result: number[][] = [];
  const a = [...values];
  function visit(i: number): void {
    if (i === a.length) {
      result.push([...a]);
      return;
    }
    for (let j = i; j < a.length; j++) {
      [a[i], a[j]] = [a[j], a[i]];
      visit(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
  }
  visit(0);
  return result;
}`,
    tip: 'Copying n! arrangements costs O(n × n!) output space beyond the O(n) workspace. For duplicate inputs, skip choices that repeat the same value at a given depth.',
  },
  'combination-sum': {
    steps: [
      'Track a partial combination, the remaining target and the first allowed candidate index.',
      'Choose a candidate that fits and decrease the remainder by its value.',
      'Recurse from the same index to allow reuse while preserving index order. Undo the choice afterward.',
      'Save a copy whenever the remainder is zero.',
    ],
    example:
      'For candidates [2, 3, 6, 7] and target 7, the solutions are [2, 2, 3] and [7]. After choosing 3, the search cannot go back to 2.',
    code: `function combinations(values: number[], target: number): number[][] {
  const result: number[][] = [];
  const path: number[] = [];
  function visit(start: number, left: number): void {
    if (left === 0) {
      result.push([...path]);
      return;
    }
    for (let i = start; i < values.length; i++) {
      if (values[i] > left) continue;
      path.push(values[i]);
      visit(i, left - values[i]);
      path.pop();
    }
  }
  visit(0, target);
  return result;
}`,
    tip: 'Use k distinct positive integers. D is the target divided by the smallest candidate, rounded down. At each node, scan up to k candidates or copy up to D numbers. Workspace excludes the returned combinations.',
  },
  'n-queens': {
    steps: [
      'Place queens one row at a time and track occupied columns and diagonals.',
      'Squares share a diagonal when their row minus column or row plus column matches.',
      'For each safe column, mark the three constraints, recurse to the next row, then unmark them.',
      'Count one solution when every row contains a queen.',
    ],
    example:
      'For n = 4, valid column choices by row are [1, 3, 0, 2] and [2, 0, 3, 1] using zero-based indices. The answer is 2.',
    code: `function queens(n: number): number {
  const cols = Array<boolean>(n).fill(false);
  const down = Array<boolean>(2 * n).fill(false);
  const up = Array<boolean>(2 * n).fill(false);
  function visit(r: number): number {
    if (r === n) return 1;
    let count = 0;
    for (let c = 0; c < n; c++) {
      const d = r - c + n;
      const u = r + c;
      if (cols[c] || down[d] || up[u]) continue;
      cols[c] = down[d] = up[u] = true;
      count += visit(r + 1);
      cols[c] = down[d] = up[u] = false;
    }
    return count;
  }
  return visit(0);
}`,
    tip: 'Unique columns bound the number of partial arrangements by O(n!). Each call scans n columns, and the diagonal checks prune many branches early.',
  },
  'word-search': {
    steps: [
      'Try every cell as the start of the word.',
      'Reject coordinates outside the board, previously used cells and characters that do not match.',
      'Mark the cell and search its four orthogonal neighbors for the next character.',
      'Unmark the cell on return so other paths can use it.',
    ],
    example:
      'For rows “AB” and “DC”, the word “ABC” follows right then down. “ABA” fails because the original A cannot be reused.',
    code: `function wordSearch(board: string[][], word: string): boolean {
  if (word.length === 0) return true;
  const used = board.map(row => row.map(() => false));
  function visit(r: number, c: number, i: number): boolean {
    if (board[r]?.[c] !== word[i] || used[r][c]) return false;
    if (i === word.length - 1) return true;
    used[r][c] = true;
    const found = visit(r - 1, c, i + 1) || visit(r + 1, c, i + 1)
      || visit(r, c - 1, i + 1) || visit(r, c + 1, i + 1);
    used[r][c] = false;
    return found;
  }
  return board.some((row, r) => row.some((_, c) => visit(r, c, 0)));
}`,
    tip: 'For R rows, C columns and word length L, the first move has four options. Later moves have at most three because the previous cell is occupied.',
  },
  sudoku: {
    steps: [
      'Represent empty squares by zero and scan the board in row order.',
      'For each empty square, test digits 1 through 9 against its row, column and 3 × 3 box.',
      'Place a legal digit and solve the rest. If that path fails, erase the digit and retry.',
      'Stop at the first complete board or return false after exhausting the choices.',
    ],
    example:
      'If a row is missing 3 and 7 but the first blank’s column already contains 7, try 3. If this leaves no legal choice later, backtrack to an earlier decision.',
    code: `function solve(board: number[][], index = 0): boolean {
  while (index < 81 && board[Math.floor(index / 9)][index % 9]) index++;
  if (index === 81) return true;
  const r = Math.floor(index / 9);
  const c = index % 9;
  const top = r - r % 3;
  const left = c - c % 3;

  for (let d = 1; d <= 9; d++) {
    let fits = true;
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === d || board[i][c] === d ||
          board[top + Math.floor(i / 3)][left + i % 3] === d) {
        fits = false;
        break;
      }
    }
    if (!fits) continue;
    board[r][c] = d;
    if (solve(board, index + 1)) return true;
    board[r][c] = 0;
  }
  return false;
}`,
    tip: 'Check the initial clues for duplicates before using this in-place solver. With E empty squares, choosing the square with the fewest legal digits can greatly reduce branching.',
  },
} satisfies Record<(typeof backtracking)[number]['id'], LessonDetails>;
