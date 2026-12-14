import type { LessonDetails } from '../lesson';
import type { searching } from './searching';

export const details = {
  'linear-search': {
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
    tip: 'For one query on unordered data, a scan can be cheaper than sorting first.',
  },
  'binary-search': {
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
    tip: 'This search can return any matching index. For a first occurrence, find the lower bound and check its value.',
  },
  'lower-bound': {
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
    tip: 'The returned position is a valid insertion point before any duplicates, even if the target is missing.',
  },
  'upper-bound': {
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
    tip: 'Subtract the lower bound from the upper bound to count occurrences in logarithmic time.',
  },
  'rotated-search': {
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
    tip: 'Duplicates can hide the sorted half. If the endpoints and midpoint all agree, dropping one endpoint can degrade the search to O(n).',
  },
  'peak-finding': {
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
    tip: 'A peak can be smaller than the global maximum. Explain why following an uphill slope must eventually reach some peak.',
  },
  'binary-search-on-answer': {
    steps: [
      'Define a test that changes from false to true only once as a candidate increases.',
      'Choose integer bounds with a feasible upper bound. Let r be the number of candidate values.',
      'Keep a feasible midpoint as the new upper bound. For an infeasible one, move the lower bound past it.',
      'Once the bounds meet, the smallest feasible answer is known.',
    ],
    example:
      'Find the smallest integer with square at least 20 on [1, 8]. Test 4, 6, then 5. Their squares 16, 36 and 25 make 5 the first feasible answer.',
    code: `function firstFeasible(
  lo: number, hi: number, feasible: (x: number) => boolean
): number {
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (feasible(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

firstFeasible(1, 8, x => x * x >= 20);`,
    tip: 'The bound assumes a constant-time test. If testing feasibility scans n items, the total time is O(n log r).',
  },
  quickselect: {
    steps: [
      'Convert the one-based rank k to target index k − 1.',
      'Choose a random pivot and partition the array into smaller, equal and larger regions.',
      'If the target lies in the equal region, return the pivot.',
      'Repeat on the only region that can contain the desired index.',
    ],
    example:
      'For [6, 1, 4, 3] and k = 2, pivot 4 separates [1, 3] from 6. The second smallest value lies in the smaller group and is 3.',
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
    tip: 'Random pivots give expected O(n) time. This implementation changes the original array and handles repeated values together.',
  },
} satisfies Record<(typeof searching)[number]['id'], LessonDetails>;
