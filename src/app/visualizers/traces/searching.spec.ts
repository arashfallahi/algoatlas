import { describe, expect, it } from 'vitest';
import { runExample } from '../../playground/example-testing';
import { traces } from './searching';

describe('Search walkthroughs', () => {
  it.each([
    ['linear-search', 'linearSearch([1, 2], 7)', '-1'],
    ['binary-search', 'binarySearch([1, 4], 4)', '1'],
    ['lower-bound', 'lowerBound([3, 3, 3], 4)', '3'],
    ['upper-bound', 'upperBound([3, 3, 3], 3)', '3'],
    ['rotated-search', 'rotatedSearch([2, 3, 4, 5, 1], 1)', '4'],
    ['peak-finding', '[findPeak([]), findPeak([4, 3, 2])]', '[-1,0]'],
    ['quickselect', '[2, 3, 4].map(k => quickselect([7, 2, 2, 2, 5], k))', '[2,2,5]'],
  ])('checks boundary cases for %s', async (id, sample, expected) => {
    expect(await runExample(id, sample)).toBe(expected);
  });

  it('stops at the first linear match and skips the later duplicate', () => {
    const frames = traces['linear-search']();
    expect(frames.slice(1).map((f) => f.views[0].active)).toEqual([[0], [], [1], [1]]);
    expect(frames.at(-1)?.views[1]).toMatchObject({ values: ['·', 1, '·', '·'] });
  });

  it('discards the first midpoint and all smaller values in the sorted search', () => {
    const frames = traces['binary-search']();
    expect(frames[1].views[0].active).toEqual([2]);
    expect(frames[2].views[1]).toMatchObject({ values: ['·', '·', '·', 3, 4] });
    expect(frames.at(-1)?.views[0].active).toEqual([3]);
  });

  it('keeps equal keys for the lower bound and skips them for the upper bound', () => {
    const lower = traces['lower-bound'](),
      upper = traces['upper-bound']();
    expect(lower[1].views[0].active).toEqual([2]);
    expect(upper[1].views[0].active).toEqual([2]);
    for (const frames of [lower, upper]) {
      expect(frames[0].views).toMatchObject([
        { values: [1, 3, 3, 8, 'end'] },
        { values: [0, 1, 2, 3, 4] },
      ]);
    }
    expect(lower.at(-1)?.views[1].active).toEqual([1]);
    expect(upper.at(-1)?.views[1].active).toEqual([3]);
  });

  it('rules out the sorted right half in the rotated search', () => {
    const frames = traces['rotated-search']();
    expect(frames[2].views[0].active).toEqual([3, 4, 5, 6]);
    expect(frames[3].views[1]).toMatchObject({ values: [0, 1, 2, '·', '·', '·', '·'] });
    expect(frames.at(-1)?.views[0].active).toEqual([1]);
  });

  it('keeps the peak through both a rising and a falling slope', () => {
    const frames = traces['peak-finding']();
    expect(frames.slice(1).map((f) => f.views[0].active)).toEqual([[1, 2], [2, 3], [2]]);
  });

  it('confirms the upper bound before narrowing to the smallest feasible number', () => {
    const frames = traces['binary-search-on-answer']();
    expect(frames.slice(1, -1).map((f) => f.views[0].active)).toEqual([[7], [3], [5], [4]]);
    expect(frames.at(-1)?.views).toMatchObject([
      { values: ['·', '·', '·', '·', 5, '·', '·', '·'] },
      { values: ['·', '·', '·', 16, 25, 36, '·', 64] },
    ]);
  });

  it('distinguishes a last possible solution from empty and infeasible ranges', async () => {
    const result = await runExample(
      'binary-search-on-answer',
      `[
      firstFeasible(1, 8, x => x * x >= 64),
      firstFeasible(1, 8, x => x * x >= 65),
      firstFeasible(5, 4, () => true),
      firstFeasible(-4, 2, x => x >= -1),
      firstFeasible(Number.MAX_SAFE_INTEGER - 2, Number.MAX_SAFE_INTEGER - 1, () => true)
    ]`,
    );
    expect(JSON.parse(result)).toEqual([8, null, null, -1, Number.MAX_SAFE_INTEGER - 2]);
  });

  it('shows each Quickselect swap before moving the pivot partition', () => {
    const frames = traces.quickselect();
    let swaps = 0;
    for (let i = 0; i < frames.length - 1; i++) {
      const current = frames[i].views[0];
      if (current.kind !== 'bars') throw new Error('Expected partition bars');
      const next = [...current.values];
      if (current.swap) {
        swaps++;
        const [from, to] = current.swap;
        [next[from], next[to]] = [next[to], next[from]];
      }
      expect(frames[i + 1].views[0]).toMatchObject({ values: next });
    }
    expect(swaps).toBeGreaterThan(0);
    expect(frames.find((f) => f.message.startsWith('Index 1 is outside'))?.views[0]).toMatchObject({
      values: [3, 1, 4, 6],
      active: [0, 1],
    });
    expect(frames.at(-1)?.views[0]).toMatchObject({ active: [1], values: [1, 3, 4, 6] });
  });
});
