import type { LessonDetails } from '../lesson';
import type { searching } from './searching';

export const details = {
  'linear-search': {
    intuition:
      'Choose a scan for a single lookup in unsorted input, especially when you need the first match. Before testing index i, every earlier position has already failed the equality check. A match at i is therefore the earliest one possible.',
    analysis:
      'For n elements, a missing target forces n checks, giving O(n) worst-case time. A match at index zero costs O(1). The scan keeps one index and uses O(1) auxiliary space.',
    challenge:
      'Search [7, 7, 4] first for 7 and then for 5. The first call should return 0 after one comparison, and the second should return −1 after three.',
    sample: 'linearSearch([8, 2, 6, 2], 2)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i % 7);
  return () => linearSearch(a, -1);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Scan n repeated digits from 0 to 6 for the absent target −1. Every element must be checked.',
    steps: [
      'Begin at the first index, even if the array is unsorted.',
      'Return the current index as soon as the value equals the target.',
      'If the scan ends without a match, return −1.',
    ],
    example: 'In [8, 2, 6, 2], searching for 2 checks 8, then 2, and returns index 1.',
    code: `function linearSearch(a: number[], target: number): number {
  for (let i = 0; i < a.length; i++) {
    if (a[i] === target) return i;
  }
  return -1;
}`,
    tips: [
      'For one query on unordered data, a scan can be cheaper than sorting first.',
      'For repeated queries on a fixed array, store the first index of each value in a map. Skip later duplicates when building it.',
      'Check the result against −1 explicitly. A truthiness check treats a match at index 0 as false and a miss as true.',
    ],
  },
  'binary-search': {
    intuition:
      'Choose binary search when a sorted array supports direct indexing and any matching position is acceptable. If a target is present, at least one match stays between the inclusive boundaries. The midpoint comparison rules out a whole half using the ordering of the data.',
    analysis:
      'With n sorted entries, each unsuccessful comparison leaves at most half the candidates. That gives O(log n) worst-case time per lookup, excluding any initial sorting. Iterative boundary updates use O(1) auxiliary space.',
    challenge:
      'Search [1, 4] for 4. After the first comparison both boundaries are 1. Change the loop condition to lo < hi and observe why the valid match disappears.',
    sample: 'binarySearch([1, 4, 6, 8, 9], 8)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  return () => binarySearch(a, n);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => Math.log2(n) + 1,
    scenario:
      'Search n ascending integers from 0 to n − 1 for n. The target lies just past the last entry.',
    steps: [
      'Start with both endpoints of an ascending array included.',
      'Return the middle index if its value matches the target.',
      'Discard the left half for a larger target or the right half for a smaller one. Exclude the midpoint in both cases.',
      'If the endpoints cross, return −1.',
    ],
    example:
      'Search [1, 4, 6, 8, 9] for 8. The middle value 6 is too small, so the next midpoint is index 3, which holds 8.',
    code: `function binarySearch(a: number[], target: number): number {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    tips: [
      'This search can return any matching index. For a first occurrence, find the lower bound and check its value.',
      'Ask whether the input supports fast indexing. On a linked list, finding each midpoint can erase the time advantage of halving the range.',
      'For descending data, reverse the comparison that selects the next half. The equality check and inclusive endpoints stay the same.',
    ],
  },
  'lower-bound': {
    intuition:
      'Use a lower bound to insert a value before its duplicates or find the first qualifying index. Every value before lo is smaller than the target. Every existing value at or beyond hi is at least the target, so when the boundaries meet the answer is unique.',
    analysis:
      'Each comparison halves the unresolved range of n sorted elements, giving O(log n) time. Only the two boundaries and midpoint require storage, for O(1) extra space. The cost of shifting entries for an actual insertion is separate.',
    challenge:
      'Find the lower bound of 4 and 9 in [2, 4, 4, 8]. Expect 1 and 4. The second answer is the array length, a valid insertion point.',
    sample: 'lowerBound([1, 3, 3, 8], 3)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => Math.floor(i / 2));
  return () => lowerBound(a, 0);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => Math.log2(n) + 1,
    scenario:
      'Search n sorted entries with two copies of each value. Seeking the first zero repeatedly narrows the left half.',
    steps: [
      'Use the array length as the fallback index when all values are smaller.',
      'At a midpoint below the target, rule out every index through that midpoint.',
      'Otherwise keep the midpoint as a possible answer by moving the high boundary to it.',
      'Return the boundary when the two indices meet.',
    ],
    example:
      'For [1, 3, 3, 8] and target 3, index 2 qualifies. Looking left finds the first qualifying index at 1.',
    code: `function lowerBound(a: number[], target: number): number {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    tips: [
      'The returned position is a valid insertion point before any duplicates, even if the target is missing.',
      'The returned index counts entries strictly smaller than the target. For [2, 2, 5] and target 4, both copies of 2 count.',
      'To find the closest value, compare the entry at the lower bound with its predecessor. Skip either index if it falls outside the array.',
    ],
  },
  'upper-bound': {
    intuition:
      'Choose an upper bound to find the position after a run of equal keys. Every value below lo is at most the target, and all values at or beyond hi are larger. Moving past equality lets the final boundary skip every duplicate.',
    analysis:
      'For n sorted entries, each iteration roughly halves the unknown interval, so finding the insertion index costs O(log n) time. Only indices change, using O(1) auxiliary space. Inserting a value there could still require O(n) shifts.',
    challenge:
      'Try [3, 3, 3] with targets 2 and 3. Index 0 holds the first value greater than 2. No value exceeds 3, so its upper bound is the array length, 3.',
    sample: 'upperBound([1, 3, 3, 8], 3)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => Math.floor(i / 2));
  return () => upperBound(a, n / 2 - 1);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => Math.log2(n),
    scenario:
      'Search n sorted entries in equal pairs. Find the insertion point after the final repeated value.',
    steps: [
      'Set the high boundary to the array length, a valid insertion position.',
      'If the middle value is less than or equal to the target, move the low boundary past it.',
      'Otherwise keep that position as the high boundary. Return the index where the boundaries meet.',
    ],
    example:
      'In [1, 3, 3, 8], both copies of 3 can be skipped. The upper bound for 3 is index 3, where 8 begins.',
    code: `function upperBound(a: number[], target: number): number {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] <= target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    tips: [
      'Subtract the lower bound from the upper bound to count occurrences in logarithmic time.',
      'To find the last value at most the target, step back one index from the upper bound. An upper bound of zero means no such value exists.',
      'When records arrive in time order, insert a new record at the upper bound of its key to preserve arrival order among ties.',
    ],
  },
  'rotated-search': {
    intuition:
      'Use this search for distinct ascending keys shifted around one pivot. A rotation introduces at most one descending edge, so at least one side of the midpoint is ordered. The endpoints of that side tell you whether it can contain the target.',
    analysis:
      'At most half of the n distinct candidates survive a comparison, giving O(log n) time and O(1) extra space for the indices. The distinctness assumption is essential because equal endpoints can conceal the descending edge.',
    challenge:
      'Rotate [1, 2, 3, 4, 5] to [2, 3, 4, 5, 1]. Search for 1, then 6. The expected indices are 4 and −1.',
    sample: 'rotatedSearch([5, 6, 7, 1, 2, 3, 4], 6)',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => (i + n / 2) % n);
  return () => rotatedSearch(a, -1);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => Math.log2(n) + 1,
    scenario:
      'Rotate n distinct ascending keys by half their length and search for the absent value −1.',
    steps: [
      'Assume distinct values originally sorted in ascending order, then rotated.',
      'Check the midpoint for a match. At least one half from an endpoint to the midpoint is sorted.',
      'Compare the target to the endpoints of that sorted half to decide whether to keep it.',
      'Discard the other half and the midpoint, then continue.',
    ],
    example:
      'In [5, 6, 7, 1, 2, 3, 4], the right half [1, 2, 3, 4] excludes 6. Search the left half to find index 1.',
    code: `function rotatedSearch(a: number[], target: number): number {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === target) return mid;
    if (a[lo] <= a[mid]) {
      if (a[lo] <= target && target < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (a[mid] < target && target <= a[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    tips: [
      'Duplicates can hide the sorted half. If the endpoints and midpoint all agree, dropping one endpoint can degrade the search to O(n).',
      'Try [2, 1] with target 1. The midpoint equals the left endpoint, so the one-element left half must count as sorted.',
      'For many queries on one array, find the minimum once and split the array just before it. Use ordinary binary search on the sorted range that could contain each target.',
    ],
  },
  'peak-finding': {
    intuition:
      'Choose this method when any local maximum is useful and neighbors always differ. The retained interval has an uphill entrance and a downhill exit if you treat missing neighbors as negative infinity. A rising midpoint edge supplies a new entrance on the right, while a falling edge supplies a new exit on the left.',
    analysis:
      'Comparing two neighbors eliminates about half of n positions in each round, giving O(log n) time. Two boundaries and one midpoint need O(1) additional space. The empty case exits immediately.',
    challenge:
      'Test [1, 2, 3, 4], then reverse it. The peak moves from index 3 to index 0 because the missing neighbor at either end counts as negative infinity.',
    sample: 'findPeak([2, 5, 7, 4])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  return () => findPeak(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => Math.log2(n),
    scenario:
      'Use n strictly increasing values. Every observed slope points toward the peak at the final index.',
    steps: [
      'Assume adjacent values differ and treat missing neighbors as negative infinity.',
      'Compare the midpoint with its right neighbor. A rising edge guarantees a peak on the right.',
      'On a falling edge retain the midpoint and the left side.',
      'When one position remains, return its index.',
    ],
    example:
      'For [2, 5, 7, 4], the edge from 5 to 7 rises. The edge from 7 to 4 falls, leaving the peak at index 2.',
    code: `function findPeak(a: number[]): number {
  if (a.length === 0) return -1;
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] < a[mid + 1]) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    tips: [
      'A peak can be smaller than the global maximum. Explain why following an uphill slope must eventually reach some peak.',
      'The loop requires lo < hi, so rounding the midpoint down guarantees mid + 1 stays in bounds.',
      'Ask how a plateau should count. In [1, 3, 3, 2], neither 3 strictly exceeds both neighbors, so a strict peak may be absent.',
    ],
  },
  'binary-search-on-answer': {
    intuition:
      'Choose this pattern when you can test whether a candidate works and increasing a feasible value always keeps it feasible. A passing midpoint can be the answer, so keep it as the upper bound. A failing midpoint rules out every smaller value as well.',
    analysis:
      'For r possible integers, halving the range makes O(log r) calls to the test. The square comparison takes O(1) time and space, giving O(log r) total time and O(1) auxiliary space here. More expensive tests add their own time per call and working memory.',
    challenge:
      'Try firstFeasible(1, 8, x => x * x >= 64), then raise 64 to 65. The first call returns 8 and the second returns null. Why would skipping the initial check make both return 8?',
    sample: 'firstFeasible(1, 8, x => x * x >= 20)',
    benchmark: `(n: number) => {
  const feasible = (x: number) => x * x >= n;
  return () => firstFeasible(1, n, feasible);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => Math.log2(n) + 1,
    scenario:
      'Search the n integers from 1 to n for the smallest one whose square reaches n. The test costs constant time.',
    steps: [
      'Use safe integer bounds and a monotone test. Once a candidate passes, every larger candidate must pass too.',
      'Return null for an empty range or a failing upper bound. Otherwise the r candidates include at least one solution.',
      'Keep a feasible midpoint as the new upper bound. For an infeasible one, move the lower bound past it.',
      'Once the bounds meet, the smallest feasible answer is known.',
    ],
    example:
      'Find the smallest integer with square at least 20 on [1, 8]. First check that 8² = 64 qualifies. Test 4, 6, then 5. Their squares 16, 36 and 25 make 5 the first feasible answer.',
    code: `function firstFeasible(
  lo: number, hi: number, feasible: (x: number) => boolean
): number | null {
  if (lo > hi || !feasible(hi)) return null;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (feasible(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    tips: [
      'The bound assumes a constant-time test. If testing feasibility scans n items, the total time is O(n log r).',
      'Check monotonicity on the full candidate range. The square test works on positive integers, but a range from −8 to 8 can pass, fail and pass again.',
      'Verify a returned answer x by testing x and its predecessor. If x exceeds the original lower bound, x − 1 must fail.',
    ],
  },
  quickselect: {
    intuition:
      'Use Quickselect when you need one rank, such as a median, and can rearrange the array. Three-way partitioning places every copy of the pivot in the exact region it would occupy after sorting. The target index either lands in that region or identifies the only side that needs more work.',
    analysis:
      'For n values, random pivots give O(n) expected time as successive partitions usually shrink. Repeatedly eliminating only one element costs O(n²) in the worst case. This iterative implementation swaps in place and keeps O(1) extra state.',
    challenge:
      'Try ranks 2, 3 and 4 on fresh copies of [7, 2, 2, 2, 5]. Expect 2, 2 and 5. Explain why all copies of a pivot can be resolved in the same partition.',
    sample: 'quickselect([6, 1, 4, 3], 2)',
    benchmark: `(n: number) => {
  const a = Array<number>(n).fill(7);
  return () => quickselect(a, n / 2);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Select the lower median of n equal keys. Every pivot resolves the array in one linear pass, avoiding the quadratic worst case.',
    steps: [
      'Convert the one-based rank k to target index k − 1.',
      'Choose a random pivot and partition the array into smaller, equal and larger regions.',
      'If the target lies in the equal region, return the pivot.',
      'Repeat on the only region that can contain the desired index.',
    ],
    example:
      'For [6, 1, 4, 3] and k = 2, choosing 4 as the pivot gives [3, 1, 4, 6]. The smaller group [3, 1] still needs partitioning. Its larger value, 3, is second overall.',
    code: `function quickselect(a: number[], k: number): number {
  if (!Number.isInteger(k) || k < 1 || k > a.length) {
    throw new RangeError('Invalid rank');
  }
  let lo = 0, hi = a.length - 1;
  while (true) {
    const pivot = a[lo + Math.floor(Math.random() * (hi - lo + 1))];
    let left = lo, i = lo, right = hi;
    while (i <= right) {
      if (a[i] < pivot) {
        [a[i], a[left]] = [a[left], a[i]];
        i++;
        left++;
      } else if (a[i] > pivot) {
        [a[i], a[right]] = [a[right], a[i]];
        right--;
      } else i++;
    }
    if (k - 1 < left) hi = left - 1;
    else if (k - 1 > right) lo = right + 1;
    else return pivot;
  }
}`,
    tips: [
      'Random pivots give expected O(n) time. This implementation changes the original array and handles repeated values together.',
      'After swapping a large value with the right boundary, inspect the incoming value before advancing i. It may belong in the smaller region.',
      'To find the kth largest of n values with this one-based interface, ask for rank n − k + 1. The largest uses rank n.',
    ],
  },
} satisfies Record<(typeof searching)[number]['id'], LessonDetails>;
