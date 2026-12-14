import { describe, expect, it } from 'vitest';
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
    expect(lengths[1]).toEqual(['∅', 0, 0, 0, 0]);
    expect(lengths.at(-1)).toEqual(['e', 0, 1, 2, 3]);
    expect(costs[1]).toEqual(['∅', 0, 1, 2, 3, 4]);
    expect(costs.at(-1)).toEqual(['t', 3, 2, 2, 1, 2]);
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
    const end = greedy['fractional-knapsack']().at(-1)!;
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
  });
});
