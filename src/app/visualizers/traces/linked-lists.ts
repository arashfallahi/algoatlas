import type { linkedLists } from '../../catalog/lessons/linked-lists';
import { frame, graph, row, type Frame, type Value, type GraphNode } from '../trace';

type Link = [number, number];

function line(values: Value[]): GraphNode[] {
  return values.map((value, i) => [value, 5 + (i * 90) / (values.length - 1), 50]);
}

function links(next: number[]): Link[] {
  const edges: Link[] = [];
  next.forEach((v, u) => {
    if (v !== -1) edges.push([u, v]);
  });
  return edges;
}

function reverseList() {
  const nodes = line([1, 2, 3]);
  const next = [1, 2, -1];
  const reversed: number[] = [];
  let previous = -1,
    current = 0;
  const record = (message: string, active: number[] = []) =>
    frame(
      message,
      graph(nodes, links(next), active, reversed, true),
      row(
        'Reversed',
        reversed.map((i) => nodes[i][0]),
      ),
      row('Current', [nodes[current]?.[0] ?? 'null']),
    );
  const frames = [record('Reverse 1 → 2 → 3 by turning one link around at a time.', [current])];
  while (current !== -1) {
    const saved = next[current];
    const value = nodes[current][0];
    frames.push(
      record(
        `Save ${nodes[saved]?.[0] ?? 'null'} as the next stop before changing the link from ${value}.`,
        [current],
      ),
    );
    next[current] = previous;
    previous = current;
    reversed.unshift(current);
    current = saved;
    frames.push(
      record(
        `${value} now points to ${nodes[next[previous]]?.[0] ?? 'null'} and heads the reversed part.`,
        [previous],
      ),
    );
  }
  frames.push(record('No nodes remain. The new head is 3 and the list reads 3 → 2 → 1.'));
  return frames;
}

const loop: GraphNode[] = [
  [1, 0, 50],
  [2, 34, 50],
  [3, 86, 0],
  [4, 86, 100],
];
const cyclicNext = [1, 2, 3, 1];

// -1 is the null pointer. Highlight only pointers that are on a node.
function pointers(
  nodes: GraphNode[],
  next: number[],
  a: number,
  b: number,
  label: string,
  message: string,
) {
  const active = [...new Set([a, b].filter((i) => i !== -1))];
  return frame(
    message,
    graph(nodes, links(next), active, [], true),
    row(label, [nodes[a]?.[0] ?? 'null', nodes[b]?.[0] ?? 'null']),
  );
}

function middleNode() {
  const nodes = line([1, 2, 3, 4]);
  const next = [1, 2, 3, -1];
  let slow = 0,
    fast = 0;
  const record = (message: string) => pointers(nodes, next, slow, fast, 'Slow · Fast', message);
  const frames = [
    record('Find the second middle node in this even-length list. Start both pointers at 1.'),
  ];
  while (fast !== -1 && next[fast] !== -1) {
    slow = next[slow];
    fast = next[next[fast]];
    frames.push(
      record(
        `Advance slow one step to ${nodes[slow][0]} and fast two steps to ${nodes[fast]?.[0] ?? 'null'}.`,
      ),
    );
  }
  frames.push(
    record(`Fast reached the end. Slow points to the second middle node, ${nodes[slow][0]}.`),
  );
  return frames;
}

function cycle(findEntry: boolean) {
  let slow = 0,
    fast = 0;
  const record = (message: string) =>
    pointers(loop, cyclicNext, slow, fast, 'Slow · Fast', message);
  const frames = [
    record(
      findEntry
        ? 'Find the first node in the loop. Start by finding where two pointers meet.'
        : 'Test for a cycle by moving two pointers at different speeds from node 1.',
    ),
  ];
  do {
    slow = cyclicNext[slow];
    fast = cyclicNext[cyclicNext[fast]];
    frames.push(
      record(`Slow takes one step to ${loop[slow][0]}. Fast takes two to ${loop[fast][0]}.`),
    );
  } while (slow !== fast);
  frames.push(record(`Both pointers reached ${loop[slow][0]} together. The list has a cycle.`));
  if (findEntry) {
    let start = 0;
    const show = (message: string) =>
      pointers(loop, cyclicNext, start, slow, 'Start · Slow', message);
    frames.push(show('Keep slow at the meeting point and put a new pointer at the head.'));
    while (start !== slow) {
      start = cyclicNext[start];
      slow = cyclicNext[slow];
      frames.push(show(`After one step, both pointers reach ${loop[start][0]}.`));
    }
    frames.push(show(`Their first shared node is ${loop[start][0]}, the entry to the cycle.`));
  }
  return frames;
}

// Render each disjoint chain on its own horizontal track.
function chains(lists: number[][], active: number[]) {
  const nodes: GraphNode[] = [];
  const edges: Link[] = [];
  lists.forEach((list, k) => {
    list.forEach((value, i) => {
      if (i > 0) edges.push([nodes.length - 1, nodes.length]);
      nodes.push([
        value,
        50 + (i - (list.length - 1) / 2) * 22,
        lists.length === 1 ? 50 : (100 * k) / (lists.length - 1),
      ]);
    });
  });
  return graph(
    nodes,
    edges,
    nodes.flatMap(([value], i) => (active.includes(Number(value)) ? [i] : [])),
    [],
    true,
  );
}

// For these examples, pointers are node labels and -1 represents null.
function follow(head: number, next: number[]) {
  const values: number[] = [];
  for (let i = head; i !== -1; i = next[i]) values.push(i);
  return values;
}

function mergeSortedLists() {
  // 1 → 4 and 2 → 3. GraphNode 0 serves as a temporary list head.
  const next = [-1, 4, 3, -1, -1];
  let a = 1,
    b = 2,
    tail = 0;
  const record = (message: string, active: number[] = []) => {
    const merged = follow(next[0], next);
    return frame(
      message,
      chains([follow(a, next), merged, follow(b, next)], active),
      row('Merged', merged),
    );
  };
  const frames = [
    record('Merge the top and bottom lists in sorted order. Build the result between them.', [
      a,
      b,
    ]),
  ];
  while (a !== -1 && b !== -1) {
    const first = a,
      second = b;
    if (a <= b) {
      next[tail] = a;
      a = next[a];
    } else {
      next[tail] = b;
      b = next[b];
    }
    tail = next[tail];
    next[tail] = -1;
    frames.push(
      record(`Compare ${first} and ${second}. Append the smaller head, ${tail}, to the result.`, [
        tail,
      ]),
    );
  }
  const remaining = a === -1 ? b : a;
  next[tail] = remaining;
  a = b = -1;
  frames.push(record(`One list is empty. Attach the rest starting at ${remaining}.`, [remaining]));
  frames.push(record(`The merged list reads ${follow(next[0], next).join(' → ')}.`));
  return frames;
}

function removeFromEnd() {
  const nodes = line(['D', 1, 2, 3, 4]);
  const next = [1, 2, 3, 4, -1];
  let lead = 0,
    trail = 0;
  const record = (message: string) => pointers(nodes, next, lead, trail, 'Lead · Trail', message);
  const frames = [
    record('Remove the second node from the end. Start both pointers on the dummy node D.'),
  ];
  for (let i = 1; i <= 2; i++) {
    lead = next[lead];
    frames.push(
      record(
        `Move the leader to ${nodes[lead][0]}. The gap is now ${i} ${i === 1 ? 'step' : 'steps'}.`,
      ),
    );
  }
  while (next[lead] !== -1) {
    lead = next[lead];
    trail = next[trail];
    frames.push(
      record(`Move both pointers. The trailer stays two steps behind at ${nodes[trail][0]}.`),
    );
  }
  const removed = next[trail];
  frames.push(
    record(`The leader is at the tail. Skip the node after the trailer, ${nodes[removed][0]}.`),
  );
  next[trail] = next[removed];
  const result: number[] = [];
  for (let i = next[0]; i !== -1; i = next[i]) result.push(Number(nodes[i][0]));
  frames.push(
    frame(
      `Link 2 to 4 and return ${result.join(' → ')}.`,
      chains([result], [2, 4]),
      row('Result', result),
    ),
  );
  return frames;
}

function intersection() {
  const nodes: GraphNode[] = [
    ['A', 0, 0],
    ['B', 33, 0],
    ['C', 33, 100],
    ['X', 65, 50],
    ['Y', 100, 50],
  ];
  const next = [1, 3, 3, 4, -1];
  let p = 0,
    q = 2;
  const record = (message: string) => pointers(nodes, next, p, q, 'P · Q', message);
  const frames = [record('Find the first shared node. Start P at A and Q at C.')];
  while (p !== q) {
    const change =
      p === -1
        ? 'Switch P to the head C.'
        : q === -1
          ? 'Switch Q to the head A.'
          : 'Advance both pointers.';
    p = p === -1 ? 2 : next[p];
    q = q === -1 ? 0 : next[q];
    frames.push(
      record(
        `${change} P reaches ${nodes[p]?.[0] ?? 'null'} and Q reaches ${nodes[q]?.[0] ?? 'null'}.`,
      ),
    );
  }
  frames.push(
    record(
      `After switching lists, both pointers meet at ${nodes[p][0]}. This is the first shared node.`,
    ),
  );
  return frames;
}

function reorder() {
  const next = [-1, 2, 3, 4, 5, -1];
  let mid = 1,
    fast = 1,
    back = -1;
  const record = (message: string, active: number[] = [], current = -1) => {
    const frontList = follow(1, next);
    const backList = follow(back, next);
    const lists = [frontList, backList, follow(current, next)].filter((list) => list.length);
    return frame(
      message,
      chains(lists, active),
      row('Front', frontList),
      row('Reversed', backList),
    );
  };
  const frames = [
    record(
      'Weave the last node after the first, the second last after the second, and so on.',
      [1],
    ),
  ];
  while (next[fast] !== -1 && next[next[fast]] !== -1) {
    mid = next[mid];
    fast = next[next[fast]];
    frames.push(
      record(`Move the middle pointer to ${mid} and the fast pointer to ${fast}.`, [mid, fast]),
    );
  }
  let current = next[mid];
  next[mid] = -1;
  frames.push(
    record(
      `Split after the middle node ${mid}. The second half starts at ${current}.`,
      [mid, current],
      current,
    ),
  );
  while (current !== -1) {
    const saved = next[current];
    next[current] = back;
    back = current;
    current = saved;
    frames.push(
      record(
        `Move ${back} to the head of the reversed half. It points to ${next[back] === -1 ? 'null' : next[back]}.`,
        [back],
        current,
      ),
    );
  }
  let front = 1;
  while (back !== -1) {
    const nextFront = next[front],
      nextBack = next[back];
    const inserted = back;
    next[front] = inserted;
    next[inserted] = nextFront;
    back = nextBack;
    frames.push(
      record(`Insert ${inserted} after ${front}, keeping the remaining front nodes linked.`, [
        front,
        inserted,
      ]),
    );
    front = nextFront;
  }
  frames.push(record(`The second half is empty. The result is ${follow(1, next).join(' → ')}.`));
  return frames;
}

function lru() {
  const values = new Map<number, number>();
  // The head and tail markers show the two sides of the circular sentinel.
  const next = [0],
    prev = [0];
  const record = (message: string, active: number[] = []) => {
    const order: number[] = [];
    for (let key = next[0]; key !== 0; key = next[key]) order.push(key);
    const nodes: GraphNode[] = [
      ['H', 0, 50],
      ...order.map((key, i): GraphNode => [key, ((i + 1) * 100) / (order.length + 1), 50]),
      ['T', 100, 50],
    ];
    const edges: Link[] = [];
    for (let i = 1; i < nodes.length; i++) edges.push([i - 1, i], [i, i - 1]);
    return frame(
      message,
      graph(nodes, edges, active, [], true),
      row('Keys', order),
      row(
        'Values',
        order.map((key) => values.get(key)!),
      ),
    );
  };
  const frames = [
    record('Capacity is 2. H and T show the same sentinel, beside the newest and oldest keys.'),
  ];
  function link(a: number, b: number) {
    next[a] = b;
    prev[b] = a;
  }
  function promote(key: number) {
    link(prev[key], next[key]);
    link(key, next[0]);
    link(0, key);
  }
  function put(key: number, value: number) {
    if (!values.has(key)) link(key, key);
    values.set(key, value);
    promote(key);
    frames.push(record(`Store ${value} under key ${key}. Place ${key} at the front.`, [1]));
    if (values.size > 2) {
      const oldest = prev[0];
      frames.push(
        record(`Capacity exceeded. The least recently used key is ${oldest}, beside T.`, [
          values.size,
        ]),
      );
      link(prev[oldest], 0);
      values.delete(oldest);
      frames.push(record(`Remove key ${oldest} from the list and the map.`));
    }
  }
  put(1, 10);
  put(2, 20);
  promote(1);
  frames.push(record(`Reading key 1 returns ${values.get(1)}. Move it ahead of key 2.`, [1]));
  put(3, 30);
  frames.push(
    record(
      `Key 2 now misses. The remaining keys from newest to oldest are ${next[0]} and ${prev[0]}.`,
    ),
  );
  return frames;
}

export const traces = {
  'reverse-list': reverseList,
  'middle-node': middleNode,
  'cycle-detection': () => cycle(false),
  'cycle-entry': () => cycle(true),
  'merge-sorted-lists': mergeSortedLists,
  'remove-nth-from-end': removeFromEnd,
  'list-intersection': intersection,
  'reorder-list': reorder,
  'lru-cache': lru,
} satisfies Record<(typeof linkedLists)[number]['id'], () => Frame[]>;
