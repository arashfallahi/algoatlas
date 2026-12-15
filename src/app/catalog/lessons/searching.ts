import type { Lesson } from '../lesson';

export const searching = [
  {
    id: 'linear-search',
    title: 'Linear Search',
    difficulty: 'Easy',
    summary: 'Scan the input once to find the first occurrence of a target.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    summary: 'Halve a sorted search interval after each comparison with its midpoint.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'lower-bound',
    title: 'Lower Bound',
    difficulty: 'Easy',
    summary:
      'Find the first index in a sorted array with a value at least the target, or return the array length.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'upper-bound',
    title: 'Upper Bound',
    difficulty: 'Easy',
    summary: 'Find the insertion position after every copy of a value in a sorted array.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'rotated-search',
    title: 'Search in a Rotated Array',
    difficulty: 'Medium',
    summary:
      'Use the sorted half of a rotated array to decide which side still contains the target.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'peak-finding',
    title: 'Peak Finding',
    difficulty: 'Medium',
    summary: 'Follow an uphill slope to find a local maximum without scanning the entire array.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'binary-search-on-answer',
    title: 'Binary Search on the Answer',
    difficulty: 'Medium',
    summary: 'Find the smallest feasible integer by testing candidate answers in a monotone range.',
    time: 'O(log r)',
    space: 'O(1)',
  },
  {
    id: 'quickselect',
    title: 'Quickselect',
    difficulty: 'Medium',
    summary: 'Partition an unsorted array to find the kth smallest value without fully sorting it.',
    time: 'O(n²)',
    space: 'O(1)',
  },
] as const satisfies readonly Lesson[];
