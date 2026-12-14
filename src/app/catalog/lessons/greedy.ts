import type { Lesson } from '../lesson';

export const greedy = [
  {
    id: 'interval-scheduling',
    title: 'Interval Scheduling',
    difficulty: 'Medium',
    summary: 'Fit as many nonoverlapping meetings as possible into one room.',
    time: 'O(n log n)',
    space: 'O(n)',
  },
  {
    id: 'huffman-coding',
    title: 'Huffman Coding',
    difficulty: 'Hard',
    summary: 'Minimize the bit cost of a prefix code by repeatedly pairing rare symbols.',
    time: 'O(n log n)',
    space: 'O(n)',
  },
  {
    id: 'jump-game',
    title: 'Jump Game',
    difficulty: 'Medium',
    summary: 'Decide whether you can reach the last index given a maximum jump at each position.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'gas-station',
    title: 'Gas Station',
    difficulty: 'Medium',
    summary: 'Find a starting station for a full circular trip without running out of fuel.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'fractional-knapsack',
    title: 'Fractional Knapsack',
    difficulty: 'Medium',
    summary: 'Fill a limited capacity with divisible items to maximize the total value.',
    time: 'O(n log n)',
    space: 'O(n)',
  },
  {
    id: 'assign-cookies',
    title: 'Assign Cookies',
    difficulty: 'Easy',
    summary: 'Match resources to requests so the largest possible number of requests is satisfied.',
    time: 'O(n log n + m log m)',
    space: 'O(n + m)',
  },
] as const satisfies readonly Lesson[];
