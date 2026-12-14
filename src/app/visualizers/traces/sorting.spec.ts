import { describe, expect, it } from 'vitest';
import type { Frame } from '../trace';
import { traces } from './sorting';

function values(step: Frame) {
  const view = step.views.find((v) => v.kind === 'row' || v.kind === 'bars');
  if (!view) throw Error('Missing array');
  return view.values;
}

describe('Sorting demos', () => {
  it.each(Object.keys(traces) as (keyof typeof traces)[])(
    'sorts the original values in %s',
    (id) => {
      const steps = traces[id]();
      const input = values(steps[0]);
      expect(values(steps.at(-1)!)).toEqual([...input].sort((a, b) => Number(a) - Number(b)));
    },
  );

  it('moves the indicated pair on the next step', () => {
    for (const run of [traces['bubble-sort'], traces['quick-sort'], traces['selection-sort']]) {
      const frames = run();
      let swaps = 0;
      frames.forEach(({ views }, index) => {
        const view = views[0];
        if (view.kind !== 'bars' || !view.swap) return;
        const [i, j] = view.swap;
        const expected = [...view.values];
        [expected[i], expected[j]] = [expected[j], expected[i]];
        expect(values(frames[index + 1])).toEqual(expected);
        swaps++;
      });
      expect(swaps).toBeGreaterThan(0);
    }
  });

  it('holds the insertion key outside the moving gap', () => {
    const gaps = traces['insertion-sort']().flatMap(({ views }) => {
      const [bars, key] = views;
      if (bars.kind !== 'bars' || bars.gap === undefined) return [];
      expect(key).toMatchObject({ values: [4] });
      return [bars.gap];
    });
    expect(gaps).toEqual([2, 1]);
  });

  it('merges both sorted halves and preserves order within a radix bucket', () => {
    const merge = traces['merge-sort']();
    expect(merge.at(-2)?.views).toMatchObject([
      { values: [1, 4] },
      { values: [2, 3] },
      { values: [1, 2, 3, 4] },
    ]);
    expect(traces['radix-sort']().map(values)).toContainEqual([21, 11, 12]);
  });
});
