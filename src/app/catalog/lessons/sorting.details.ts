import type { LessonDetails } from '../lesson';
import type { sorting } from './sorting';

export const details = {
  'bubble-sort': {
    steps: [
      'Scan left to right, comparing each pair of neighbors.',
      'Swap a pair when the left value is larger. The larger value can now move farther right.',
      'Shorten the next pass by one because the last value is in place.',
      'Stop as soon as a full pass makes no swaps.',
    ],
    example: '[4, 2, 3, 1] becomes [2, 3, 1, 4] after one pass. Two more passes give [1, 2, 3, 4].',
    code: `function bubbleSort(a: number[]): number[] {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return a;
}`,
    tip: 'The early exit gives O(n) time on sorted input. Swapping only strictly inverted pairs preserves the order of equal values.',
  },
  'selection-sort': {
    steps: [
      'Treat the prefix before index i as sorted.',
      'Scan the suffix starting at i and remember the index of its minimum.',
      'Swap that minimum into position i, then advance the boundary.',
    ],
    example: 'In [7, 3, 5, 2], swap 7 with 2. The remaining suffix [3, 5, 7] is already ordered.',
    code: `function selectionSort(a: number[]): number[] {
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[min]) min = j;
    }
    if (i !== min) [a[i], a[min]] = [a[min], a[i]];
  }
  return a;
}`,
    tip: 'This method makes at most n − 1 swaps. A long swap can change the relative order of equal elements.',
  },
  'insertion-sort': {
    steps: [
      'Start with the first value as a sorted prefix.',
      'Save the next value as a key and shift larger prefix values one position right.',
      'Place the key in the gap and repeat until the prefix covers the array.',
    ],
    example:
      'With prefix [2, 5, 8] and key 4, shift 8 and 5 right, then fill the gap to get [2, 4, 5, 8].',
    code: `function insertionSort(a: number[]): number[] {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i;
    while (j > 0 && a[j - 1] > key) {
      a[j] = a[j - 1];
      j--;
    }
    a[j] = key;
  }
  return a;
}`,
    tip: 'Count inversions to explain why this works well on nearly sorted input. Each shift removes one inversion.',
  },
  'merge-sort': {
    steps: [
      'Return arrays with fewer than two elements immediately.',
      'Split at the midpoint and recursively sort each half.',
      'Compare the heads of both halves, taking the smaller value each time.',
      'Append the unconsumed values when one half runs out.',
    ],
    example:
      '[4, 1, 3, 2] splits into [4, 1] and [3, 2]. Merge the sorted halves [1, 4] and [2, 3] to get [1, 2, 3, 4].',
    code: `function mergeSort(a: number[]): number[] {
  if (a.length < 2) return a;
  const mid = Math.floor(a.length / 2);
  const left = mergeSort(a.slice(0, mid));
  const right = mergeSort(a.slice(mid));
  const result: number[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    result.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}`,
    tip: 'Take the left item on a tie to keep the sort stable. Each recursion level processes n values in total.',
  },
  'quick-sort': {
    steps: [
      'Choose the last element of the current interval as the pivot.',
      'Maintain a boundary for values smaller than the pivot. Swap each smaller value across it as you scan.',
      'Put the pivot at the boundary. Its index is now final.',
      'Sort the ranges on either side, stopping at intervals of length zero or one.',
    ],
    example:
      'In [4, 1, 3, 2], pivot 2 gives [1, 2, 3, 4] after partitioning. Recurse on [1] and [3, 4].',
    code: `function quickSort(a: number[], lo = 0, hi = a.length - 1): number[] {
  if (lo >= hi) return a;
  let p = lo;
  for (let j = lo; j < hi; j++) {
    if (a[j] < a[hi]) {
      [a[j], a[p]] = [a[p], a[j]];
      p++;
    }
  }
  [a[p], a[hi]] = [a[hi], a[p]];
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
  return a;
}`,
    tip: 'Average time on random distinct input is O(n log n). This pivot rule makes sorted input quadratic and can use n stack frames.',
  },
  'heap-sort': {
    steps: [
      'Interpret the array as a tree where index i has children at 2i + 1 and 2i + 2.',
      'Starting at the last parent, sift each value down until every parent dominates its children.',
      'Swap the maximum at the root with the last heap value and shrink the heap.',
      'Sift the new root down and repeat until one value remains.',
    ],
    example:
      'Heapify [3, 1, 4, 2] into [4, 2, 3, 1]. Move 4 to the end and restore the heap to get [3, 2, 1, 4].',
    code: `function heapSort(a: number[]): number[] {
  function sift(i: number, size: number) {
    while (2 * i + 1 < size) {
      let child = 2 * i + 1;
      if (child + 1 < size && a[child + 1] > a[child]) child++;
      if (a[i] >= a[child]) break;
      [a[i], a[child]] = [a[child], a[i]];
      i = child;
    }
  }
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) {
    sift(i, a.length);
  }
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    sift(0, end);
  }
  return a;
}`,
    tip: 'Bottom-up heap construction takes O(n) time because most nodes are near the leaves. Repeated extraction dominates the cost.',
  },
  'counting-sort': {
    steps: [
      'Find the smallest and largest integers. Their inclusive range has width k.',
      'Allocate k counters and subtract the minimum from each value to index its counter.',
      'Walk the counters in order, writing each integer back as many times as it occurs.',
    ],
    example:
      'For [2, −1, 2, 0], the counts for −1 through 2 are [1, 1, 0, 2]. Write back [−1, 0, 2, 2].',
    code: `function countingSort(a: number[]): number[] {
  if (!a.length) return a;
  let min = a[0], max = a[0];
  for (const x of a) {
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  const counts = Array<number>(max - min + 1).fill(0);
  for (const x of a) counts[x - min]++;
  let i = 0;
  counts.forEach((count, offset) => {
    for (let j = 0; j < count; j++) a[i++] = min + offset;
  });
  return a;
}`,
    tip: 'Check the range before allocating memory. Two far-apart integers alone can require billions of counters.',
  },
  'radix-sort': {
    steps: [
      'Find the largest value to determine how many decimal digits d to process.',
      'Group numbers into ten buckets by the current digit, preserving their incoming order.',
      'Join the buckets from 0 to 9, then move one digit to the left.',
      'Stop when all digits of the largest number have been processed.',
    ],
    example:
      'For [21, 12, 11], the ones pass yields [21, 11, 12]. The tens pass yields [11, 12, 21].',
    code: `function radixSort(a: number[]): number[] {
  const max = a.reduce((m, n) => Math.max(m, n), 0);
  for (let place = 1; place <= max; place *= 10) {
    const buckets = Array.from({ length: 10 }, (): number[] => []);
    for (const n of a) {
      const digit = Math.floor(n / place) % 10;
      buckets[digit].push(n);
    }
    a = buckets.flat();
  }
  return a;
}`,
    tip: 'Stability matters because later passes must preserve the order of lower digits on ties. Use nonnegative safe integers for this version.',
  },
} satisfies Record<(typeof sorting)[number]['id'], LessonDetails>;
