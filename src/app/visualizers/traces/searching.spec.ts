import { describe, expect, it } from 'vitest';
import { traces } from './searching';

describe('Search walkthroughs', () => {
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

  it('tests only the necessary squares to find the smallest feasible number', () => {
    const frames = traces['binary-search-on-answer']();
    expect(frames.slice(1, -1).map((f) => f.views[0].active)).toEqual([[3], [5], [4]]);
    expect(frames.at(-1)?.views).toMatchObject([
      { values: ['·', '·', '·', '·', 5, '·', '·', '·'] },
      { values: ['·', '·', '·', 16, 25, 36, '·', '·'] },
    ]);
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
    expect(frames.at(-1)?.views[0]).toMatchObject({ active: [1], values: [1, 3, 4, 6] });
  });
});
