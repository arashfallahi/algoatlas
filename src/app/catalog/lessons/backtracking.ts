import type { Lesson } from '../lesson';

export const backtracking = [
  {
    id: 'subsets',
    title: 'Subsets',
    difficulty: 'Medium',
    summary: 'Enumerate all subsets of a collection of distinct values, including the empty set.',
    time: 'O(n × 2ⁿ)',
    space: 'O(n)',
  },
  {
    id: 'permutations',
    title: 'Permutations',
    difficulty: 'Medium',
    summary: 'Generate every ordering of distinct values by fixing one position at a time.',
    time: 'O(n × n!)',
    space: 'O(n)',
  },
  {
    id: 'combination-sum',
    title: 'Combination Sum',
    difficulty: 'Medium',
    summary: 'List unique combinations of reusable positive integers that reach a target sum.',
    time: 'O((k + 1)ᴰ × (k + D))',
    space: 'O(D + 1)',
  },
  {
    id: 'n-queens',
    title: 'N-Queens',
    difficulty: 'Hard',
    summary:
      'Place one queen per row without sharing a column or diagonal and count the solutions.',
    time: 'O(n × n!)',
    space: 'O(n)',
  },
  {
    id: 'word-search',
    title: 'Word Search',
    difficulty: 'Medium',
    summary: 'Trace a word through neighboring grid cells without using any cell twice.',
    time: 'O(R × C × 3ᴸ)',
    space: 'O(R × C)',
  },
  {
    id: 'sudoku',
    title: 'Sudoku Solver',
    difficulty: 'Hard',
    summary: 'Complete a valid 9 × 9 puzzle by testing candidates and undoing failed choices.',
    time: 'O(9ᴱ)',
    space: 'O(E + 1)',
  },
] as const satisfies readonly Lesson[];
