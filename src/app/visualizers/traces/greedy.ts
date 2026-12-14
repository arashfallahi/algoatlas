import type { greedy } from '../../catalog/lessons/greedy';
import { frame, grid, range, row, type Frame } from '../trace';

function schedule() {
  const meetings = [
    [1, 4],
    [2, 3],
    [3, 5],
  ];
  const chosen: number[] = [];
  let free = -Infinity;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      row(
        'Meetings',
        meetings.map((m) => m.join('–')),
        active,
        chosen,
      ),
      row(
        'Room schedule',
        chosen.map((i) => meetings[i].join('–')),
      ),
    );
  const frames = [
    show('Fit as many meetings as possible into one room. Meetings can touch at their endpoints.'),
  ];
  meetings.sort((a, b) => a[1] - b[1]);
  frames.push(
    show('Sort by finish time so each choice leaves the most time for later meetings.', [0]),
  );
  meetings.forEach(([start, end], i) => {
    if (start >= free) {
      free = end;
      chosen.push(i);
      frames.push(show(`Book ${start}–${end}. The room will be free again at ${end}.`, [i]));
    } else {
      frames.push(show(`Skip ${start}–${end}. It begins before the room is free at ${free}.`, [i]));
    }
  });
  frames.push(
    show(`The maximum is ${chosen.length} meetings. One ends at 3 and the next starts at 3.`),
  );
  return frames;
}

function huffmanBits() {
  const leaves = [2, 3, 7];
  const parents: number[] = [];
  let bits = 0,
    i = 0,
    j = 0;
  const show = (message: string, activeLeaves: number[] = [], activeParents: number[] = []) =>
    frame(
      message,
      row('Sorted frequencies', leaves, activeLeaves, range(0, i)),
      row('Merged weights', parents, activeParents, range(0, j)),
      row('Bits so far', [bits]),
    );
  const frames = [show('Minimize the bit count by pairing the two lowest weights each time.')];
  for (let k = 1; k < leaves.length; k++) {
    const fromLeaves: number[] = [],
      fromParents: number[] = [];
    function take() {
      if ((leaves[i] ?? Infinity) <= (parents[j] ?? Infinity)) {
        fromLeaves.push(i);
        return leaves[i++];
      }
      fromParents.push(j);
      return parents[j++];
    }
    const a = take(),
      b = take();
    frames.push(show(`Take ${a} and ${b} from the fronts of the queues.`, fromLeaves, fromParents));
    parents.push(a + b);
    bits += a + b;
    frames.push(
      show(
        `Merge to weight ${a + b}. Each occurrence below this parent costs one more bit.`,
        [],
        [parents.length - 1],
      ),
    );
  }
  frames.push(
    show(`Only the root remains. The minimum cost is ${parents.join(' + ')} = ${bits} bits.`),
  );
  return frames;
}

function jumpGame() {
  const jumps = [2, 3, 1, 1, 4];
  let farthest = 0;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      row('Index', range(0, jumps.length), active, range(0, farthest + 1)),
      row('Maximum jump', jumps, active),
      row('Farthest index', [farthest]),
    );
  const frames = [
    show('Can we reach index 4 from index 0? Each number is the longest jump allowed there.', [0]),
  ];
  for (let i = 0; i <= farthest; i++) {
    farthest = Math.max(farthest, i + jumps[i]);
    frames.push(
      show(
        `From index ${i}, jump up to ${jumps[i]} places. Every index through ${farthest} is reachable.`,
        [i],
      ),
    );
    if (farthest >= jumps.length - 1) break;
  }
  frames.push(
    show('Yes. Jump one place to index 1, then three more to land at index 4.', [0, 1, 4]),
  );
  return frames;
}

function gasStation() {
  const fuel = [1, 2, 3],
    costs = [2, 2, 2];
  let start = 0,
    tank = 0,
    total = 0;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      row('Fuel at each station', fuel, active, [start]),
      row('Cost to next station', costs, active),
      row('Start / tank / total gain', [start, tank, total]),
    );
  const frames = [
    show('Find a starting station for a round trip with an empty tank. Try index 0 first.', [0]),
  ];
  fuel.forEach((amount, i) => {
    const gain = amount - costs[i];
    total += gain;
    tank += gain;
    frames.push(
      show(
        `At index ${i}, collect ${amount} and pay ${costs[i]}. The tank balance becomes ${tank}.`,
        [i],
      ),
    );
    if (tank < 0) {
      start = i + 1;
      tank = 0;
      frames.push(show(`That start runs short of fuel. Reset the tank and try index ${start}.`));
    }
  });
  const route = fuel.map((_, i) => (start + i) % fuel.length);
  tank = 0;
  const balances = route.map((i) => (tank += fuel[i] - costs[i]));
  frames.push(
    frame(
      `Total gain is ${total}. Starting at index ${start} keeps the tank nonnegative for a full lap.`,
      row('Station order', route),
      row('Tank after each leg', balances),
      row('Start / tank / total gain', [start, tank, total]),
    ),
  );
  return frames;
}

function fractional() {
  const items = [
    [30, 120],
    [10, 60],
    [20, 100],
  ];
  const density = ([weight, value]: number[]) => value / weight;
  const taken = [0, 0, 0];
  let capacity = 50;
  let value = 0;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      grid(
        'Rank items by value per unit',
        [['Wt', 'Val', 'V/W', 'Take'], ...items.map(([w, v], i) => [w, v, v / w, taken[i]])],
        active,
      ),
      row('Space left / total value', [capacity, value]),
    );
  const frames = [
    show('Pack 50 units for maximum value. Compare each value divided by its weight.'),
  ];
  items.sort((a, b) => density(b) - density(a));
  frames.push(
    show(
      'Sort by value per unit, highest first. A unit of the first item is worth 6.',
      [6, 10, 14],
    ),
  );
  for (const [i, item] of items.entries()) {
    taken[i] = Math.min(capacity, item[0]);
    const added = taken[i] * density(item);
    value += added;
    capacity -= taken[i];
    frames.push(
      show(
        `Take ${taken[i]} of ${item[0]} units at ${density(item)} each. Add ${added} to the value.`,
        range(4 * (i + 1), 4 * (i + 2)),
      ),
    );
    if (!capacity) break;
  }
  frames.push(
    show(
      `The bag is full. Two whole items and two thirds of the last yield ${value}.`,
      [7, 11, 15],
    ),
  );
  return frames;
}

function cookies() {
  const needs = [2, 1, 4],
    sizes = [1, 3, 2];
  const used: number[] = [];
  const show = (message: string, child: number[] = [], cookie: number[] = []) =>
    frame(
      message,
      row('Minimum sizes', needs, child, range(0, used.length)),
      row('Cookie sizes', sizes, cookie, used),
      row('Children satisfied', [used.length]),
    );
  const frames = [show('Meet as many requests as possible with one suitable cookie per child.')];
  needs.sort((a, b) => a - b);
  sizes.sort((a, b) => a - b);
  frames.push(
    show('Sort both rows. Compare the smallest cookie with the smallest unmet request.', [0], [0]),
  );
  for (const [i, size] of sizes.entries()) {
    const child = used.length;
    if (child === needs.length) break;
    const fits = size >= needs[child];
    if (fits) used.push(i);
    frames.push(
      show(
        fits
          ? `Size ${size} meets the request for ${needs[child]}. Give it to this child.`
          : `Size ${size} falls short of ${needs[child]}. Skip this cookie.`,
        [child],
        [i],
      ),
    );
  }
  frames.push(
    show(`All cookies have been checked. The maximum is ${used.length} satisfied children.`),
  );
  return frames;
}

export const traces = {
  'interval-scheduling': schedule,
  'huffman-coding': huffmanBits,
  'jump-game': jumpGame,
  'gas-station': gasStation,
  'fractional-knapsack': fractional,
  'assign-cookies': cookies,
} satisfies Record<(typeof greedy)[number]['id'], () => Frame[]>;
