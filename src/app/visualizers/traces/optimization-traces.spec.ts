import { describe, expect, it } from 'vitest';
import { runExample } from '../../playground/example-testing';
import type { Frame } from '../trace';
import { traces as dp } from './dynamic-programming';
import { traces as greedy } from './greedy';
import { traces as search } from './backtracking';

function cells(step: Frame, index = 0) {
  const view = step.views[index];
  if (view.kind !== 'row') throw new Error('Expected a row');
  return view.values;
}

function board(step: Frame) {
  const view = step.views[0];
  if (view.kind !== 'grid') throw new Error('Expected a grid');
  return view.values;
}

describe('Dynamic programming demos', () => {
  it('distinguishes the starting values of the two additive recurrences', () => {
    expect(cells(dp.fibonacci().at(-1)!, 1)).toEqual([0, 1, 1, 2, 3, 5]);
    expect(cells(dp['climbing-stairs']().at(-1)!, 1)).toEqual([1, 1, 2, 3, 5]);
  });

  it('skips the fourth house and takes the fifth', () => {
    const end = dp['house-robber']().at(-1)!;
    expect(cells(end, 1)).toEqual([2, 7, 11, 11, 12]);
    expect(end.views[0].active).toEqual([0, 2, 4]);
  });

  it('reuses coin 3 twice but never reuses a knapsack item', () => {
    expect(cells(dp['coin-change']().at(-1)!, 2)).toEqual([0, 1, 2, 1, 1, 2, 2]);
    const steps = dp.knapsack();
    expect(steps.slice(1, 5).map((step) => step.views[2].active)).toEqual([[5], [4], [3], [2]]);
    expect(cells(steps[4], 2)).toEqual([0, 0, 3, 3, 3, 3]);
    expect(cells(steps.at(-1)!, 2)).toEqual([0, 0, 3, 4, 5, 7]);
  });

  it('replaces a tail before extending the increasing subsequence', () => {
    const tails = dp['longest-increasing-subsequence']().map((step) => cells(step, 1));
    expect(tails).toContainEqual([1, 5]);
    expect(tails).toContainEqual([1, 2]);
    expect(tails.at(-1)).toEqual([1, 2, 3]);
  });

  it('builds the empty prefix and final prefix rows for both string problems', () => {
    const lengths = board(dp['longest-common-subsequence']().at(-1)!);
    const costs = board(dp['edit-distance']().at(-1)!);
    expect(lengths[1]).toEqual(['ε', 0, 0, 0, 0]);
    expect(lengths.at(-1)).toEqual(['e', 0, 1, 2, 3]);
    expect(costs[1]).toEqual(['ε', 0, 1, 2, 3, 4]);
    expect(costs.at(-1)).toEqual(['t', 3, 2, 2, 1, 2]);
  });

  it('distinguishes matches and mismatches when marking prefix dependencies', () => {
    const edits = dp['edit-distance']();
    // The table includes a header and an empty prefix on each axis.
    expect(edits[1].views[0]).toMatchObject({ active: [14], done: [7] }); // c = c
    expect(edits[6].views[0]).toMatchObject({ active: [21], done: [15, 20, 14] }); // a ≠ u
    expect(board(edits[6])[3]).toEqual(['a', 2, 1, 1, '·', '·']);
    const lengths = dp['longest-common-subsequence']();
    expect(lengths[5].views[0]).toMatchObject({ active: [18], done: [13, 17] }); // b ≠ c
  });
});

describe('Greedy demos', () => {
  it('accepts touching meetings and rejects an undersized cookie', () => {
    expect(cells(greedy['interval-scheduling']().at(-1)!, 1)).toEqual(['2–3', '3–5']);
    expect(greedy['assign-cookies']().at(-1)!.views[1].done).toEqual([0, 1]);
  });

  it('merges the first parent with the last leaf and charges for both parents', () => {
    const end = greedy['huffman-coding']().at(-1)!;
    expect(cells(end, 1)).toEqual([5, 12]);
    expect(cells(end, 2)).toEqual([17]);
  });

  it('stops scanning when the reachable prefix spans the whole input', () => {
    const limits = greedy['jump-game']().map((step) => cells(step, 2)[0]);
    expect(limits).toEqual([0, 2, 4, 4]);
  });

  it('discards a failed start and shows the fuel balance after wrapping around', () => {
    const lap = greedy['gas-station']();
    expect(lap.map((step) => cells(step, 2))).toContainEqual([1, 0, -1]);
    expect(cells(lap.at(-1)!)).toEqual([1, 2, 0]);
    expect(cells(lap.at(-1)!, 1)).toEqual([0, 1, 0]);
  });

  it('takes a fraction of the lowest density item', () => {
    const steps = greedy['fractional-knapsack']();
    expect(
      board(steps[0])
        .slice(1)
        .map((item) => item[2]),
    ).toEqual([4, 6, 5]);
    expect(
      board(steps[1])
        .slice(1)
        .map((item) => item[2]),
    ).toEqual([6, 5, 4]);
    const end = steps.at(-1)!;
    expect(board(end).at(-1)).toEqual([30, 120, 4, 20]);
    expect(cells(end, 1)).toEqual([0, 240]);
  });
});

describe('Backtracking demos', () => {
  it('restores working arrays after saving complete paths', () => {
    const subsets = search.subsets().at(-1)!;
    expect(cells(subsets, 1)).toEqual([]);
    expect(cells(subsets, 2)).toEqual(['∅', '2', '1', '1,2']);
    const orders = search.permutations().at(-1)!;
    expect(cells(orders)).toEqual([1, 2, 3]);
    expect(cells(orders, 1)).toEqual(['123', '132', '213', '231', '321', '312']);
    const sums = search['combination-sum']().filter((step) => cells(step, 2)[0] === 0);
    expect(sums.map((step) => cells(step, 1))).toContainEqual([2, 2, 3]);
    expect(cells(sums.at(-1)!, 1)).toEqual([7]);
    expect(cells(sums.at(-1)!, 2)).toEqual([0, 2]);
  });

  it('finds exactly the two legal four-queen layouts', () => {
    const solutions = search['n-queens']()
      .map((step) => board(step).map((line) => line.indexOf('Q')))
      .filter((columns) => !columns.includes(-1));
    expect(new Set(solutions.map((indices) => indices.join('')))).toEqual(
      new Set(['1302', '2031']),
    );
  });

  it('abandons a dead end before following the top row', () => {
    const visited = search['word-search']().map((step) => step.views[0].done);
    expect(visited).toEqual([[], [0], [0, 3], [0], [0, 1], [0, 1, 2]]);
  });

  it('erases an incorrect guess and solves the puzzle without changing clues', () => {
    const steps = search.sudoku();
    const firstCell = steps.map((step) => board(step)[0][0]);
    expect(firstCell.slice(2, 6)).toEqual([3, 3, '·', 5]);
    const start = board(steps[0]),
      solved = board(steps.at(-1)!);
    solved.forEach((line, r) => {
      expect([...line].sort().join('')).toEqual('123456789');
      expect(
        solved
          .map((other) => other[r])
          .sort()
          .join(''),
      ).toEqual('123456789');
      line.forEach((digit, c) => {
        if (start[r][c] !== '·') expect(digit).toEqual(start[r][c]);
      });
    });
    for (let r = 0; r < 9; r += 3) {
      for (let c = 0; c < 9; c += 3) {
        const box = solved.slice(r, r + 3).flatMap((line) => line.slice(c, c + 3));
        expect(box.sort().join('')).toEqual('123456789');
      }
    }
  });
});

describe('Worked challenges and boundary cases in the playground', () => {
  it.each([
    ['fibonacci', '[0, 1, 2].map(fibonacci)', '[0,1,1]'],
    ['climbing-stairs', '[0, 1, 2, 3].map(climb)', '[1,1,2,3]'],
    [
      'climbing-stairs',
      '(() => { const ways=[1,1,0]; for (let i=3;i<=3;i++) ways[i]=(ways[i-1]??0)+(ways[i-2]??0); return ways; })()',
      '[1,1,0,1]',
    ],
    ['house-robber', 'rob([5, 6, 5])', '10'],
    ['coin-change', '[0, 7].map(target => coinChange([2, 4], target))', '[0,-1]'],
    ['knapsack', 'knapsack([{ weight: 2, value: 3 }], 4)', '3'],
    ['longest-increasing-subsequence', 'lis([2, 2, 2])', '1'],
    ['longest-common-subsequence', "lcs('abc', 'bac')", '2'],
    ['edit-distance', "[editDistance('ab', 'ba'), editDistance('', 'abc')]", '[2,3]'],
    ['interval-scheduling', 'schedule([[3, 4], [1, 2], [2, 3]])', '[[1,2],[2,3],[3,4]]'],
    ['huffman-coding', '[huffmanBits([7]), huffmanBits([1, 1, 1, 1])]', '[0,8]'],
    ['jump-game', '[canJump([]), canJump([0]), canJump([3, 2, 1, 0, 4])]', '[false,true,false]'],
    ['gas-station', 'gasStation([1, 2, 3], [2, 2, 3])', '-1'],
    [
      'fractional-knapsack',
      'fractional([{weight: 30, value: 120}, {weight: 10, value: 60}, {weight: 20, value: 100}], 15)',
      '85',
    ],
    ['assign-cookies', 'assignCookies([2, 2, 3], [1, 2, 3])', '2'],
    ['subsets', 'subsets([])', '[[]]'],
    ['permutations', 'new Set(permutations([1, 1, 2]).map(a => a.join())).size', '3'],
    ['combination-sum', 'combinations([3, 2], 6)', '[[3,3],[2,2,2]]'],
    ['n-queens', '[1, 2, 3, 4].map(queens)', '[1,0,0,2]'],
    [
      'word-search',
      "['ABA', 'ABDA'].map(word => wordSearch([['A', 'B', 'C'], ['B', 'D', 'A']], word))",
      '[false,true]',
    ],
  ])('checks %s', async (id, expression, expected) => {
    expect(await runExample(id, expression)).toBe(expected);
  });

  it('solves the Sudoku challenge with one extra blank exactly as the demo predicts', async () => {
    const steps = search.sudoku();
    const puzzle = board(steps[0]).map((line) => line.map((value) => Number(value) || 0));
    puzzle[0][2] = 0;
    const sample = `(() => { const board = ${JSON.stringify(puzzle)}; return solve(board) && board; })()`;
    expect(await runExample('sudoku', sample)).toBe(JSON.stringify(board(steps.at(-1)!)));
  });
});
