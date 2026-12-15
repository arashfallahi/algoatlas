import type { arrays } from '../../catalog/lessons/arrays';
import { bars, frame, range, row, type Frame } from '../trace';

export const traces = {
  'two-pointers'() {
    const values = [1, 3, 5, 9];
    const target = 8;
    let left = 0,
      right = values.length - 1;
    const show = (message: string, active = [left, right]) =>
      frame(
        message,
        bars('Sorted values', values, active),
        row('Indices', range(0, values.length), active),
      );
    const frames = [show('Find two values that add up to 8. Start at opposite ends.', [])];
    while (left < right) {
      const sum = values[left] + values[right];
      const calculation = `${values[left]} + ${values[right]} = ${sum}`;
      if (sum === target) {
        frames.push(show(`${calculation}. Return indices [${left}, ${right}].`));
        break;
      }
      if (sum < target) {
        frames.push(show(`${calculation}. Move the left pointer inward to increase the sum.`));
        left++;
      } else {
        frames.push(show(`${calculation}. Move the right pointer inward to decrease the sum.`));
        right--;
      }
    }
    return frames;
  },

  'sliding-window'() {
    const values = [4, -2, 5, 3];
    let sum = values[0] + values[1],
      best = sum,
      winner = 0;
    const sums = [sum];
    const show = (message: string, start: number) =>
      frame(
        message,
        row('Window of two', values, [start, start + 1]),
        row('Window sums', sums, [start]),
        row('Best sum', [best]),
      );
    const frames = [show('Find the largest sum of two neighbors. The first pair gives 2.', 0)];
    for (let i = 1; i + 1 < values.length; i++) {
      const previous = sum;
      sum += values[i + 1] - values[i - 1];
      sums.push(sum);
      if (sum > best) {
        best = sum;
        winner = i;
      }
      frames.push(
        show(`Slide one place. ${previous} − (${values[i - 1]}) + ${values[i + 1]} = ${sum}.`, i),
      );
    }
    frames.push(
      show(`${values[winner]} and ${values[winner + 1]} give the largest sum, ${best}.`, winner),
    );
    return frames;
  },

  'prefix-sum'() {
    const values = [4, 2, 7, 1],
      prefix = [0];
    const show = (message: string, inputs: number[], totals: number[]) =>
      frame(message, row('Values', values, inputs), row('Prefix totals', prefix, totals));
    const frames = [
      show('Sum indices 1 through 2. Start with zero for the empty prefix.', [1, 2], [0]),
    ];
    for (const [i, value] of values.entries()) {
      prefix.push(prefix[i] + value);
      frames.push(
        show(
          `Add ${value} to ${prefix[i]} to get prefix[${i + 1}] = ${prefix[i + 1]}.`,
          [i],
          [i + 1],
        ),
      );
    }
    frames.push(
      show(
        `Subtract the prefix before index 1. ${prefix[3]} − ${prefix[1]} = ${prefix[3] - prefix[1]}.`,
        [1, 2],
        [1, 3],
      ),
    );
    return frames;
  },

  'two-sum'() {
    const values = [5, 2, 8, 1],
      target = 10;
    const seen = new Map<number, number>();
    const show = (message: string, indices: number[], key?: number) => {
      const keys = [...seen.keys()];
      return frame(
        message,
        row('Values', values, indices),
        row(
          'Map · value → index',
          keys.map((value) => `${value}→${seen.get(value)}`),
          key === undefined ? [] : [keys.indexOf(key)],
        ),
      );
    };
    const frames = [
      show('Find a pair that sums to 10. Look up each partner before saving the value.', []),
    ];
    for (const [i, value] of values.entries()) {
      const need = target - value;
      const j = seen.get(need);
      if (j !== undefined) {
        frames.push(
          show(
            `${target} − ${value} = ${need}. The map has ${need} at index ${j}. Return [${j}, ${i}].`,
            [j, i],
            need,
          ),
        );
        break;
      }
      seen.set(value, i);
      frames.push(
        show(`No earlier ${need} pairs with ${value}. Save ${value} at index ${i}.`, [i], value),
      );
    }
    return frames;
  },

  kadane() {
    const values = [-3, 4, -1, 2];
    let ending = values[0],
      best = ending;
    let start = 0,
      winner = [0];
    const show = (message: string, active: number[]) =>
      frame(
        message,
        row('Current subarray', values, active),
        row('Ending sum', [ending]),
        row('Best sum', [best]),
      );
    const frames = [
      show('Find the largest contiguous sum. Start with the first value, even if negative.', [0]),
    ];
    for (let i = 1; i < values.length; i++) {
      const restart = ending < 0;
      if (restart) start = i;
      ending = Math.max(values[i], ending + values[i]);
      const active = range(start, i + 1);
      if (ending > best) {
        best = ending;
        winner = active;
      }
      frames.push(
        show(
          restart
            ? `The previous sum was negative. Start over at ${values[i]}.`
            : `Extend through ${values[i]}. The sum is now ${ending} and the best is ${best}.`,
          active,
        ),
      );
    }
    frames.push(
      show(
        `The subarray [${winner.map((i) => values[i]).join(', ')}] wins with sum ${best}.`,
        winner,
      ),
    );
    return frames;
  },

  'dutch-national-flag'() {
    const values = [2, 0, 1];
    let low = 0,
      i = 0,
      high = values.length - 1;
    const show = (message: string) =>
      frame(
        message,
        row('Values', values, i <= high ? [i] : [], [
          ...range(0, low),
          ...range(high + 1, values.length),
        ]),
        row('Pointers · low, scan, high', [low, i, high]),
      );
    const frames = [show('Put zeros on the left and twos on the right. Scan the unknown region.')];
    while (i <= high) {
      if (values[i] === 2) {
        [values[i], values[high]] = [values[high], values[i]];
        high--;
        frames.push(
          show('Move 2 to the right. Keep the scan at the same index to inspect the new value.'),
        );
      } else if (values[i] === 1) {
        i++;
        frames.push(show('A 1 belongs in the middle. Advance only the scan.'));
      } else {
        [values[i], values[low]] = [values[low], values[i]];
        low++;
        i++;
        frames.push(show('Swap 0 to the left. Advance both low and scan.'));
      }
    }
    frames.push(
      frame(
        `Scan passed high. The sorted values are [${values.join(', ')}].`,
        row('Sorted', values, [], range(0, values.length)),
      ),
    );
    return frames;
  },

  'merge-intervals'() {
    const intervals = [
      [5, 7],
      [1, 3],
      [3, 6],
    ];
    const merged: number[][] = [];
    const format = (pair: number[]) => pair.join('–');
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row('Closed intervals', intervals.map(format), active),
        row('Merged', merged.map(format), merged.length ? [merged.length - 1] : []),
      );
    const frames = [show('Combine intervals that overlap or touch.')];
    intervals.sort(([a], [b]) => a - b);
    frames.push(show('Sort by the left endpoint. Only the last merged interval can grow.'));
    for (const [i, [start, end]] of intervals.entries()) {
      const last = merged.at(-1);
      if (!last || start > last[1]) {
        merged.push([start, end]);
        frames.push(show(`Start a new interval from ${start} to ${end}.`, [i]));
      } else {
        const previous = last[1];
        last[1] = Math.max(last[1], end);
        frames.push(
          show(`${start} ≤ ${previous}, so merge and keep the farther end, ${last[1]}.`, [i]),
        );
      }
    }
    frames.push(
      show(`The three ranges form one interval, ${format(merged[0])}.`, range(0, intervals.length)),
    );
    return frames;
  },

  'product-except-self'() {
    const values = [2, 3, 4],
      output: number[] = [];
    let left = 1,
      right = 1;
    const show = (message: string, active: number[] = []) =>
      frame(message, row('Values', values, active), row('Products', output, active));
    const frames = [
      show('At each index, multiply all the other values. Start with a left product of 1.'),
    ];
    for (const [i, value] of values.entries()) {
      output.push(left);
      frames.push(
        show(`Write ${left} before including ${value}. The next left product is ${left * value}.`, [
          i,
        ]),
      );
      left *= value;
    }
    for (let i = values.length - 1; i >= 0; i--) {
      const saved = output[i];
      output[i] *= right;
      frames.push(
        show(`Combine the left and right products. ${saved} × ${right} = ${output[i]}.`, [i]),
      );
      right *= values[i];
    }
    frames.push(show(`Each slot excludes its own value. The products are [${output.join(', ')}].`));
    return frames;
  },

  'rotate-array'() {
    const values = [1, 2, 3, 4, 5],
      k = 2;
    const frames = [
      frame(
        'Rotate right by two places. Bring the last two values to the front.',
        bars('Before rotation', values, range(values.length - k, values.length)),
      ),
    ];
    function reverse(lo: number, hi: number, label: string) {
      while (lo < hi) {
        const [left, right] = [values[lo], values[hi]];
        frames.push(
          frame(
            `${label}. Swap ${left} and ${right}.`,
            bars('Before swap', values, [lo, hi], [], [lo, hi]),
          ),
        );
        [values[lo], values[hi]] = [right, left];
        lo++;
        hi--;
      }
    }
    reverse(0, values.length - 1, 'Reverse the whole array');
    reverse(0, k - 1, 'Restore the first group');
    reverse(k, values.length - 1, 'Restore the second group');
    frames.push(
      frame(
        `Both groups are in order. The rotation gives [${values.join(', ')}].`,
        bars('After rotation', values, range(0, k)),
      ),
    );
    return frames;
  },

  'majority-vote'() {
    const values = [2, 1, 3, 3, 3];
    let candidate = 0,
      balance = 0;
    const frames = [
      frame(
        'Find a value with more than half the votes. Cancel opposing votes in pairs.',
        row('Votes', values),
        row('Candidate and balance', ['–', balance]),
      ),
    ];
    for (const [i, value] of values.entries()) {
      const choose = balance === 0;
      if (choose) candidate = value;
      balance += value === candidate ? 1 : -1;
      const message = choose
        ? `The balance was zero. Choose ${candidate} as the candidate and count its first vote.`
        : value === candidate
          ? `Another ${value} raises the balance to ${balance}.`
          : `${value} cancels one vote for ${candidate}. The balance falls to ${balance}.`;
      frames.push(
        frame(
          message,
          row('Votes', values, [i]),
          row('Candidate and balance', [candidate, balance]),
        ),
      );
    }
    const matches: number[] = [];
    for (const [i, value] of values.entries()) {
      if (value === candidate) matches.push(i);
      frames.push(
        frame(
          `Check ${value} against ${candidate}. Count ${matches.length} so far.`,
          row(
            'Verify the candidate',
            values,
            [i],
            matches.filter((j) => j !== i),
          ),
          row('Candidate and count', [candidate, matches.length]),
        ),
      );
    }
    frames.push(
      frame(
        `${candidate} wins ${matches.length} of ${values.length} votes, a strict majority.`,
        row('Votes for the majority', values, matches),
        row('Majority', [candidate]),
      ),
    );
    return frames;
  },
} satisfies Record<(typeof arrays)[number]['id'], () => Frame[]>;
