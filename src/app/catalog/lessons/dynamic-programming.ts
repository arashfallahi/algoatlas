import type { Lesson } from '../lesson';

export const dynamicProgramming = [
  {
    id: 'fibonacci',
    title: 'Fibonacci Numbers',
    difficulty: 'Easy',
    summary: 'Compute the nth Fibonacci number by keeping only two consecutive values.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    summary: 'Count the ways to climb n stairs using one or two steps at a time.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'house-robber',
    title: 'House Robber',
    difficulty: 'Medium',
    summary: 'Maximize a sum of values while skipping adjacent positions.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    difficulty: 'Medium',
    summary: 'Find the fewest coins needed to reach an exact amount with unlimited reuse.',
    time: 'O(A × k + A)',
    space: 'O(A)',
  },
  {
    id: 'knapsack',
    title: '0/1 Knapsack',
    difficulty: 'Medium',
    summary: 'Choose the most valuable set of items that fits a weight limit.',
    time: 'O(n × W)',
    space: 'O(W)',
  },
  {
    id: 'longest-increasing-subsequence',
    title: 'Longest Increasing Subsequence',
    difficulty: 'Medium',
    summary: 'Track the smallest possible ending value for each increasing subsequence length.',
    time: 'O(n log n)',
    space: 'O(n)',
  },
  {
    id: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    difficulty: 'Medium',
    summary: 'Find the longest sequence shared by two strings while allowing skipped characters.',
    time: 'O(m × n)',
    space: 'O(n)',
  },
  {
    id: 'edit-distance',
    title: 'Edit Distance',
    difficulty: 'Hard',
    summary:
      'Count the fewest insertions, deletions and replacements that transform one string into another.',
    time: 'O(m × n)',
    space: 'O(n)',
  },
] as const satisfies readonly Lesson[];
