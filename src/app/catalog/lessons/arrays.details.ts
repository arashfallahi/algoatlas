import type { LessonDetails } from '../lesson';
import type { arrays } from './arrays';

export const details = {
  'two-pointers': {
    intuition:
      'Use opposing pointers to find a sum in a sorted array without allocating a lookup table. A sum below the target rules out the left endpoint even with its largest remaining partner. A sum above the target similarly rules out the right endpoint, so every discarded position is safe to skip.',
    analysis:
      'Each unsuccessful comparison moves one pointer inward. For n ≥ 1 sorted elements that means at most n − 1 pair sums, or O(n) time. Two indices take O(1) space. Sorting unsorted input first would add work and might change the original indices.',
    challenge:
      'Try target 6 on [3] and [3, 3]. The expected answers are [] and [0, 1]. Check why changing the loop guard to left <= right breaks the first case.',
    sample: 'pairSum([1, 3, 5, 9], 8)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => 2 * i);
  return () => pairSum(a, n + 1);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Search n sorted even integers for an odd sum. No pair qualifies, so the pointers meet after n − 1 moves.',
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
    tips: [
      'When the largest available partner still gives a sum below the target, the smallest value can safely be discarded.',
      'If original positions matter on unsorted input, sort pairs of values and indices together. Return the saved indices when the sum matches.',
      'To list distinct value pairs, move both pointers past duplicates after a match. For [1, 1, 2, 3, 3] and target 4, report (1, 3) once.',
    ],
  },
  'sliding-window': {
    intuition:
      'Use a sliding window when every candidate spans the same number of consecutive values. Neighboring windows share all but one value. Subtracting the outgoing value and adding the incoming one preserves the exact sum of the active window.',
    analysis:
      'The initial window of width k costs O(k) time, followed by n − k constant-time updates for n inputs. Together they cost O(n). Reading outgoing values directly from the input keeps auxiliary space at O(1).',
    challenge:
      'Set k to 2 on [−9, −2, −3, −6]. The best sum is −5. Then try k = 4 and verify the single window sums to −20.',
    sample: 'maxWindow([4, -2, 5, 3], 2)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => (i % 9) - 4);
  return () => maxWindow(a, 4);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario: 'Scan n cyclic values from −4 to 4 with a fixed window width of four.',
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
    tips: [
      'Initialize the best result from a real window. Starting at zero gives a wrong answer when every value is negative.',
      'To return the earliest winning window, save its start i − k + 1 only when the sum strictly improves. Initialize the start to zero.',
      'For a stream, keep the last k readings in a circular buffer. Subtract the oldest reading before overwriting it.',
    ],
  },
  'prefix-sum': {
    intuition:
      'Choose prefix sums for many range queries over an unchanged array. Prefix i stores the sum of exactly the first i values. Subtracting the prefix at the start removes everything before the desired range from the prefix at the end.',
    analysis:
      'Building n + 1 running totals from n values takes O(n) time and O(n) storage retained by the returned function. Each query uses two lookups and one subtraction, costing O(1) time and extra space. The total for q queries is O(n + q).',
    challenge:
      'Build the query function for [4, −5, 2]. Check ranges [0, 3), [1, 3) and [2, 2). The sums should be 1, −3 and 0.',
    sample: 'rangeSums([4, 2, 7, 1])(1, 3)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i % 10);
  return () => rangeSums(a)(n / 2, n);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Build the prefix table for n repeating digits and make one query for the second half. The linear construction is included.',
    steps: [
      'Store zero at index 0 for the empty prefix.',
      'At index i + 1 store the previous prefix plus the value at i.',
      'For integer indices 0 ≤ start ≤ end ≤ n, subtract prefix[start] from prefix[end]. This includes start and excludes end. An empty range sums to zero.',
    ],
    example:
      'For [4, 2, 7, 1], the prefix array is [0, 4, 6, 13, 14]. Indices 1 through 2 sum to 13 − 4 = 9.',
    code: `function rangeSums(a: number[]) {
  const prefix = [0];
  for (let i = 0; i < a.length; i++) {
    prefix.push(prefix[i] + a[i]);
  }
  return (start: number, end: number) => {
    if (!Number.isInteger(start) || !Number.isInteger(end) ||
        start < 0 || start > end || end >= prefix.length) {
      throw new RangeError('Invalid range');
    }
    return prefix[end] - prefix[start];
  };
}`,
    tips: [
      'The O(n) setup pays off across many queries. If values change frequently, consider a Fenwick tree.',
      'Translate inclusive endpoints before calling the query. The sum from index 2 through index 5 uses start 2 and end 6.',
      'Check any prefix table by subtracting neighboring entries. The difference between prefix[i + 1] and prefix[i] must equal a[i].',
    ],
  },
  'two-sum': {
    intuition:
      'Choose a hash map when values are unordered and the original indices matter. Before index i, the map contains an earlier position for every distinct value already scanned. A complement lookup therefore checks all possible partners to the left at once.',
    analysis:
      'For n inputs, one lookup and at most one update per element give O(n) average time with expected constant-time map operations. Up to n distinct keys and their indices occupy O(n) auxiliary space.',
    challenge:
      'Trace [0, 4, 0] with target 0. The expected pair is [0, 2]. Replace the explicit undefined check with a truthiness test and see why index zero gets lost.',
    sample: 'twoSum([5, 2, 8, 1], 10)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  return () => twoSum(a, -1);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Search n distinct nonnegative integers for a sum of −1. Every lookup misses and the map grows to n entries.',
    steps: [
      'Create a map from values to earlier indices.',
      'Subtract the current value from the target and look up this complement.',
      'Return both indices if the complement exists. Otherwise store the current value and continue.',
    ],
    example:
      'For [5, 2, 8, 1] and target 10, read 8 at index 2. Look up 10 − 8 = 2 and find it at index 1. Return [1, 2].',
    code: `function twoSum(a: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < a.length; i++) {
    const j = seen.get(target - a[i]);
    if (j !== undefined) return [j, i];
    seen.set(a[i], i);
  }
  return [];
}`,
    tips: [
      'Look up the complement before storing the current value. This handles [3, 3] for target 6 without reusing one index.',
      'Each map update replaces the previous index. For [2, 2, 5] and target 7 this returns [1, 2]. Store only the first occurrence if you need [0, 2].',
      'To count all index pairs, store frequencies. Add the complement’s frequency to the answer before incrementing the current value’s count.',
    ],
  },
  kadane: {
    intuition:
      'Use Kadane’s algorithm for the largest sum over a contiguous, nonempty range. Any range ending at the current position either starts here or extends a range ending one step earlier. Only the best earlier ending sum can win after adding the current value.',
    analysis:
      'For n elements, each of the n − 1 updates performs one addition and two maximum comparisons. This gives O(n) time. Retaining only the current ending sum and the overall maximum gives O(1) extra space.',
    challenge:
      'Try [−8, −3, −5] and verify the answer is −3. Next try [4, −2, 3]. The answer 5 shows why a negative value can belong inside the best range.',
    sample: 'maxSubarray([-3, 4, -1, 2])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 5 : -3));
  return () => maxSubarray(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Scan n values alternating between 5 and −3. Every position updates the best ending sum.',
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
    tips: [
      'Extending a negative running sum only makes the next candidate smaller. For an all-negative array the answer is the largest element.',
      'To recover the range, save a new start whenever you restart the sum. Copy that start and the current index each time the global best improves.',
      'When the previous sum is zero, extending and restarting tie. For [0, 5], extending gives the earliest start and restarting gives the shorter range.',
    ],
  },
  'dutch-national-flag': {
    intuition:
      'Choose three-way partitioning for exactly three known classes. Positions before low contain zeros, those from low to i − 1 contain ones, and positions after high contain twos. Each action preserves these regions while shrinking the unknown interval by one.',
    analysis:
      'For n values, each iteration increments i or decrements high, so the unknown region vanishes after exactly n iterations. Time is O(n). Three indices and temporary swap values need O(1) extra space.',
    challenge:
      'Trace [1, 2, 0]. After swapping 2 with 0, the array is [1, 0, 2]. Keep i in place for one more step to obtain [0, 1, 2].',
    sample: 'sortColors([2, 0, 1])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i): 0 | 1 | 2 => i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 1);
  return () => sortColors(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Partition n entries cycling through 2, 0 and 1. Each iteration classifies one entry.',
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
    tips: [
      'The high pointer points to an unclassified value. Advancing i after swapping with high could leave that value in the wrong region.',
      'After a swap with low, advancing i is safe. Either the swap was with itself or the incoming value was a known 1.',
      'Reuse these three regions in quicksort by comparing each value with the pivot. Skip the entire equal region in the recursive calls.',
    ],
  },
  'merge-intervals': {
    intuition:
      'Use this sweep to combine overlapping time slots or numeric ranges. Once intervals are ordered by start, only the last merged interval can overlap the next one. When a new start exceeds its end, no future start can reopen that closed group.',
    analysis:
      'For n intervals, copying and scanning cost O(n). Assuming an O(n log n) comparison sort with at most linear workspace, sorting dominates the time. The copied array uses O(n) auxiliary space and there can be up to n output ranges.',
    challenge:
      'Try [[1, 9], [2, 3], [8, 11]]. The expected result is [[1, 11]]. Replacing the merged end directly with 3 would lose the overlap with [8, 11].',
    sample: 'mergeIntervals([[5, 7], [1, 3], [3, 6]])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i): Interval => {
    const start = (37 * i) % n;
    return [start, start + 2];
  });
  return () => mergeIntervals(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n * Math.log2(n),
    scenario:
      'Sort n overlapping ranges of width two with start positions in a fixed permutation, then merge them into one range.',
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
    tips: [
      'Ask how to handle touching endpoints. For half-open intervals that should stay separate when they touch, use start >= last[1].',
      'If the input already arrives in start order, keep just the current range and emit it when a gap appears. Remember to emit the final range.',
      'Copying the outer array still shares its inner pairs. Pushing a fresh [start, end] lets you extend a range without changing the caller’s input.',
    ],
  },
  'product-except-self': {
    intuition:
      'Choose two directional passes when a product must exclude one position and division could encounter zero. The first pass stores everything to the left of each slot. On the way back, the running product contains everything to its right, so the two factors cover every other position once.',
    analysis:
      'Two passes over n numbers do constant work per element, giving O(n) time. The output needs n slots, and the two running products use O(1) additional space. Exact results require products within the precision of JavaScript numbers.',
    challenge:
      'Try [2, 0, 4], then [2, 0, 0]. The expected outputs are [0, 8, 0] and [0, 0, 0]. Explain which excluded index can remove all zeros.',
    sample: 'productExceptSelf([2, 3, 4])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i % 2 === 0 ? 1 : -1);
  return () => productExceptSelf(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Multiply n alternating 1 and −1 values. Products stay small while both passes traverse every entry.',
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
    tips: [
      'The space bound excludes the required output array. This method handles zero values naturally.',
      'For a single input [7], the result is [1]. Excluding the only element leaves an empty product, whose value is one.',
      'Use the running product before updating it in both loops. Reversing those two statements on either pass includes the very factor you need to omit.',
    ],
  },
  'rotate-array': {
    intuition:
      'Use three reversals when a cyclic shift must happen in place. Think of the input as a prefix followed by a suffix of length k. A full reversal swaps the groups and reverses each internally, so reversing each group restores its original order in the new location.',
    analysis:
      'For n elements and a normalized shift k, the three reversals cover lengths n, k and n − k. Their total is 2n, giving O(n) time. In-place swaps and iterative indices use O(1) auxiliary space.',
    challenge:
      'Rotate [1, 2, 3, 4] by −1 and by 7 using fresh inputs. Both shifts normalize to 3, yielding [2, 3, 4, 1].',
    sample: 'rotateRight([1, 2, 3, 4, 5], 2)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  return () => rotateRight(a, n / 4);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Rotate n ascending values by one quarter of their length. All three reversals run on every input.',
    steps: [
      'Check that the shift is a safe integer. Return an empty input unchanged. Otherwise normalize the shift to a value from 0 through n − 1.',
      'Reverse the entire array to bring the last k items to the front in reverse order.',
      'Reverse the first k items and the remaining items separately to restore each group’s order.',
    ],
    example:
      'Rotate [1, 2, 3, 4, 5] right by 2. Reverse to [5, 4, 3, 2, 1], then reverse each group to get [4, 5, 1, 2, 3].',
    code: `function rotateRight(a: number[], k: number): number[] {
  if (!Number.isSafeInteger(k)) throw new RangeError('Invalid shift');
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
    tips: [
      'JavaScript remainders can be negative. Normalizing the shift this way also handles a left rotation given as a negative k.',
      'Check the result by tracking a single element. After a right shift of 2 in a five-item array, the item at index 4 belongs at (4 + 2) % 5 = 1.',
      'A normalized shift of zero leaves every element in place. Return early in that case to skip two full reversals.',
    ],
  },
  'majority-vote': {
    intuition:
      'Use majority voting to test whether a value occurs more than half the time. Discarding two different values removes at most one copy of any majority, so a true majority survives all cancellations. The verification pass rejects a survivor that lacks enough votes.',
    analysis:
      'For n elements, choosing and verifying a candidate each take one full pass. The O(n) total time uses O(1) auxiliary space for the candidate, balance and verification count, regardless of how many distinct values occur.',
    challenge:
      'Compare [2, 1, 2, 1] with [2, 1, 2, 1, 2]. The first returns null because exactly half is insufficient. The second returns 2.',
    sample: 'majority([2, 1, 3, 3, 3])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i % 2);
  return () => majority(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Alternate zeros and ones across n positions. The even sizes force a tie, which the verification pass rejects.',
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
    tips: [
      'Canceling two different values removes at most one copy of a true majority, so that majority must survive.',
      'A positive final balance can be misleading. In [1, 2, 3], the survivor 3 has only one vote, so verification returns null.',
      'Ask whether the input can be replayed. A stream with a guaranteed majority needs only the candidate pass. Without that guarantee, plan how to verify the count.',
    ],
  },
} satisfies Record<(typeof arrays)[number]['id'], LessonDetails>;
