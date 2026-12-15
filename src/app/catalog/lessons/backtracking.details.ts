import type { LessonDetails } from '../lesson';
import type { backtracking } from './backtracking';

export const details = {
  subsets: {
    intuition:
      'Use this pattern to enumerate every selection when order does not matter. Each position has exactly two choices, skip or take. A distinct sequence of those choices identifies each subset of distinct values, and undoing the take step restores the path for the next branch.',
    analysis:
      'With n values there are 2ⁿ leaves. Each value appears in half the answers, so copying the paths takes O(n × 2ⁿ) time and output space. The live path and call stack have depth at most n plus the base case, using O(n) auxiliary space.',
    challenge:
      'Try the empty input and expect [[]]. Add one value at a time through [1, 2, 3]. Check that the number of subsets doubles to 2, 4 and 8.',
    sample: 'subsets([1, 2])',
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => i + 1);
  return () => subsets(values);
}`,
    sizes: [3, 4, 5, 6, 7, 8],
    model: (n) => n * 2 ** n,
    scenario: 'Enumerate and copy every subset of n distinct integers, including the empty subset.',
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
    tips: [
      'The path and recursion stack need O(n) space. Copying all 2ⁿ subsets accounts for O(n × 2ⁿ) time and output space.',
      'Save a copy at each leaf. If you push the path itself, every result points to the same array, which is empty after the final pop.',
      'For subsets of exactly k elements, stop a branch when the path is already too long or when taking every remaining element would still fall short.',
    ],
  },
  permutations: {
    intuition:
      'Choose permutations when the same choices in different orders count as distinct outcomes. At recursion depth i, exactly the first i slots are fixed and every unused element is still in the suffix. Swapping back recovers that suffix so each next choice starts from the same state.',
    analysis:
      'For n distinct values there are n! complete orders. Copying n values at each leaf takes O(n × n!) time and output space. One working array and at most n nested decisions use O(n) auxiliary space.',
    challenge:
      'Try [1, 1, 2]. The code produces six arrays but only three distinct orders. Add a set of already chosen values at each depth and skip repeats.',
    sample: 'permutations([1, 2, 3])',
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => i + 1);
  return () => permutations(values);
}`,
    sizes: [1, 2, 3, 4, 5, 6],
    model: (n) => n * Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1),
    scenario: 'Generate and copy every ordering of n distinct integers.',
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
    tips: [
      'Copying n! arrangements costs O(n × n!) output space beyond the O(n) workspace. For duplicate inputs, skip choices that repeat the same value at a given depth.',
      'Start the loop at j = i. Swapping an element with itself keeps the current value in place and explores all orders of the remaining suffix.',
      'Ask whether the output must be sorted. Even on [1, 2, 3], the final two orders here are [3, 2, 1] and [3, 1, 2].',
    ],
  },
  'combination-sum': {
    intuition:
      'Use distinct positive integer candidates and a nonnegative integer target. Restricting the next choice to the current or a later index allows unlimited reuse and gives each combination a unique index order. Each choice reduces the remaining target, so every branch eventually stops.',
    analysis:
      'With k candidates and depth bound D = floor(target / smallest value), each node has at most k children. The sum of node counts through depth D is bounded by (k + 1)ᴰ. Scanning k candidates or copying up to D entries gives O((k + 1)ᴰ × (k + D)) time. The path and stack need O(D + 1) space beyond the answers.',
    challenge:
      'Run combinations([2, 3], 6). Expect [2, 2, 2] and [3, 3]. Changing the recursive start index from i to i + 1 removes both solutions. Explain why.',
    sample: 'combinations([2, 3, 6, 7], 7)',
    benchmark: `(n: number) => {
  const values = [2, 3, 5];
  const target = 2 * n;
  return () => combinations(values, target);
}`,
    sizes: [2, 3, 4, 5, 6, 7],
    model: (n) => 4 ** n * (3 + n),
    upperBoundModel: true,
    scenario:
      'Keep three candidates [2, 3, 5] and set the target to 2n so D = n. The model is a loose upper bound because ordered indices prune many branches.',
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
    tips: [
      'Use k distinct positive integers. D is the target divided by the smallest candidate, rounded down. At each node, scan up to k candidates or copy up to D numbers. Workspace excludes the returned combinations.',
      'With [7, 2] and target 4, skipping 7 still lets you find [2, 2]. Sort the candidates first if you want to break at the first oversized value.',
      'Reject zero as a reusable candidate. Choosing it would repeat the same index and remainder indefinitely, even for a target of 1.',
    ],
  },
  'n-queens': {
    intuition:
      'Use constraint tracking to avoid building boards that already violate the rules. Each recursive level contributes one queen in a fresh row. Column and diagonal flags describe exactly the earlier queens, so every allowed placement extends a valid partial board and undoing it restores the prior state.',
    analysis:
      'On an n × n board, unique columns bound partial placements by the sum of n!/(n − r)! over depths r, which is O(n!). Each nonterminal call tests n columns, giving O(n × n!) time as an upper bound. Three linear arrays and the recursion stack take O(n) space because the solver only counts boards.',
    challenge:
      'Try board sizes 1, 2, 3 and 4. Expect counts 1, 0, 0 and 2. Trace the first placement on a 3 × 3 board and find where each branch runs out of columns.',
    sample: 'queens(4)',
    benchmark: '(n: number) => () => queens(n)',
    sizes: [2, 3, 4, 5, 6, 7],
    model: (n) => n * Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1),
    upperBoundModel: true,
    scenario:
      'Count all placements on an n × n board. Diagonal conflicts prune the search below the factorial upper bound.',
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
    tips: [
      'Unique columns bound the number of partial arrangements by O(n!). Each call scans n columns, and the diagonal checks prune many branches early.',
      'Trace the top-right square. Its row minus column is 1 − n, so adding n gives index 1. The bottom-left square uses index 2n − 1.',
      'Use mirror symmetry to count faster. Double the total from first-row placements in the left half. For odd n, add the center column’s count once.',
    ],
  },
  'word-search': {
    intuition:
      'Use path backtracking when neighboring letters must form a word without reusing any square. The marked cells are exactly the prefix of the current attempt. Unmarking on return lets a different prefix reuse the same square without allowing a repeated visit within one path.',
    analysis:
      'On a rectangular board of R rows and C columns, use one UTF-16 code unit per cell. For word length L there are R × C starts, up to four initial moves and at most three viable moves afterward. This bounds time by O(R × C × 3ᴸ). The visited grid takes O(R × C) space, and the path depth cannot exceed the number of cells plus one failed call.',
    challenge:
      'On the sample board, search for ABA and then ABDA. Expect false and true. Trace why the first search cannot return to its starting A.',
    sample: "wordSearch([['A', 'B', 'C'], ['B', 'D', 'A']], 'ABC')",
    benchmark: `(n: number) => {
  const board = Array.from({ length: 3 }, () => Array<string>(4).fill('A'));
  const word = 'A'.repeat(n - 1) + 'B';
  return () => wordSearch(board, word);
}`,
    sizes: [1, 2, 3, 4, 5, 6],
    model: (n) => 12 * 3 ** n,
    upperBoundModel: true,
    scenario:
      'Increase word length n on a fixed 3 × 4 board of A cells. A missing final B forces failure, though boundaries reduce branching.',
    steps: [
      'Try every cell as the start of the word.',
      'Reject coordinates outside the board, previously used cells and characters that do not match.',
      'Mark the cell and search its four orthogonal neighbors for the next character.',
      'Unmark the cell on return so other paths can use it.',
    ],
    example:
      'For rows “ABC” and “BDA”, start at the top left A. Moving down reaches a B with no neighboring C. Unmark that B, return to A and move right twice to spell “ABC”.',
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
    tips: [
      'For R rows, C columns and word length L, the first move has four options. Later moves have at most three because the previous cell is occupied.',
      'Count letters on the board before exploring paths. If a word needs three As and the board has only two, no arrangement can work.',
      'If the final letter is rarer than the first, try searching backward. Every valid path can be traversed in reverse because moves work both ways.',
    ],
  },
  sudoku: {
    intuition:
      'Use backtracking to find one consistent filling of a partially completed board with valid initial clues. Each trial preserves uniqueness in its row, column and box. When a later cell has no legal digit, restoring the trial cell to zero lets the solver explore every remaining alternative.',
    analysis:
      'With E empty cells and at most nine candidate digits per cell, the search has an O(9ᴱ) upper time bound on a fixed 9 × 9 board. Row, column and box checks have constant size. In-place updates leave only the O(E + 1) recursion stack as auxiliary storage.',
    challenge:
      'Replace the 4 in the first row of the sample with 0. Check that the solver restores [5, 3, 4] at the start of the row and leaves all original clues unchanged.',
    sample: `(() => {
  const board = [
    '004678912', '672195348', '198342567',
    '859761423', '426853791', '713924856',
    '961537284', '287419635', '045286179',
  ].map(row => [...row].map(Number));
  return solve(board) ? board[0] : null;
})()`,
    benchmark: `(n: number) => {
  const board = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) =>
      (r * 3 + Math.floor(r / 3) + c) % 9 + 1));
  for (let i = 0; i < n; i++) board[i][i] = 0;
  return () => solve(board);
}`,
    sizes: [1, 2, 3, 4, 5, 6],
    model: (n) => 9 ** n,
    upperBoundModel: true,
    scenario:
      'Remove n diagonal clues from a valid 9 × 9 grid. Each blank is forced, so these runs are much easier than the worst-case 9ⁿ bound.',
    steps: [
      'Represent empty squares by zero and scan the board in row order.',
      'For each empty square, test digits 1 through 9 against its row, column and 3 × 3 box.',
      'Place a legal digit and solve the rest. If that path fails, erase the digit and retry.',
      'Stop at the first complete board or return false after exhausting the choices.',
    ],
    example:
      'The first row lacks 3 and 5. Trying 3 in the first cell leaves only 5 for the second cell, but its column already contains 5. Backtrack and place 5 then 3. The last row now needs 3 in its first cell.',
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
    tips: [
      'Check the initial clues for duplicates before using this in-place solver. With E empty squares, choosing the square with the fewest legal digits can greatly reduce branching.',
      'To keep the puzzle unchanged, copy each row before solving. Copying just the outer array still lets a successful search overwrite the original cells.',
      'To test uniqueness, keep searching after the first solution and undo every trial. Stop as soon as you find a second solution.',
    ],
  },
} satisfies Record<(typeof backtracking)[number]['id'], LessonDetails>;
