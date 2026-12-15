import type { LessonDetails } from '../lesson';
import type { sorting } from './sorting';

export const details = {
  'bubble-sort': {
    intuition:
      'Use this on small inputs to study how local comparisons can establish global order. After comparing positions i and i + 1, position i + 1 holds the largest value seen so far in that pass. A pass with no swaps proves every adjacent pair is ordered.',
    analysis:
      'For n items, reverse order needs (n − 1) + … + 1 comparisons, giving O(n²) time. Sorted input takes one O(n) pass. Indices, a swap flag and one pair of values use O(1) extra space.',
    challenge:
      'Trace [1, 3, 2, 4]. Count three comparisons in the first pass and two in the second, then check why the third pass is skipped.',
    sample: 'bubbleSort([4, 7, 2, 9, 5, 3, 8, 1, 6])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => n - i);
  return () => bubbleSort(a);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    model: (n) => n * n,
    scenario:
      'Sort n descending integers. Every comparison triggers a swap, so the early exit never saves a pass.',
    steps: [
      'Scan left to right, comparing each pair of neighbors.',
      'Swap a pair when the left value is larger. The larger value can now move farther right.',
      'Shorten the next pass by one because the last value is in place.',
      'Stop as soon as a full pass makes no swaps.',
    ],
    example:
      'One pass turns [4, 7, 2, 9, 5, 3, 8, 1, 6] into [4, 2, 7, 5, 3, 8, 1, 6, 9]. Leave 9 in place and repeat on the shorter prefix to get [1, 2, 3, 4, 5, 6, 7, 8, 9].',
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
    tips: [
      'The early exit gives O(n) time on sorted input. Swapping only strictly inverted pairs preserves the order of equal values.',
      'Trace [2, 3, 4, 1]. Each left-to-right pass moves 1 only one step left, so even this nearly ordered array needs all three passes.',
      'To skip a longer sorted suffix, record the left index of the last swap. Use that index as the next pass’s end.',
    ],
  },
  'selection-sort': {
    intuition:
      'Consider selection sort for small arrays when writes are expensive. Each scan finds the smallest value outside the finished prefix. Placing that minimum next ensures every element of the growing prefix is in its final position.',
    analysis:
      'The n input items require n(n − 1) / 2 comparisons even in sorted order, giving O(n²) time. At most n − 1 swaps use only a fixed number of indices and temporary values, or O(1) extra space.',
    challenge:
      'Compare [1, 2, 3, 4] with [4, 3, 2, 1]. Both require six comparisons, but the sorted input takes zero swaps and the reversed input takes two.',
    sample: 'selectionSort([7, 3, 5, 2])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  return () => selectionSort(a);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    model: (n) => n * n,
    scenario:
      'Sort n ascending integers. The array needs no writes, yet each step still scans the remaining suffix.',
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
    tips: [
      'This method makes at most n − 1 swaps. A long swap can change the relative order of equal elements.',
      'For a stable variant, save the first minimum and shift the intervening values right by one. This can increase writes to O(n²).',
      'If you need just the three smallest values in order, stop after placing the first three minima. The rest of the array can stay unordered.',
    ],
  },
  'insertion-sort': {
    intuition:
      'Use insertion sort when values arrive one by one or an array is nearly sorted. Before each insertion, the prefix is ordered. Shifting only values larger than the key opens a gap where the key fits and preserves the order of ties.',
    analysis:
      'For n items and I inverted pairs, the scan and shifts take O(n + I) time. Reverse order has n(n − 1) / 2 inversions, giving O(n²) time. The saved key and indices occupy O(1) auxiliary space.',
    challenge:
      'Change the first value in [1, 2, 3, 4] to 5 and trace each insertion. You should count three shifts, each moving 5 one position right.',
    sample: 'insertionSort([2, 5, 8, 4])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => n - i);
  return () => insertionSort(a);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    model: (n) => n * n,
    scenario: 'Sort n descending integers. Each insertion shifts the entire sorted prefix.',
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
    tips: [
      'Count inversions to explain why this works well on nearly sorted input. Each shift removes one inversion.',
      'To see why the key needs its own variable, trace [3, 1]. The first shift overwrites the slot that held 1.',
      'Binary search can locate the insertion point in O(log n) comparisons. Use the upper bound to preserve ties and budget up to O(n) shifts per insertion.',
    ],
  },
  'merge-sort': {
    intuition:
      'Choose merge sort for stable ordering with predictable performance. Once each half is sorted, the next smallest unconsumed item must be at the front of one half. Repeatedly taking that item preserves a sorted result at every step.',
    analysis:
      'Splitting n values in half gives O(log n) levels, each doing O(n) copying and merging in total. Time is O(n log n). The live slices and merge buffers consume O(n) space, which dominates the O(log n) call stack.',
    challenge:
      'Trace [3, 1, 3, 2] with the two 3s labeled by their original indices. Check that the left 3 wins the tie. Changing <= to < reverses their order.',
    sample: 'mergeSort([4, 1, 3, 2])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => (37 * i) % n);
  return () => mergeSort(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n * Math.log2(n),
    scenario:
      'Sort n distinct integers in a fixed permutation. Doubling n adds one level of merges.',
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
    tips: [
      'Take the left item on a tie to keep the sort stable. Each recursion level processes n values in total.',
      'Keep an index into each half. Repeatedly removing the first element with shift() can turn a linear merge into quadratic work.',
      'To count inversions, add left.length − i each time a smaller right value wins. It forms an inversion with every unmerged value on the left.',
    ],
  },
  'quick-sort': {
    intuition:
      'Use partitioning to sort an array in place when typical splits are balanced. Before each scan step, the region before p contains only values smaller than the pivot, and the rest of the scanned region contains values at least as large. Swapping the pivot into p separates two independent sorting problems.',
    analysis:
      'With n items, each partition costs linear time in its range. Balanced splits take O(n log n) time and O(log n) stack space. A last-element pivot on ordered data leaves ranges of size n − 1, n − 2 and so on, giving O(n²) time and O(n) stack space.',
    challenge:
      'Trace [5, 5, 5, 5]. The strict comparison puts the pivot at the start each time. Count six comparisons, then consider how a separate equal region would help.',
    sample: 'quickSort([4, 1, 3, 2])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  return () => quickSort(a);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    model: (n) => n * n,
    scenario:
      'Sort n ascending integers. The last pivot is always the maximum, so only one value leaves the active range per partition.',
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
    tips: [
      'Average time on random distinct input is O(n log n). This pivot rule makes sorted input quadratic and can use n stack frames.',
      'Exclude p from both recursive calls. In [1, 2], the pivot lands at hi, so recursing through p would repeat the same interval forever.',
      'To limit stack depth to O(log n), recurse on the smaller side and process the larger side in a loop. The smaller side has at most half the items.',
    ],
  },
  'heap-sort': {
    intuition:
      'Choose heap sort for a bounded worst-case time with little working memory. In a max heap, the root is at least as large as every descendant. After moving that root into the final suffix, only the replacement root may violate heap order, so one downward path repairs it.',
    analysis:
      'For n items, building the heap from the last parent takes O(n) time because most nodes have little height. Up to n − 1 removals each cost O(log n), giving O(n log n) overall. Iterative sifting uses O(1) extra space.',
    challenge:
      'Try [9, 6, 8, 1]. Move 9 to the end and compare both children of 1. Choosing 8 restores the heap as [8, 6, 1] in one swap.',
    sample: 'heapSort([3, 1, 4, 2])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => n - i);
  return () => heapSort(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n * Math.log2(n),
    scenario:
      'Sort n descending integers. The initial heap is valid, leaving repeated extraction and repair as the main work.',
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
    tips: [
      'Bottom-up heap construction takes O(n) time because most nodes are near the leaves. Repeated extraction dominates the cost.',
      'Treat size as an exclusive boundary. After placing the maximum at index end, passing end + 1 to sift would pull it back into the heap.',
      'Test an even heap size. With six elements, the parent at index 2 has a left child at 5 and no right child.',
    ],
  },
  'counting-sort': {
    intuition:
      'Use counting sort for integer keys in a compact range. Subtracting the minimum assigns every distinct value a unique counter in ascending order. Writing a value exactly as many times as it was counted preserves all duplicates.',
    analysis:
      'Let n be the number of items and k the maximum minus the minimum plus one. Finding bounds, counting and writing values cost O(n), while allocating and scanning counters cost O(k). Total time is O(n + k) and the counter array needs O(k) auxiliary space.',
    challenge:
      'Sort [−2, 1, −2, 0]. The counters should be [2, 0, 1, 1]. Replace 1 with 100 and check why four inputs now need 103 counters.',
    sample: 'countingSort([2, -1, 2, 0])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => n - i);
  return () => countingSort(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n + n,
    scenario: 'Sort n integers from n down to 1. The inclusive range k grows exactly with n.',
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
    tips: [
      'Check the range before allocating memory. Two far-apart integers alone can require billions of counters.',
      'Validate integer keys before counting. A fractional offset such as 0.5 addresses an object property that the array scan will skip.',
      'To sort records stably, convert counts to cumulative end positions. Walk backward through the records, decrement each key’s position and place its record there in a new array.',
    ],
  },
  'radix-sort': {
    intuition:
      'Choose radix sort for nonnegative integer keys with a small number of digits. After the first pass the ones digits are ordered. Each stable pass orders the next digit and keeps the lower digits in order within every tie.',
    analysis:
      'For n keys and d decimal digits in the largest key, each pass distributes n values among ten buckets and flattens them in O(n) time. Including the initial scan gives O(n × d) time for d ≥ 1. The buckets and flattened array hold O(n) values at peak.',
    challenge:
      'Try [102, 12, 2]. The ones digits tie, and missing digits behave as zeros. Verify the tens pass yields [102, 2, 12] before the hundreds pass finishes [2, 12, 102].',
    sample: 'radixSort([21, 12, 11])',
    benchmark: `(n: number) => {
  const a = Array.from({ length: n }, (_, i) => 999 - i);
  return () => radixSort(a);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => 3 * n,
    scenario:
      'Sort n descending three-digit integers starting at 999. The digit count stays at three, so the time model is linear.',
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
    tips: [
      'Stability matters because later passes must preserve the order of lower digits on ties. Use nonnegative safe integers for this version.',
      'Give every digit its own array. Using fill([]) would send all ten digits to the same bucket.',
      'A larger base trades more buckets for fewer passes. The value 255 needs three decimal passes or two passes in base 16.',
    ],
  },
} satisfies Record<(typeof sorting)[number]['id'], LessonDetails>;
