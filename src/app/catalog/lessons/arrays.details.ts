import type { LessonDetails } from '../lesson';
import type { arrays } from './arrays';

export const details = {
  'two-pointers': {
    steps: [
      'Set left and right pointers at the ends of an ascending array.',
      'If their sum equals the target, return both indices.',
      'If the sum is too small, increase the left index. Otherwise decrease the right index.',
      'Stop when the pointers meet to avoid using the same element twice.',
    ],
    example:
      'In [1, 3, 5, 9] for target 8, the sums are 10, 6, then 8. The answer is indices [1, 2].',
    code: `function pairSum(a: number[], target: number): number[] {
  let left = 0, right = a.length - 1;
  while (left < right) {
    const sum = a[left] + a[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return [];
}`,
    tip: 'When the largest available partner still gives a sum below the target, the smallest value can safely be discarded.',
  },
  'sliding-window': {
    steps: [
      'Check that the requested width k fits inside the array.',
      'Sum the first k entries and record the result as the best so far.',
      'Add the next entry and subtract the one leaving the window.',
      'Update the best sum after every slide.',
    ],
    example:
      'For [4, −2, 5, 3] with k = 2, the consecutive sums are 2, 3 and 8. The final window wins.',
    code: `function maxWindow(a: number[], k: number): number {
  if (!Number.isInteger(k) || k < 1 || k > a.length) {
    throw new RangeError('Invalid window size');
  }
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];
  let best = sum;
  for (let i = k; i < a.length; i++) {
    sum += a[i] - a[i - k];
    best = Math.max(best, sum);
  }
  return best;
}`,
    tip: 'Initialize the best result from a real window. Starting at zero gives a wrong answer when every value is negative.',
  },
  'prefix-sum': {
    steps: [
      'Store zero at index 0 for the empty prefix.',
      'At index i + 1 store the previous prefix plus the value at i.',
      'To sum indices from start through end − 1, subtract prefix[start] from prefix[end].',
    ],
    example:
      'For [4, 2, 7, 1], the prefix array is [0, 4, 6, 13, 14]. Indices 1 through 2 sum to 13 − 4 = 9.',
    code: `function rangeSums(a: number[]) {
  const prefix = [0];
  for (let i = 0; i < a.length; i++) {
    prefix.push(prefix[i] + a[i]);
  }
  return (start: number, end: number) => prefix[end] - prefix[start];
}

rangeSums([4, 2, 7, 1])(1, 3);`,
    tip: 'The O(n) setup pays off across many queries. If values change frequently, consider a Fenwick tree.',
  },
  'two-sum': {
    steps: [
      'Create a map from values to earlier indices.',
      'Subtract the current value from the target and look up this complement.',
      'Return both indices if the complement exists. Otherwise store the current value and continue.',
    ],
    example: 'For [5, 2, 8, 1] and target 10, the lookup for 8 finds the earlier 2. Return [1, 2].',
    code: `function twoSum(a: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < a.length; i++) {
    const j = seen.get(target - a[i]);
    if (j !== undefined) return [j, i];
    seen.set(a[i], i);
  }
  return [];
}`,
    tip: 'Look up the complement before storing the current value. This handles [3, 3] for target 6 without reusing one index.',
  },
  kadane: {
    steps: [
      'Initialize both the best sum ending here and the global maximum to the first value.',
      'For each new value, either start a fresh subarray or extend the previous one, whichever gives a larger sum.',
      'Record the largest ending sum seen anywhere.',
    ],
    example:
      'For [−3, 4, −1, 2], the best sums ending at each index are −3, 4, 3 and 5. The subarray [4, −1, 2] wins.',
    code: `function maxSubarray(a: number[]): number {
  if (!a.length) throw new RangeError('Empty array');
  let ending = a[0], best = a[0];
  for (let i = 1; i < a.length; i++) {
    ending = Math.max(a[i], ending + a[i]);
    best = Math.max(best, ending);
  }
  return best;
}`,
    tip: 'Extending a negative running sum only makes the next candidate smaller. For an all-negative array the answer is the largest element.',
  },
  'dutch-national-flag': {
    steps: [
      'Maintain a prefix of zeros, a middle group of ones and a suffix of twos.',
      'Inspect the first unknown value. For zero, swap it into the prefix and advance both left pointers.',
      'For one, advance the scan pointer alone.',
      'For two, swap it into the suffix and shrink the unknown region from the right. Inspect the incoming value next.',
    ],
    example:
      'Starting with [2, 0, 1], swap 2 with 1 to get [1, 0, 2]. Advance past 1, then place 0 at the front for [0, 1, 2].',
    code: `function sortColors(a: (0 | 1 | 2)[]) {
  let low = 0, i = 0, high = a.length - 1;
  while (i <= high) {
    if (a[i] === 0) {
      [a[i], a[low]] = [a[low], a[i]];
      low++;
      i++;
    } else if (a[i] === 2) {
      [a[i], a[high]] = [a[high], a[i]];
      high--;
    } else i++;
  }
  return a;
}`,
    tip: 'The high pointer points to an unclassified value. Advancing i after swapping with high could leave that value in the wrong region.',
  },
  'merge-intervals': {
    steps: [
      'Sort intervals by their starting points.',
      'When a range starts after the last merged end, add a new range.',
      'Otherwise extend the last end to the larger of the two ends.',
      'Return the merged ranges once the scan finishes.',
    ],
    example:
      'Sorting [[5, 7], [1, 3], [3, 6]] puts [1, 3] first. It touches [3, 6], which overlaps [5, 7], yielding [[1, 7]].',
    code: `type Interval = [number, number];

function mergeIntervals(input: Interval[]): Interval[] {
  const sorted = [...input].sort((a, b) => a[0] - b[0]);
  const merged: Interval[] = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    if (!last || start > last[1]) merged.push([start, end]);
    else last[1] = Math.max(last[1], end);
  }
  return merged;
}`,
    tip: 'Ask how to handle touching endpoints. For half-open intervals that should stay separate when they touch, use start >= last[1].',
  },
  'product-except-self': {
    steps: [
      'Walk left to right with a running product initialized to one.',
      'Write the product of values strictly to the left into each output slot.',
      'Walk right to left, multiplying each slot by the product of values strictly to the right.',
    ],
    example:
      'For [2, 3, 4], the left products are [1, 2, 6]. Multiply by [12, 4, 1] to get [12, 8, 6].',
    code: `function productExceptSelf(a: number[]): number[] {
  const result: number[] = [];
  let left = 1;
  for (const x of a) {
    result.push(left);
    left *= x;
  }
  let right = 1;
  for (let i = a.length - 1; i >= 0; i--) {
    result[i] *= right;
    right *= a[i];
  }
  return result;
}`,
    tip: 'The space bound excludes the required output array. This method handles zero values naturally.',
  },
  'rotate-array': {
    steps: [
      'Reduce the integer shift modulo the array length, handling an empty input separately.',
      'Reverse the entire array to bring the last k items to the front in reverse order.',
      'Reverse the first k items and the remaining items separately to restore each group’s order.',
    ],
    example:
      'Rotate [1, 2, 3, 4, 5] right by 2. Reverse to [5, 4, 3, 2, 1], then reverse each group to get [4, 5, 1, 2, 3].',
    code: `function rotateRight(a: number[], k: number): number[] {
  const n = a.length;
  if (!n) return a;
  k = ((k % n) + n) % n;
  function reverse(lo: number, hi: number) {
    while (lo < hi) {
      [a[lo], a[hi]] = [a[hi], a[lo]];
      lo++;
      hi--;
    }
  }
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
  return a;
}`,
    tip: 'JavaScript remainders can be negative. Normalizing the shift this way also handles a left rotation given as a negative k.',
  },
  'majority-vote': {
    steps: [
      'Choose a new candidate whenever the running balance reaches zero.',
      'Increment the balance for matching values and decrement it for other values.',
      'Make a second pass to verify that the final candidate appears more than n / 2 times.',
    ],
    example:
      'For [2, 1, 3, 3, 3], the first two values cancel. Candidate 3 gets three votes, which exceeds half the array.',
    code: `function majority(a: number[]): number | null {
  let candidate = 0, balance = 0;
  for (const x of a) {
    if (balance === 0) candidate = x;
    balance += x === candidate ? 1 : -1;
  }
  let count = 0;
  for (const x of a) if (x === candidate) count++;
  return count > a.length / 2 ? candidate : null;
}`,
    tip: 'Canceling two different values removes at most one copy of a true majority, so that majority must survive.',
  },
} satisfies Record<(typeof arrays)[number]['id'], LessonDetails>;
