import type { LessonDetails } from '../lesson';
import type { dynamicProgramming } from './dynamic-programming';

export const details = {
  fibonacci: {
    steps: [
      'Start with F(0) = 0 and F(1) = 1.',
      'Use F(i + 2) = F(i) + F(i + 1) to generate the next value.',
      'Shift both values forward together. After n shifts, the first value is F(n).',
    ],
    example: 'For n = 4, the pairs are (0, 1), (1, 1), (1, 2), (2, 3) and (3, 5). Return 3.',
    code: `function fibonacci(n: number): number {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
    tip: 'This assumes a nonnegative integer and fixed-width arithmetic. F(79) exceeds the safe integer range of JavaScript numbers. Use BigInt for larger exact results.',
  },
  'climbing-stairs': {
    steps: [
      'There is one way to stay at step zero and one way to reach step one.',
      'To reach step i, the final move must come from step i − 1 or i − 2.',
      'Add the two counts and carry just the latest pair forward.',
    ],
    example:
      'For 3 stairs, the sequences are [1, 1, 1], [1, 2] and [2, 1]. The count is 2 + 1 = 3.',
    code: `function climb(n: number): number {
  let previous = 1;
  let current = 1;
  for (let i = 2; i <= n; i++) {
    [previous, current] = [current, previous + current];
  }
  return current;
}`,
    tip: 'Counting the empty sequence once makes the recurrence work at step two. With more allowed step sizes, sum the counts from all valid predecessors.',
  },
  'house-robber': {
    steps: [
      'Keep the best total for the processed prefix and for the prefix one item shorter.',
      'Skip the current item to retain the best total, or take it and add the older total.',
      'Keep the larger option and move both prefix totals forward.',
    ],
    example:
      'For [2, 7, 9, 3, 1], the best prefix totals are 2, 7, 11, 11 and 12. Taking 2, 9 and 1 earns 12.',
    code: `function rob(values: number[]): number {
  let older = 0;
  let best = 0;
  for (const value of values) {
    [older, best] = [best, Math.max(best, older + value)];
  }
  return best;
}`,
    tip: 'For houses arranged in a ring, solve twice. Exclude the first house in one run and the last in the other. Handle a single house separately.',
  },
  'coin-change': {
    steps: [
      'Create a table for amounts zero through A. Initialize zero to 0 and all other entries to infinity.',
      'For each amount, try every coin small enough to be the last one used.',
      'Add one to the best count for the remaining amount and take the minimum.',
      'Return −1 if the target stays unreachable.',
    ],
    example:
      'For coins [1, 3, 4] and amount 6, choosing 4 first needs three coins. The table finds 3 + 3 in two coins.',
    code: `function coinChange(coins: number[], amount: number): number {
  const best = Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}`,
    tip: 'Use k positive integer denominations and a nonnegative integer amount A. Greedy selection can miss an optimal solution.',
  },
  knapsack: {
    steps: [
      'Let best[w] be the maximum value that fits within capacity w. Start at zero for every capacity.',
      'For each item, scan capacities downward from W to the item’s weight.',
      'Compare skipping the item with adding its value to the best result at the remaining capacity.',
    ],
    example:
      'With (weight, value) pairs (2, 3), (3, 4), (4, 5) and capacity 5, take the first two for value 7. The third item alone earns 5.',
    code: `type Item = { weight: number; value: number };

function knapsack(items: Item[], capacity: number): number {
  const best = Array<number>(capacity + 1).fill(0);
  for (const { weight, value } of items) {
    for (let w = capacity; w >= weight; w--) {
      best[w] = Math.max(best[w], best[w - weight] + value);
    }
  }
  return best[capacity];
}`,
    tip: 'Use positive integer weights and capacity W. Descending order ensures a smaller capacity still holds the previous item’s result. Ascending order would allow reuse.',
  },
  'longest-increasing-subsequence': {
    steps: [
      'Store the smallest tail of any subsequence of length i + 1 at index i.',
      'For each value, binary search for the first tail greater than or equal to it.',
      'Replace that tail or append the new value if it extends the longest sequence.',
      'Return the number of tails.',
    ],
    example:
      'For [4, 1, 5, 2, 3], the tails evolve from [4] to [1], [1, 5], [1, 2] and [1, 2, 3]. The length is 3.',
    code: `function lis(values: number[]): number {
  const tails: number[] = [];
  for (const x of values) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  return tails.length;
}`,
    tip: 'The final tails may come from different subsequences. To return an actual sequence, record predecessor indices when updating each tail.',
  },
  'longest-common-subsequence': {
    steps: [
      'Define a table entry as the best length for two prefixes. Empty prefixes have length zero.',
      'If the final characters match, add one to the result for removing both.',
      'Otherwise drop one final character at a time and take the larger result.',
      'Keep just the previous row and the current row.',
    ],
    example:
      'For “abcde” and “ace”, all three letters in “ace” appear in order. Skipping b and d yields a length of 3.',
    code: `function lcs(a: string, b: string): number {
  let prev = Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const row = [0];
    for (let j = 1; j <= b.length; j++) {
      row[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1] + 1
        : Math.max(prev[j], row[j - 1]);
    }
    prev = row;
  }
  return prev[b.length];
}`,
    tip: 'For strings of lengths m and n, use the shorter string as the second argument to reduce working memory. Subsequence characters need only keep their order.',
  },
  'edit-distance': {
    steps: [
      'Initialize the cost of converting an empty string to each target prefix as its length.',
      'For each source prefix, set the first entry to its length, the cost of deleting everything.',
      'Equal characters inherit the diagonal cost. Otherwise add one to the minimum of the left, above and diagonal costs.',
      'Read the last cell after processing all source characters.',
    ],
    example:
      'To change “kitten” into “sitting”, replace k with s, replace e with i, then insert g. The distance is 3.',
    code: `function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(row[j - 1], prev[j], prev[j - 1]);
    }
    prev = row;
  }
  return prev[b.length];
}`,
    tip: 'This computes Levenshtein distance for m and n UTF-16 code units. Keeping the full table makes it easier to trace the actual edits.',
  },
} satisfies Record<(typeof dynamicProgramming)[number]['id'], LessonDetails>;
