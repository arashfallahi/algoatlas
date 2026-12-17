import { describe, it, expect } from 'vitest';
import { bubbleTrace } from './trace';

describe('Bubble Sort trace', () => {
  it('shows each comparison before changing only the indicated pair', () => {
    const input = Object.freeze([4, 3, 1, 2, 2, -1]);
    const frames = bubbleTrace(input);
    expect(frames[0].values).toEqual(input);
    frames.slice(0, -1).forEach(({ values, pair, sortedFrom }, index) => {
      const expected = [...values];
      const i = pair!;
      expect(i + 1).toBeLessThan(sortedFrom);
      if (expected[i] > expected[i + 1])
        [expected[i], expected[i + 1]] = [expected[i + 1], expected[i]];
      expect(frames[index + 1].values).toEqual(expected);
    });
    expect(frames.at(-1)).toMatchObject({ pair: null, sortedFrom: 0, values: [-1, 1, 2, 2, 3, 4] });
  });
  it('stops after the first pass with no swaps and handles trivial inputs', () => {
    expect(bubbleTrace([1, 2, 3])).toHaveLength(3);
    expect(bubbleTrace([])).toHaveLength(1);
    expect(bubbleTrace([1])).toHaveLength(1);
  });

  it('finishes every small signed input within the comparison bound', () => {
    // Exhaust all 364 arrays of length 0..5 over three keys, including duplicates.
    function check(input: number[]) {
      const { length: n } = input;
      const frames = bubbleTrace(Object.freeze(input));
      const sorted = [...input].sort((a, b) => a - b);
      const context = JSON.stringify(input);
      expect(frames.at(-1)?.values, context).toEqual(sorted);
      expect(frames.length - 1, context).toBeLessThanOrEqual((n * (n - 1)) / 2);
      for (const { values, sortedFrom } of frames) {
        expect(values.slice(sortedFrom), context).toEqual(sorted.slice(sortedFrom));
      }
      if (n < 5) for (const key of [-1, 0, 1]) check([...input, key]);
    }

    check([]);
  });
});
