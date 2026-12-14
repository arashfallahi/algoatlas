import type { Lesson } from '../lesson';

export const linkedLists = [
  {
    id: 'reverse-list',
    title: 'Reverse a Linked List',
    difficulty: 'Easy',
    summary:
      'Reverse every link in a singly linked list using a running pointer to the previous node.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'middle-node',
    title: 'Middle of a Linked List',
    difficulty: 'Easy',
    summary: 'Move one pointer twice as fast as another to find the midpoint in one pass.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'cycle-detection',
    title: 'Floyd’s Cycle Detection',
    difficulty: 'Easy',
    summary:
      'Detect a loop by checking whether two pointers moving at different speeds meet again.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'cycle-entry',
    title: 'Find the Cycle Entry',
    difficulty: 'Medium',
    summary: 'Use the meeting point from Floyd’s algorithm to locate the first node in a loop.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'merge-sorted-lists',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    summary:
      'Stitch together two ascending linked lists by repeatedly taking the smaller front node.',
    time: 'O(n + m)',
    space: 'O(1)',
  },
  {
    id: 'remove-nth-from-end',
    title: 'Remove the Nth Node from the End',
    difficulty: 'Medium',
    summary: 'Keep a fixed gap between two pointers to remove a node counted from the tail.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'list-intersection',
    title: 'Linked List Intersection',
    difficulty: 'Easy',
    summary:
      'Switch heads at the ends of two lists to find the first node they share by reference.',
    time: 'O(n + m)',
    space: 'O(1)',
  },
  {
    id: 'reorder-list',
    title: 'Reorder a Linked List',
    difficulty: 'Medium',
    summary: 'Interleave nodes from the front and back of a singly linked list in place.',
    time: 'O(n)',
    space: 'O(1)',
  },
  {
    id: 'lru-cache',
    title: 'LRU Cache',
    difficulty: 'Medium',
    summary: 'Evict the least recently used entry with a hash map and a doubly linked list.',
    time: 'O(1) average',
    space: 'O(k)',
  },
] as const satisfies readonly Lesson[];
