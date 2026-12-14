import type { Lesson } from '../lesson';

export const sorting = [
  {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    difficulty: 'Easy',
    summary:
      'Swap neighboring values until the largest remaining value reaches the end of each pass.',
    time: 'O(n²)',
    space: 'O(1)',
  },
  {
    id: 'selection-sort',
    title: 'Selection Sort',
    difficulty: 'Easy',
    summary: 'Find the smallest remaining value and swap it into the next open position.',
    time: 'O(n²)',
    space: 'O(1)',
  },
  {
    id: 'insertion-sort',
    title: 'Insertion Sort',
    difficulty: 'Easy',
    summary: 'Grow a sorted prefix by sliding each new value into its correct position.',
    time: 'O(n²)',
    space: 'O(1)',
  },
  {
    id: 'merge-sort',
    title: 'Merge Sort',
    difficulty: 'Medium',
    summary: 'Split the array in half, sort each side, then merge the two sorted sequences.',
    time: 'O(n log n)',
    space: 'O(n)',
  },
  {
    id: 'quick-sort',
    title: 'Quick Sort',
    difficulty: 'Medium',
    summary: 'Partition values around a pivot, then sort the two sides independently.',
    time: 'O(n²)',
    space: 'O(n)',
  },
  {
    id: 'heap-sort',
    title: 'Heap Sort',
    difficulty: 'Medium',
    summary: 'Build a max heap, then move its largest value to the end of the array repeatedly.',
    time: 'O(n log n)',
    space: 'O(1)',
  },
  {
    id: 'counting-sort',
    title: 'Counting Sort',
    difficulty: 'Medium',
    summary: 'Count occurrences of each integer and rebuild the array in numerical order.',
    time: 'O(n + k)',
    space: 'O(k)',
  },
  {
    id: 'radix-sort',
    title: 'Radix Sort',
    difficulty: 'Medium',
    summary:
      'Sort nonnegative integers one digit at a time, starting with the least significant digit.',
    time: 'O(d × n)',
    space: 'O(n)',
  },
] as const satisfies readonly Lesson[];
