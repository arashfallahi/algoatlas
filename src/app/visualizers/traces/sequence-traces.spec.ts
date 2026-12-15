import { describe, expect, it } from 'vitest';
import { traces as arrays } from './arrays';
import { traces as strings } from './strings';
import { traces as stacks } from './stacks';

describe('Array walkthroughs', () => {
  it('moves each pointer inward until its pair reaches the target', () => {
    const frames = arrays['two-pointers']();
    expect(frames.slice(1).map((f) => f.views[0].active)).toEqual([
      [0, 3],
      [0, 2],
      [1, 2],
    ]);
    expect(arrays['two-sum']().at(-1)?.views).toMatchObject([
      { active: [1, 2] },
      { values: ['5→0', '2→1'], active: [1] },
    ]);
  });

  it('separates window sums, prefix totals and the maximum contiguous sum', () => {
    expect(arrays['sliding-window']().at(-1)?.views[1]).toMatchObject({ values: [2, 3, 8] });
    expect(arrays['prefix-sum']().at(-1)?.views[1]).toMatchObject({
      values: [0, 4, 6, 13, 14],
      active: [1, 3],
    });
    expect(arrays.kadane().at(-1)?.views).toMatchObject([
      { active: [1, 2, 3] },
      { values: [5] },
      { values: [5] },
    ]);
  });

  it('rechecks the unknown value after moving 2 to the suffix', () => {
    const frames = arrays['dutch-national-flag']();
    expect(frames[1].views[0]).toMatchObject({ values: [1, 0, 2], active: [0], done: [2] });
    expect(frames.at(-1)?.views[0]).toMatchObject({ values: [0, 1, 2] });
  });

  it('extends the same interval for touching and overlapping endpoints', () => {
    expect(
      arrays['merge-intervals']()
        .slice(2, 5)
        .map((f) => f.views[1]),
    ).toMatchObject([{ values: ['1–3'] }, { values: ['1–6'] }, { values: ['1–7'] }]);
  });

  it('snapshots left products before multiplying by right products', () => {
    const frames = arrays['product-except-self']();
    expect(frames[3].views[1]).toMatchObject({ values: [1, 2, 6] });
    expect(frames.at(-1)?.views[1]).toMatchObject({ values: [12, 8, 6] });
  });

  it('reverses the whole array before restoring both groups', () => {
    const frames = arrays['rotate-array']();
    expect(frames.slice(1, -1).map((f) => f.views[0])).toMatchObject([
      { swap: [0, 4] },
      { swap: [1, 3] },
      { swap: [0, 1] },
      { swap: [2, 4] },
    ]);
    expect(frames[3].views[0]).toMatchObject({ values: [5, 4, 3, 2, 1] });
    expect(frames.at(-1)?.views[0]).toMatchObject({ values: [4, 5, 1, 2, 3] });
  });

  it('cancels the initial candidate and verifies the majority positions', () => {
    const frames = arrays['majority-vote']();
    expect(frames[2].views[1]).toMatchObject({ values: [2, 0] });
    expect(frames.at(-1)?.views).toMatchObject([{ active: [2, 3, 4] }, { values: [3] }]);
  });
});

describe('String walkthroughs', () => {
  it('distinguishes mirrored pairs and a palindrome centered between letters', () => {
    expect(strings.palindrome().at(-1)?.views[0]).toMatchObject({
      active: [2],
      done: [0, 4, 1, 3],
    });
    expect(strings['expand-around-center']().at(-1)?.views[1]).toMatchObject({
      values: ['b', 'b'],
    });
  });

  it('consumes every letter and groups words by counts', () => {
    expect(strings['anagram-check']().at(-1)?.views[2]).toMatchObject({
      values: [...'listen'].map((c) => c + '×0'),
    });
    expect(strings['group-anagrams']().at(-1)?.views.slice(1)).toMatchObject([
      { values: ['eat', 'tea'] },
      { values: ['tan'] },
    ]);
  });

  it('keeps the unique window from sliding backward on an old repeat', () => {
    expect(strings['longest-unique-substring']().at(-1)?.views[0]).toMatchObject({
      active: [2, 3],
    });
    expect(strings['longest-common-prefix']().at(-1)?.views[0]).toMatchObject({
      done: [0, 6, 12, 1, 7, 13],
    });
  });

  it('uses the KMP prefix table to retry the same text position', () => {
    const frames = strings.kmp();
    expect(frames[0].views[2]).toMatchObject({ values: [0, '·', '·', '·'] });
    expect(frames[3].views).toMatchObject([
      { active: [] },
      { active: [1, 3] },
      { values: [0, 0, 1, '·'], active: [0] },
    ]);
    const mismatch = frames.findIndex((f) => f.views[0].active[0] === 3);
    expect(frames[mismatch].views).toMatchObject([
      { active: [3], done: [2] },
      { active: [3], done: [0] },
      { active: [2] },
    ]);
    expect(frames[mismatch + 1].views[0].active).toEqual([2, 3]);
    expect(frames.at(-1)?.views).toMatchObject([
      { active: [2, 3, 4, 5] },
      { active: [0, 1, 2, 3] },
      { values: [0, 0, 1, 0] },
    ]);
  });

  it('matches each rolling hash to the directly computed hash', () => {
    const frames = strings['rabin-karp']();
    const text = 'catnap';
    for (let i = 0; i <= 3; i++) {
      const expected = [...text.slice(i, i + 3)].reduce((acc, c) => acc * 257 + c.charCodeAt(0), 0);
      expect(frames[i].views[0]).toMatchObject({
        label: expect.stringContaining(String(expected)),
      });
    }
    expect(frames.slice(-4, -1).map((f) => f.views)).toMatchObject([
      [
        { active: [3], done: [] },
        { active: [0], done: [] },
      ],
      [
        { active: [4], done: [3] },
        { active: [1], done: [0] },
      ],
      [
        { active: [5], done: [3, 4] },
        { active: [2], done: [0, 1] },
      ],
    ]);
    expect(frames.at(-1)?.views[0].active).toEqual([3, 4, 5]);
  });
});

describe('Stack and queue walkthroughs', () => {
  it('compares the expected closing bracket before rejecting a mismatch', () => {
    const frames = stacks['valid-parentheses']();
    expect(frames.at(-2)?.views[1]).toMatchObject({ values: [')', ']'] });
    expect(frames.at(-1)?.message).toContain('false');
  });

  it('preserves duplicate minima and serves queue entries in arrival order', () => {
    const frames = stacks['min-stack']();
    expect(frames[4].views[2]).toMatchObject({ values: [5, 2] });
    expect(frames[5].views[2]).toMatchObject({ values: [5] });
    expect(stacks['queue-via-stacks']().at(-1)?.views[2]).toMatchObject({ values: [1, 2, 3] });
  });

  it('evaluates subtraction with the correct operand order', () => {
    const frames = stacks['postfix-evaluation']();
    expect(frames[3].views[1]).toMatchObject({ values: [5] });
    expect(frames.at(-1)?.views[1]).toMatchObject({ values: [10] });
  });

  it('resolves greater neighbors, distances and expiring maxima', () => {
    expect(stacks['next-greater-element']().at(-1)?.views[2]).toMatchObject({
      values: [4, 4, -1, -1],
    });
    expect(stacks['daily-temperatures']().at(-1)?.views[2]).toMatchObject({ values: [2, 1, 0, 0] });
    expect(stacks['sliding-window-maximum']().at(-1)?.views[2]).toMatchObject({ values: [4, 3] });
  });

  it('selects both bars under the maximal histogram rectangle', () => {
    const result = stacks['largest-histogram-rectangle']().at(-1);
    expect(result?.views[0].active).toEqual([2, 3]);
    expect(result?.views[1]).toMatchObject({ values: [] });
    expect(result?.views[2]).toMatchObject({ values: [10] });
  });

  it('removes the previous directory and skips empty segments and dots', () => {
    expect(stacks['simplify-path']().at(-1)?.views[1]).toMatchObject({ values: ['a', 'c'] });
  });
});
