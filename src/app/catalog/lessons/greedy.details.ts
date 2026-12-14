import type { LessonDetails } from '../lesson';
import type { greedy } from './greedy';

export const details = {
  'interval-scheduling': {
    steps: [
      'Sort the meetings by increasing finish time.',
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
    tip: 'The exchange argument is that moving the first meeting of an optimal schedule to an earlier finish preserves every later choice. Weighted meetings need a different approach.',
  },
  'huffman-coding': {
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
    tip: 'This calculates the cost assuming a known message length, so one symbol needs zero bits. To generate actual codes, retain both children of each parent and label the branches 0 and 1.',
  },
  'jump-game': {
    steps: [
      'Start with index zero as the farthest reachable position.',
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
    tip: 'Reachable positions form a continuous prefix because shorter jumps are allowed. Requiring exactly the stated jump length changes the problem.',
  },
  'gas-station': {
    steps: [
      'Track total fuel surplus over the whole route and the running surplus since the current start.',
      'At each station add the fuel received and subtract the cost to reach the next station.',
      'When the running surplus becomes negative, discard this start and every station through the current one.',
      'Return the next candidate if total fuel covers total cost.',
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
    tip: 'Every discarded intermediate start would lose the nonnegative surplus accumulated before it. This argument assumes an unlimited tank and equal-length arrays.',
  },
  'fractional-knapsack': {
    steps: [
      'Compute each item’s value per unit of weight.',
      'Sort from highest to lowest value density.',
      'Take as much of each item as possible until the capacity is full or all items are used.',
    ],
    example:
      'With (weight, value) pairs (10, 60), (20, 100), (30, 120) and capacity 50, take the first two items and two thirds of the last. The value is 240.',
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
    tip: 'Assume positive weights and nonnegative values. The proof relies on exchanging equal portions of weight. Indivisible items require a different strategy such as 0/1 knapsack.',
  },
  'assign-cookies': {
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
    tip: 'A cookie smaller than the smallest remaining requirement cannot help anyone. Assigning the smallest sufficient cookie saves larger ones for stricter requirements.',
  },
} satisfies Record<(typeof greedy)[number]['id'], LessonDetails>;
