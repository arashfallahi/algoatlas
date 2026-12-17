import type { LessonDetails } from '../lesson';
import type { dynamicProgramming } from './dynamic-programming';

export const details = {
  fibonacci: {
    intuition:
      'Use the Fibonacci sequence to recognize recurrences where each answer depends on only two previous answers. At the start of iteration i, the pair holds F(i) and F(i + 1). Updating both from the old pair preserves that relationship and avoids recomputing either prefix.',
    analysis:
      'The loop performs n additions for index n, so time is O(n) with fixed-width numbers. Two values and an index take O(1) space. Exact arithmetic on large integers would require accounting for the growing number of bits.',
    challenge:
      'Check indices 0, 1 and 2, which should return 0, 1 and 1. Then replace the simultaneous update with two sequential assignments and find the first wrong result.',
    sample: `fibonacci(4)`,
    benchmark: `(n: number) => () => fibonacci(n)`,
    sizes: [8, 16, 24, 32, 40, 48],
    scenario:
      'The input n is the sequence index. The chosen values keep both running numbers within the safe integer range.',
    model: (n) => n,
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
    tips: [
      'This assumes a nonnegative integer and fixed-width arithmetic. F(79) exceeds the safe integer range of JavaScript numbers. Use BigInt for larger exact results.',
      'If you only need the last digit, take each sum modulo 10. At index 7 the pair (13, 21) becomes (3, 1), so the answer is 3.',
      'For many queries in arbitrary order, store the sequence up to the largest requested index once. Each later lookup takes O(1) time.',
    ],
  },
  'climbing-stairs': {
    intuition:
      'Use this recurrence to count ordered routes made from one-step and two-step moves. Every route to a given stair ends in exactly one of those moves. Removing the last move leaves a route to one of the two previous stairs, so adding their counts covers each route once.',
    analysis:
      'With n stairs, each stair above the first costs one addition, giving O(n) time. Retaining only the last two counts uses O(1) space with fixed-width arithmetic. Very large counts can exceed the exact integer range of Number.',
    challenge:
      'Change the input to 3. List the routes ending in a one-step move and those ending in a two-step move. Their counts should be 2 and 1, giving 3.',
    sample: `climb(4)`,
    benchmark: `(n: number) => () => climb(n)`,
    sizes: [8, 16, 24, 32, 40, 48],
    scenario:
      'The number of stairs n increases, with jumps fixed at one or two steps and counts small enough for exact arithmetic.',
    model: (n) => n,
    steps: [
      'There is one way to stay at step zero and one way to reach step one.',
      'To reach step i, the final move must come from step i − 1 or i − 2.',
      'Add the two counts and carry just the latest pair forward.',
    ],
    example:
      'For 4 stairs, the routes are [1, 1, 1, 1], [1, 1, 2], [1, 2, 1], [2, 1, 1] and [2, 2]. Three end in a single step and two in a double step, giving 5.',
    code: `function climb(n: number): number {
  let previous = 1;
  let current = 1;
  for (let i = 2; i <= n; i++) {
    [previous, current] = [current, previous + current];
  }
  return current;
}`,
    tips: [
      'Counting the empty sequence once makes the recurrence work at step two. With more allowed step sizes, sum the counts from all valid predecessors.',
      'Ask whether order matters. For three stairs, this recurrence counts [1, 2] and [2, 1] as separate routes.',
      'For a broken stair, set its count to zero and keep the previous counts. If stair 2 is broken, stair 3 is reached by the single remaining route [1, 2]: reach stair 1, then jump two steps. [1, 1, 1] touches the broken stair 2.',
    ],
  },
  'house-robber': {
    intuition:
      'Use this pattern to maximize rewards when taking an item rules out its neighbor. Every optimum for a prefix either skips the final item or takes it and skips the previous one. Keeping both relevant prefix optima lets the next decision compare those possibilities exactly.',
    analysis:
      'Each of n values triggers one addition and one comparison, for O(n) time. Two running totals use O(1) auxiliary space. Recovering the actual selected indices would require retaining decisions or reconstructing them separately.',
    challenge:
      'Try [5, 6, 5]. Selecting the highest single value first yields 6. The optimum should be 10 from both ends.',
    sample: `rob([2, 7, 9, 3, 1])`,
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => (i * 13) % 31 + 1);
  return () => rob(values);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'The street contains n houses with a repeating sequence of positive values. Every house gets one decision.',
    model: (n) => n,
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
    tips: [
      'For houses arranged in a ring, solve twice. Exclude the first house in one run and the last in the other. Handle a single house separately.',
      'Starting both totals at zero allows skipping every house. For [−4, −2] this returns 0. If one choice is required, the answer is −2.',
      'To recover the chosen houses, save the prefix totals and walk backward. Skip one house on a tie. When the total rises, record that house and step back two.',
    ],
  },
  'coin-change': {
    intuition:
      'Use this approach to minimize the number of reusable coins for an exact amount. Removing any last coin from an optimal solution leaves an optimal solution for the smaller amount, or a cheaper replacement would improve the original. Positive denominations ensure those smaller amounts are already solved.',
    analysis:
      'Initializing the table for target A costs O(A). Each of A positive amounts tries all k denominations, giving O(A × k + A) time and O(A) space. The cost scales with the numeric target, even though its representation may be short.',
    challenge:
      'Try coins [2, 4] and target 7. Expect −1 because every reachable amount is even. With target 0 the same coins should return 0.',
    sample: `coinChange([1, 3, 4], 6)`,
    benchmark: `(n: number) => {
  const coins = [1, 3, 4, 9, 11];
  return () => coinChange(coins, n);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'The target amount is n. The five denominations stay fixed, so work grows linearly with n.',
    model: (n) => n,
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
    tips: [
      'Use k positive integer denominations and a nonnegative integer amount A. Greedy selection can miss an optimal solution.',
      'Record the coin whenever it improves a table entry. For a reachable target, repeatedly subtract the recorded coin until the amount reaches zero.',
      'If the greatest common divisor of the coins fails to divide the target, return −1 early. Divisibility alone is inconclusive. Coins [4, 6] still cannot make 2.',
    ],
  },
  knapsack: {
    intuition:
      'Use 0/1 knapsack when each indivisible item may be selected at most once. For a given weight limit, the best choice either excludes the current item or combines it with an earlier solution at the remaining capacity. Descending capacities keep that earlier solution intact until it has been used.',
    analysis:
      'For n items and positive integer capacity W, each item updates at most W entries, giving O(n × W) time. One array of W + 1 values uses O(W) space. Time depends on the magnitude of the capacity, even for a short list of items.',
    challenge:
      'Use one item of weight 2 and value 3 with capacity 4. Expect 3. Scanning capacities upward would accidentally allow the same item twice and give 6.',
    sample: `knapsack([{ weight: 2, value: 3 }, { weight: 3, value: 4 }, { weight: 4, value: 5 }], 5)`,
    benchmark: `(n: number) => {
  const items = Array.from({ length: n }, (_, i) => ({
    weight: i % 7 + 1, value: (i * 13) % 31 + 1
  }));
  return () => knapsack(items, n);
}`,
    sizes: [16, 32, 48, 64, 80, 96],
    scenario:
      'Both the item count and capacity are n. Weights stay between 1 and 7, so most item passes visit nearly n capacities.',
    model: (n) => n * n,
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
    tips: [
      'Use positive integer weights and capacity W. Descending order ensures a smaller capacity still holds the previous item’s result. Ascending order would allow reuse.',
      'If the bag must be filled exactly, initialize only weight zero to 0. Use negative infinity for every other weight so unreachable totals stay distinguishable.',
      'Before allocating the table, cap the capacity at the sum of all item weights. With weights [2, 3] and capacity 1000, six entries cover every possible load.',
    ],
  },
  'longest-increasing-subsequence': {
    intuition:
      'Use this technique when a sequence can skip elements but must remain strictly increasing. Among equal-length subsequences, a smaller final value accepts every extension a larger one could. Keeping the smallest tail at each length preserves future possibilities, and their sorted order permits binary search.',
    analysis:
      'For each of n values, binary search halves a range of at most n tails until it finds the insertion point. This takes O(log n) comparisons per value and O(n log n) time overall. A strictly increasing input retains n tails and takes O(n) auxiliary space. A decreasing input keeps only one tail.',
    challenge:
      'Run [2, 2, 2] and expect length 1. Change the comparison from < to <= and predict the result for a nondecreasing subsequence.',
    sample: `lis([4, 1, 5, 2, 3])`,
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => i);
  return () => lis(values);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'An increasing sequence of n integers makes every value extend the tails array. Each search runs on a progressively larger range.',
    model: (n) => n * Math.log2(n),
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
    tips: [
      'The final tails may come from different subsequences. To return an actual sequence, record predecessor indices when updating each tail.',
      'Trace [2, 3, 1]. The final tails are [1, 3], even though 1 comes after 3 in the input. The original pair [2, 3] still proves length 2.',
      'To make an array strictly increasing with the fewest deletions, keep a longest increasing subsequence. An array of length n needs n − lis(values) deletions.',
    ],
  },
  'longest-common-subsequence': {
    intuition:
      'Choose this technique to measure how much two sequences share when gaps are allowed. Equal final characters can close an optimal common subsequence of the preceding prefixes. When they differ, at least one final character must be skipped, so the better of the two shorter prefix pairs gives the answer.',
    analysis:
      'For positive string lengths m and n, the nested loops compute m × n cells in O(m × n) time. Each cell needs just the previous row and the current row, so auxiliary space is O(n) for the second string’s length. Indexing uses UTF-16 code units.',
    challenge:
      'Compare “abc” and “bac”. The answer should be 2, with “ac” and “bc” both valid. Why would storing only the final length lose that distinction?',
    sample: `lcs('abcde', 'ace')`,
    benchmark: `(n: number) => {
  const a = 'ab'.repeat(n / 2);
  const b = 'ba'.repeat(n / 2);
  return () => lcs(a, b);
}`,
    sizes: [16, 32, 48, 64, 80, 96],
    scenario:
      'Two alternating strings each have length n, with opposite starting characters. Doubling n quadruples the number of prefix pairs.',
    model: (n) => n * n,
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
    tips: [
      'For strings of lengths m and n, use the shorter string as the second argument to reduce working memory. Subsequence characters need only keep their order.',
      'To make both strings equal using deletions, keep a common subsequence of length L in each. Taking the longest one minimizes the cost to m + n − 2L deletions.',
      'For a common substring, reset the cell to zero on a mismatch and track the largest cell anywhere in the table. The best match may end before either string does.',
    ],
  },
  'edit-distance': {
    intuition:
      'Choose edit distance to measure how many single-character corrections turn one string into another. Each cell represents the cheapest transformation between two prefixes. The last edit must insert, delete or replace a character, unless the final characters already match and can be preserved at no cost.',
    analysis:
      'For positive string lengths m and n, each of m × n cells compares a constant number of alternatives, giving O(m × n) time. Two rows of length n + 1 use O(n) auxiliary space. This implementation counts UTF-16 code units and assigns each edit unit cost.',
    challenge:
      'Try “ab” and “ba”. Expect 2 because exchanging two adjacent characters is not one of the allowed edits. Then try the empty string and “abc” and expect 3.',
    sample: `editDistance('cat', 'cuts')`,
    benchmark: `(n: number) => {
  const a = 'ab'.repeat(n / 2);
  const b = 'ba'.repeat(n / 2);
  return () => editDistance(a, b);
}`,
    sizes: [16, 32, 48, 64, 80, 96],
    scenario:
      'Both strings have length n and alternate the same two characters in opposite phases. The algorithm evaluates every prefix pair.',
    model: (n) => n * n,
    steps: [
      'Initialize the cost of converting an empty string to each target prefix as its length.',
      'For each source prefix, set the first entry to its length, the cost of deleting everything.',
      'Equal characters inherit the diagonal cost. Otherwise add one to the minimum of the left, above and diagonal costs.',
      'Read the last cell after processing all source characters.',
    ],
    example:
      'Change “cat” to “cut” by replacing a with u, then append s to get “cuts”. A single insertion cannot remove the a, so the distance is 2.',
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
    tips: [
      'This computes Levenshtein distance for m and n UTF-16 code units. Keeping the full table makes it easier to trace the actual edits.',
      'If the question asks whether the distance is at most k, reject pairs whose lengths differ by more than k. Each edit changes length by at most one.',
      'Read the neighbors as edits to the source string. Moving right inserts a character, moving down deletes one and moving diagonally matches or replaces one.',
    ],
  },
} satisfies Record<(typeof dynamicProgramming)[number]['id'], LessonDetails>;
