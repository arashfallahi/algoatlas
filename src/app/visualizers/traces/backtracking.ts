import type { backtracking } from '../../catalog/lessons/backtracking';
import { frame, grid, range, row, type Frame } from '../trace';

function subsets() {
  const values = [1, 2];
  const path: number[] = [];
  const saved: string[] = [];
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      row(
        'Values',
        values,
        active,
        values.flatMap((v, i) => (path.includes(v) ? [i] : [])),
      ),
      row('Current subset', path),
      row('Saved subsets', saved),
    );
  const frames = [
    show('Find every subset of 1 and 2. Explore skipping each value before taking it.'),
  ];
  function visit(i: number) {
    if (i === values.length) {
      saved.push(path.join(',') || '∅');
      frames.push(
        show(
          path.length
            ? `Save [${path.join(', ')}] after deciding on both values.`
            : 'Both values were skipped. Save the empty subset ∅.',
        ),
      );
      return;
    }
    frames.push(show(`Skip ${values[i]} and explore the choices that remain.`, [i]));
    visit(i + 1);
    path.push(values[i]);
    frames.push(show(`Take ${values[i]} to explore the other branch.`, [i]));
    visit(i + 1);
    path.pop();
    frames.push(show(`Remove ${values[i]} to restore the previous subset.`, [i]));
  }
  visit(0);
  frames.push(show(`Two decisions with two choices each gave ${saved.length} subsets.`));
  return frames;
}

function permutations() {
  const values = [1, 2, 3];
  const saved: string[] = [];
  const show = (message: string, fixed: number, active: number[] = []) =>
    frame(
      message,
      row('Working order', values, active, range(0, fixed)),
      row('Saved orders', saved),
    );
  const frames = [
    show('List every order of 1, 2 and 3. Fix a prefix and rearrange what remains.', 0),
  ];
  function visit(i: number) {
    if (i === values.length - 1) {
      saved.push(values.join(''));
      frames.push(
        show(`The last digit is fixed by elimination. Save ${values.join('')}.`, values.length),
      );
      return;
    }
    for (let j = i; j < values.length; j++) {
      [values[i], values[j]] = [values[j], values[i]];
      frames.push(
        show(
          i === j
            ? `Keep ${values[i]} in position ${i + 1}.`
            : `Swap ${values[i]} into position ${i + 1} and explore this prefix.`,
          i,
          i === j ? [i] : [i, j],
        ),
      );
      visit(i + 1);
      [values[i], values[j]] = [values[j], values[i]];
      if (j !== i)
        frames.push(show(`Undo the swap to restore positions ${i + 1} and ${j + 1}.`, i, [i, j]));
    }
  }
  visit(0);
  frames.push(show(`We saved all ${saved.length} orders and restored the original array.`, 0));
  return frames;
}

function combinations() {
  const choices = [2, 3, 6, 7];
  const path: number[] = [];
  const saved: string[] = [];
  const show = (message: string, left: number, active: number[] = []) =>
    frame(
      message,
      row('Candidates', choices, active),
      row('Current combination', path),
      row('Remaining / solutions', [left, saved.length]),
    );
  const frames = [
    show(
      'Sum to 7. We can reuse each value. Keep the candidate indices in nondecreasing order.',
      7,
    ),
  ];
  function visit(start: number, left: number) {
    if (!left) {
      saved.push(path.join(' + '));
      frames.push(show(`Save ${saved.at(-1)}. The remaining target is zero.`, 0));
      return;
    }
    if (choices.slice(start).every((choice) => choice > left)) {
      frames.push(
        show(
          `Every allowed value exceeds the remaining ${left}. Backtrack.`,
          left,
          range(start, choices.length),
        ),
      );
      return;
    }
    for (let i = start; i < choices.length; i++) {
      const current = choices[i];
      if (current > left) continue;
      path.push(current);
      frames.push(
        show(
          `Take ${current}. The remaining target falls from ${left} to ${left - current}.`,
          left - current,
          [i],
        ),
      );
      visit(i, left - current);
      path.pop();
      frames.push(
        show(`Remove ${current} and restore the target of ${left} for this branch.`, left, [i]),
      );
    }
  }
  visit(0, 7);
  frames.push(
    show(`There are ${saved.length} combinations that make 7. Use ${saved.join(' or ')}.`, 7),
  );
  return frames;
}

function queens() {
  const size = 4;
  const columns: number[] = [];
  const solutions: number[][] = [];
  const safe = (c: number) =>
    columns.every((other, r) => other !== c && Math.abs(other - c) !== columns.length - r);
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      grid(
        'Queens and conflicts in the next row',
        range(0, size).map((r) =>
          range(0, size).map((c) =>
            columns[r] === c ? 'Q' : r === columns.length && !safe(c) ? '×' : '·',
          ),
        ),
        active,
        columns.map((c, r) => r * size + c),
      ),
      row('Boards found', [solutions.length]),
    );
  const frames = [
    show(
      'Place one queen per row. Count rows and columns from 0. A × marks an unsafe square in the next row.',
    ),
  ];
  function visit(r: number) {
    if (r === size) {
      solutions.push([...columns]);
      frames.push(
        show(
          `Solution ${solutions.length} uses columns ${columns.join(', ')}. No queens attack each other.`,
        ),
      );
      return;
    }
    let placed = false;
    for (let c = 0; c < size; c++) {
      if (!safe(c)) continue;
      placed = true;
      columns.push(c);
      frames.push(
        show(`Place a queen at row ${r}, column ${c}. Its column and diagonals are clear.`, [
          r * size + c,
        ]),
      );
      visit(r + 1);
      columns.pop();
      frames.push(
        show(`Remove the queen at row ${r}, column ${c}. Its branch is complete.`, [r * size + c]),
      );
    }
    if (!placed) frames.push(show(`Row ${r} has no safe square. Backtrack to the previous row.`));
  }
  visit(0);
  columns.push(...solutions[0]);
  frames.push(
    show(
      `We found ${solutions.length} boards. The first uses columns ${columns.join(', ')} in row order.`,
    ),
  );
  return frames;
}

function wordSearch() {
  const board = [
    ['A', 'B', 'C'],
    ['B', 'D', 'A'],
  ];
  const word = 'ABC';
  const path: number[] = [];
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      grid('Letter board', board, active, path),
      row('Target word', [...word], [], range(0, path.length)),
    );
  const frames = [show('Find ABC with horizontal or vertical moves. Use each cell at most once.')];
  function visit(r: number, c: number): boolean {
    const cell = r * board[0].length + c;
    const letter = board[r]?.[c];
    if (letter !== word[path.length] || path.includes(cell)) return false;
    path.push(cell);
    if (path.length === word.length) return true;
    frames.push(
      show(`Match ${letter}. Look for ${word[path.length]} in an unused neighboring cell.`, [cell]),
    );
    if (visit(r - 1, c) || visit(r + 1, c) || visit(r, c - 1) || visit(r, c + 1)) return true;
    path.pop();
    frames.push(
      show(`No path from this ${letter} completes the word. Unmark it and try another neighbor.`, [
        cell,
      ]),
    );
    return false;
  }
  const found = board.some((line, r) => line.some((_, c) => visit(r, c)));
  frames.push(
    show(
      found
        ? 'Found ABC across the top row. Each step uses a different square.'
        : 'No path spells ABC.',
    ),
  );
  return frames;
}

function sudoku() {
  const board = [
    '004678912',
    '672195348',
    '198342567',
    '859761423',
    '426853791',
    '713924856',
    '961537284',
    '287419635',
    '045286179',
  ].map((line) => [...line].map(Number));
  const filled: number[] = [];
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      grid(
        'Sudoku',
        board.map((line) => line.map((n) => n || '·')),
        active,
        filled,
      ),
    );
  const frames = [
    show('Fill the three blanks. Each digit must be unique in its row, column and 3 × 3 box.'),
  ];
  function solve(index: number): boolean {
    while (index < 81 && board[Math.floor(index / 9)][index % 9]) index++;
    if (index === 81) return true;
    const r = Math.floor(index / 9),
      c = index % 9;
    const fits = (d: number) =>
      board.every(
        (line, i) =>
          line[c] !== d &&
          board[r][i] !== d &&
          board[r - (r % 3) + Math.floor(i / 3)][c - (c % 3) + (i % 3)] !== d,
      );
    const candidates = range(1, 10).filter(fits);
    if (!candidates.length) {
      frames.push(
        show(`No digit fits row ${r + 1}, column ${c + 1}. Backtrack one choice.`, [index]),
      );
      return false;
    }
    frames.push(
      show(
        `Row ${r + 1}, column ${c + 1} allows ${candidates.join(' or ')}. Try the smallest first.`,
        [index],
      ),
    );
    for (const digit of candidates) {
      board[r][c] = digit;
      filled.push(index);
      frames.push(
        show(`Place ${digit} at row ${r + 1}, column ${c + 1} and check the rest of the board.`, [
          index,
        ]),
      );
      if (solve(index + 1)) return true;
      board[r][c] = 0;
      filled.pop();
      frames.push(show(`Erase ${digit}. This choice blocked a later square.`, [index]));
    }
    return false;
  }
  const solved = solve(0);
  frames.push(
    show(
      solved
        ? 'Solved. Every row, column and box contains each digit from 1 to 9.'
        : 'No solution fits the clues.',
    ),
  );
  return frames;
}

export const traces = {
  subsets,
  permutations,
  'combination-sum': combinations,
  'n-queens': queens,
  'word-search': wordSearch,
  sudoku,
} satisfies Record<(typeof backtracking)[number]['id'], () => Frame[]>;
