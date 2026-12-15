import type { LessonDetails } from '../lesson';
import type { greedy } from './greedy';

export const details = {
  'interval-scheduling': {
    intuition:
      'Choose earliest finish time when every selected meeting contributes equally to the goal. Replacing the first meeting in an optimal schedule with the earliest finisher leaves every later meeting feasible. Repeating that exchange on the remaining time gives an optimal count.',
    analysis:
      'Sorting n meetings by end time dominates the O(n) scan, so time is O(n log n) with a comparison sort. Copying the list uses O(n) auxiliary space and preserves the caller’s order. The returned list can hold all n meetings.',
    challenge:
      'Try [1, 2], [2, 3] and [3, 4]. This implementation schedules all three because touching endpoints are allowed. What happens if the comparison becomes strict?',
    sample: `schedule([[1, 4], [2, 3], [3, 5]])`,
    benchmark: `(n: number) => {
  const meetings = Array.from({ length: n }, (_, i): Meeting => {
    const start = (i * 73) % n;
    return [start, start + i % 4 + 1];
  });
  return () => schedule(meetings);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'Sort n meetings with shuffled start times and durations between one and four units, then scan the whole list.',
    model: (n) => n * Math.log2(n),
    steps: [
      'Use meetings with start < end. Sort them by increasing finish time.',
      'Choose the earliest finishing meeting available.',
      'Skip meetings that start before the last chosen one ends. Keep every compatible meeting in order.',
    ],
    example:
      'For [1, 4], [2, 3] and [3, 5], choose [2, 3] first. It leaves space for [3, 5], giving two meetings.',
    code: `type Meeting = [start: number, end: number];

function schedule(meetings: Meeting[]): Meeting[] {
  const result: Meeting[] = [];
  let free = -Infinity;
  for (const meeting of [...meetings].sort((a, b) => a[1] - b[1])) {
    if (meeting[0] >= free) {
      result.push(meeting);
      free = meeting[1];
    }
  }
  return result;
}`,
    tips: [
      'The exchange argument is that moving the first meeting of an optimal schedule to an earlier finish preserves every later choice. Weighted meetings need a different approach.',
      'Test the earliest-start rule on [1, 6], [2, 3] and [4, 5]. Taking the first meeting blocks both shorter meetings, which fit together.',
      'If two available meetings finish together, either leaves exactly the same time for later meetings. This is why the sort only compares finish times.',
    ],
  },
  'huffman-coding': {
    intuition:
      'Use Huffman coding to minimize the weighted length of a binary prefix code for known symbol frequencies. In an optimal tree, two least frequent symbols can occupy deepest sibling leaves because swapping rarer symbols downward cannot increase cost. Collapsing those siblings into one parent reduces the problem by one symbol and adds their combined weight to the final cost.',
    analysis:
      'Sorting the n symbol frequencies takes O(n log n) time. The two queue heads advance only forward through n leaves and n − 1 merges, so merging adds O(n) time. The copied frequencies and merged weights occupy O(n) space.',
    challenge:
      'Use four equally frequent symbols with weights [1, 1, 1, 1]. Merging pairs costs 2 + 2 and the root costs 4, for a total of 8 bits.',
    sample: `huffmanBits([2, 3, 7])`,
    benchmark: `(n: number) => {
  const frequencies = Array.from({ length: n }, (_, i) => (i * 73) % n + 1);
  return () => huffmanBits(frequencies);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'The alphabet has n symbols with distinct frequencies from 1 to n in a shuffled order. All n − 1 merges follow the initial sort.',
    model: (n) => n * Math.log2(n),
    steps: [
      'Sort the positive frequencies of the n distinct symbols.',
      'Remove the two smallest remaining weights and merge them into one parent with their combined weight.',
      'Add the combined weight to the bit count because each leaf below the parent gains one bit.',
      'Keep parents in a second queue. Each new parent is at least as heavy as the previous one, so compare just the two queue fronts.',
    ],
    example:
      'For frequencies [2, 3, 7], merge 2 and 3 into 5, then 5 and 7 into 12. The optimal cost is 5 + 12 = 17 bits.',
    code: `function huffmanBits(frequencies: number[]): number {
  const leaves = [...frequencies].sort((a, b) => a - b);
  const merged: number[] = [];
  let i = 0;
  let j = 0;
  function take(): number {
    return (leaves[i] ?? Infinity) <= (merged[j] ?? Infinity)
      ? leaves[i++]
      : merged[j++];
  }

  let bits = 0;
  for (let k = 1; k < leaves.length; k++) {
    const weight = take() + take();
    merged.push(weight);
    bits += weight;
  }
  return bits;
}`,
    tips: [
      'This calculates the cost assuming a known message length, so one symbol needs zero bits. To generate actual codes, retain both children of each parent and label the branches 0 and 1.',
      'Compare the two queue fronts again after each removal. For [1, 2, 4, 8], the new parent of weight 3 joins 4 in the second merge.',
      'Check the bit count by multiplying each frequency by its leaf depth and adding the products. For [2, 3, 7] the depths are 2, 2 and 1, giving 17.',
    ],
  },
  'jump-game': {
    intuition:
      'Choose this scan when each position offers all forward jumps up to a stated limit. Reachable indices always form a continuous prefix, so its farthest endpoint summarizes every previous choice. If the next index lies beyond that endpoint, no earlier jump can bridge the gap.',
    analysis:
      'At most n positions are examined once each, giving O(n) time for an array of length n. The index and farthest reachable position occupy O(1) space. A large first jump or an early gap can end the scan sooner.',
    challenge:
      'Try [3, 2, 1, 0, 4]. The reachable prefix stops at index 3, where the jump length is zero, so the result should be false.',
    sample: `canJump([2, 3, 1, 1, 4])`,
    benchmark: `(n: number) => {
  const jumps = Array<number>(n).fill(1);
  return () => canJump(jumps);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'An array of n unit jumps forces the reachable prefix to grow one position at a time, approaching the worst-case scan.',
    model: (n) => n,
    steps: [
      'Use nonnegative integer jump limits. An empty array has no destination and returns false. Otherwise start at index zero.',
      'If the next index exceeds that limit, no previous jump can reach it.',
      'Otherwise extend the limit with the current index plus its jump length.',
      'Stop once the limit reaches or passes the final index.',
    ],
    example:
      'For [2, 3, 1, 1, 4], index 0 reaches index 2. Index 1 is reachable and extends the limit to 4, so the final index is reachable.',
    code: `function canJump(jumps: number[]): boolean {
  let farthest = 0;
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + jumps[i]);
    if (farthest >= jumps.length - 1) return true;
  }
  return false;
}`,
    tips: [
      'Reachable positions form a continuous prefix because shorter jumps are allowed. Requiring exactly the stated jump length changes the problem.',
      'On [2, 2, 0, 0], taking the longest first jump lands on a zero. Jumping just one position first lets you reach the end from index 1.',
      'Compare [0] with [0, 1]. In the first case you already occupy the destination. In the second, index 1 lies outside the reachable prefix.',
    ],
  },
  'gas-station': {
    intuition:
      'Use this scan to find a feasible starting point for a circular route with unlimited tank capacity. Each reset follows a new minimum in the cumulative fuel balance. Starting just after the lowest balance prevents a deficit before wrapping around, and a nonnegative total covers the rest of the trip.',
    analysis:
      'One pass over n stations calculates both the route surplus and the candidate’s balance in O(n) time. Only two totals, a start index and a loop index are retained, so auxiliary space is O(1).',
    challenge:
      'Keep the fuel amounts [1, 2, 3] but raise the costs to [2, 2, 3]. Expect −1 because the route consumes one more unit than it supplies.',
    sample: `gasStation([1, 2, 3], [2, 2, 2])`,
    benchmark: `(n: number) => {
  const gas = Array.from({ length: n }, (_, i) => i % 2 ? 3 : 1);
  const cost = Array<number>(n).fill(2);
  return () => gasStation(gas, cost);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'An even number n of stations alternates fuel deficits and surpluses of one unit. The function always scans the full route.',
    model: (n) => n,
    steps: [
      'Start with an empty tank. Track total fuel surplus over the whole route and the running surplus since the current start.',
      'At each station add the fuel received and subtract the cost to reach the next station.',
      'When the running surplus becomes negative, discard this start and every station through the current one.',
      'Return the surviving candidate if there is at least one station and total fuel covers total cost. Otherwise return −1.',
    ],
    example:
      'For fuel [1, 2, 3] and costs [2, 2, 2], starting at index 0 fails. Starting at 1 gives running balances 0, 1 and 0, completing the trip.',
    code: `function gasStation(gas: number[], cost: number[]): number {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    total += gain;
    tank += gain;
    if (tank < 0) {
      tank = 0;
      start = i + 1;
    }
  }
  return total >= 0 && gas.length > 0 ? start : -1;
}`,
    tips: [
      'Every discarded intermediate start would lose the nonnegative surplus accumulated before it. This argument assumes an unlimited tank and equal-length arrays.',
      'Keep the reset test strict. With gas [1] and cost [1], an empty tank at the finish is valid. Resetting on zero would move the start past the array.',
      'Multiple starts can work. With net gains [1, −1, 1, −1], both indices 0 and 2 complete the loop. Check the balances when testing a returned index.',
    ],
  },
  'fractional-knapsack': {
    intuition:
      'Choose value density when any portion of an item can be taken and value scales with weight. If a solution uses a lower-density portion while a higher-density one remains available, exchanging equal weights improves its value. This justifies filling capacity in decreasing density order.',
    analysis:
      'Computing each density comparison costs constant time. Sorting n items takes O(n log n) with a comparison sort and the subsequent scan visits at most n items. Copying the list uses O(n) auxiliary space even when the first item fills the capacity.',
    challenge:
      'Reduce the sample capacity to 15. Take all 10 units worth 6 each and 5 units worth 5 each, giving value 60 + 25 = 85.',
    sample: `fractional([{ weight: 30, value: 120 }, { weight: 10, value: 60 }, { weight: 20, value: 100 }], 50)`,
    benchmark: `(n: number) => {
  const items = Array.from({ length: n }, (_, i) => ({
    weight: 2, value: (i * 73) % n + 1
  }));
  return () => fractional(items, n + 1);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'There are n items of weight 2 with shuffled values. For these even sizes, capacity n + 1 fits n / 2 whole items and half of the next item after sorting.',
    model: (n) => n * Math.log2(n),
    steps: [
      'Compute each item’s value per unit of weight.',
      'Sort from highest to lowest value density.',
      'Take as much of each item as possible until the capacity is full or all items are used.',
    ],
    example:
      'With (weight, value) pairs (30, 120), (10, 60), (20, 100) and capacity 50, take 10 units at 6 each, 20 at 5 and 20 at 4. The value is 60 + 100 + 80 = 240.',
    code: `type Item = { weight: number; value: number };

function fractional(items: Item[], capacity: number): number {
  const density = (item: Item) => item.value / item.weight;
  const ranked = [...items].sort((a, b) => density(b) - density(a));
  let value = 0;
  for (const item of ranked) {
    const take = Math.min(capacity, item.weight);
    value += take * density(item);
    capacity -= take;
    if (capacity === 0) break;
  }
  return value;
}`,
    tips: [
      'Assume positive weights, nonnegative values and nonnegative capacity. The proof relies on exchanging equal portions of weight. Indivisible items require a different strategy such as 0/1 knapsack.',
      'At most one item can be split in this scan. As soon as you take a fraction, the remaining capacity drops to zero.',
      'Equal densities let you break ties freely. If two items each pay 4 per unit and together weigh at least 3 units, any 3 units from them earn 12.',
    ],
  },
  'assign-cookies': {
    intuition:
      'Use this strategy when each request needs at least a certain resource size and a resource serves one request. A cookie too small for the least demanding child cannot satisfy anyone remaining. Giving that child the smallest suitable cookie leaves larger cookies available for stricter requirements, preserving the best possible match count.',
    analysis:
      'Sorting n requirements and m cookie sizes costs O(n log n + m log m) with a comparison sort. The matching pass considers each cookie at most once. Sorted copies of both lists require O(n + m) auxiliary space.',
    challenge:
      'Try requirements [2, 2, 3] with cookies [1, 2, 3]. Expect 2 matches. Check why using the size 3 cookie for a child needing 2 still achieves the optimal count.',
    sample: `assignCookies([2, 1, 4], [1, 3, 2])`,
    benchmark: `(n: number) => {
  const needs = Array.from({ length: n }, (_, i) => (i * 73) % n + 1);
  const cookies = Array.from({ length: n }, (_, i) => (i * 47) % n + 1);
  return () => assignCookies(needs, cookies);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'There are n requirements and n cookies, with matching sizes in two different shuffled orders. Both lists grow together.',
    model: (n) => n * Math.log2(n),
    steps: [
      'Sort the n minimum requirements and m cookie sizes in ascending order.',
      'Compare each cookie with the smallest remaining requirement.',
      'Skip a cookie that is too small. Give a suitable cookie to this child and move to the next child.',
    ],
    example:
      'For requirements [2, 1, 4] and sizes [1, 3, 2], give 1 to the child requiring 1 and 2 to the child requiring 2. Size 3 cannot satisfy 4, so the count is 2.',
    code: `function assignCookies(needs: number[], cookies: number[]): number {
  const sorted = (values: number[]) => [...values].sort((a, b) => a - b);
  const children = sorted(needs);
  let count = 0;
  for (const size of sorted(cookies)) {
    if (count === children.length) break;
    if (size >= children[count]) count++;
  }
  return count;
}`,
    tips: [
      'A cookie smaller than the smallest remaining requirement cannot help anyone. Assigning the smallest sufficient cookie saves larger ones for stricter requirements.',
      'Keep duplicate sizes. Two children who each need 2 can both eat when given [2, 2]. A set would discard a usable cookie.',
      'If the interviewer wants the assignments, pair each size and requirement with its original index before sorting. Record both indices on each match.',
    ],
  },
} satisfies Record<(typeof greedy)[number]['id'], LessonDetails>;
