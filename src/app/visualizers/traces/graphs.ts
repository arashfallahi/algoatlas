import type { graphs } from '../../catalog/lessons/graphs';
import { frame, graph, grid, row, type Frame } from '../trace';

type Edge = [number, number];
type WeightedEdge = [number, number, number];

const branches = [
  [0, 7, 50],
  [1, 45, 0],
  [2, 45, 100],
  [3, 93, 50],
] as const;
const paths: Edge[] = [
  [0, 1],
  [0, 2],
  [1, 3],
];

function breadthFirst() {
  const queue = [0];
  let head = 0;
  const hops = [0, -1, -1, -1];
  const visited: number[] = [];
  const record = (message: string, active: number[] = [], edges: Edge[] = []) =>
    frame(
      message,
      graph(branches, paths, active, visited, true, edges),
      row('Queue', queue.slice(head)),
      row('Hops from 0', hops, active),
    );
  const frames = [
    record('Find the fewest hops from 0 to each vertex. Start with 0 in the queue.', [0]),
  ];
  while (head < queue.length) {
    const u = queue[head++];
    visited.push(u);
    frames.push(record(`Take ${u} from the front and check its outgoing edges.`, [u]));
    for (const [from, v] of paths) {
      if (from !== u || hops[v] !== -1) continue;
      hops[v] = hops[u] + 1;
      queue.push(v);
      frames.push(
        record(
          `Add ${v} to the queue. Its distance is ${hops[u]} + 1 = ${hops[v]}.`,
          [v],
          [[u, v]],
        ),
      );
    }
  }
  frames.push(
    record(`The queue is empty. The shortest distances from 0 are [${hops.join(', ')}].`),
  );
  return frames;
}

function depthFirst() {
  const pathsWithCycle: Edge[] = [...paths, [3, 0]];
  const stack: number[] = [];
  const order: number[] = [];
  const record = (message: string, active: number[] = [], edges: Edge[] = []) =>
    frame(
      message,
      graph(branches, pathsWithCycle, active, order, true, edges),
      row('Call stack', stack),
      row('Visit order', order),
    );
  const frames = [
    record('Explore from 0, following each branch as far as possible before returning.', [0]),
  ];
  function visit(u: number) {
    const parent = stack.at(-1);
    stack.push(u);
    order.push(u);
    frames.push(
      record(
        `Visit ${u} and mark it seen before exploring its neighbors.`,
        [u],
        parent === undefined ? [] : [[parent, u]],
      ),
    );
    for (const [from, v] of pathsWithCycle) {
      if (from !== u) continue;
      if (order.includes(v))
        frames.push(
          record(
            `Skip ${u} → ${v}. We already visited ${v}, so the cycle stops here.`,
            [v],
            [[u, v]],
          ),
        );
      else visit(v);
    }
    stack.pop();
    if (parent !== undefined)
      frames.push(record(`All edges from ${u} have been checked. Return to ${parent}.`, [parent]));
  }
  visit(0);
  frames.push(record(`Every reachable vertex was visited once in order ${order.join(' → ')}.`));
  return frames;
}

function topologicalSort() {
  const jobs = [
    ['A', 8, 8],
    ['B', 8, 92],
    ['C', 50, 50],
    ['D', 92, 50],
  ] as const;
  const dependencies: Edge[] = [
    [0, 2],
    [1, 2],
    [2, 3],
  ];
  const degree = jobs.map(() => 0);
  for (const [, v] of dependencies) degree[v]++;
  const ready = jobs.map((_, i) => i).filter((i) => degree[i] === 0);
  const order: number[] = [];
  const names = (ids: number[]) => ids.map((i) => jobs[i][0]);
  const record = (message: string, active: number[] = [], edges: Edge[] = []) =>
    frame(
      message,
      graph(jobs, dependencies, active, order, true, edges),
      row('Prerequisites', degree, active),
      row('Order', names(order)),
    );
  const frames = [record('Schedule A through D. Only A and B have zero prerequisites.', ready)];
  for (let i = 0; i < ready.length; i++) {
    const u = ready[i];
    order.push(u);
    frames.push(record(`Run ${jobs[u][0]} next. All its prerequisites are complete.`, [u]));
    for (const [from, v] of dependencies) {
      if (u !== from) continue;
      if (--degree[v] === 0) ready.push(v);
      frames.push(
        record(
          `${jobs[v][0]} ${degree[v] ? 'still needs one prerequisite' : 'now has no prerequisites left and joins the queue'}.`,
          [v],
          [[u, v]],
        ),
      );
    }
  }
  frames.push(record(`All four jobs can run in order ${names(order).join(' → ')}.`));
  return frames;
}

const triangle = [
  ['A', 7, 95],
  ['B', 93, 95],
  ['C', 50, 0],
] as const;
const name = (i: number) => triangle[i][0];
const cost = (n: number) => (n === Infinity ? '∞' : n);

function cheapestOutside(costs: number[], used: number[]) {
  let next = -1;
  for (let i = 0; i < costs.length; i++) {
    if (!used.includes(i) && (next === -1 || costs[i] < costs[next])) next = i;
  }
  return next;
}

function dijkstra() {
  const edges: WeightedEdge[] = [
    [0, 1, 9],
    [0, 2, 2],
    [2, 1, 3],
  ];
  const dist = [0, Infinity, Infinity];
  const settled: number[] = [];
  const record = (message: string, active: number[] = [], highlight: Edge[] = []) =>
    frame(
      message,
      graph(triangle, edges, active, settled, true, highlight),
      row('A · B · C', dist.map(cost), active, settled),
      row('Settled', settled.map(name)),
    );
  const frames = [record('Find the cheapest paths from A. Only A has a known distance of 0.', [0])];
  while (settled.length < triangle.length) {
    const u = cheapestOutside(dist, settled);
    settled.push(u);
    frames.push(
      record(`Settle ${name(u)}. Its distance of ${dist[u]} is the smallest still open.`, [u]),
    );
    for (const [from, v, w] of edges) {
      if (from !== u || dist[u] + w >= dist[v]) continue;
      const old = cost(dist[v]);
      dist[v] = dist[u] + w;
      frames.push(
        record(
          `Via ${name(u)}, the cost to ${name(v)} drops from ${old} to ${dist[u]} + ${w} = ${dist[v]}.`,
          [v],
          [[u, v]],
        ),
      );
    }
  }
  frames.push(
    record(
      `From A, reach C for ${dist[2]} and B via C for ${dist[1]} instead of 9.`,
      [],
      [
        [0, 2],
        [2, 1],
      ],
    ),
  );
  return frames;
}

function bellmanFord() {
  const edges: WeightedEdge[] = [
    [0, 1, 5],
    [0, 2, 8],
    [2, 1, -6],
  ];
  const dist = [0, Infinity, Infinity];
  const record = (message: string, active: number[] = [], highlight: Edge[] = []) =>
    frame(
      message,
      graph(triangle, edges, active, [], true, highlight),
      row('A · B · C', dist.map(cost), active),
    );
  const frames = [
    record('Find shortest paths from A, allowing the negative edge from C to B.', [0]),
  ];
  for (let pass = 1; pass < dist.length; pass++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      const via = dist[u] + w;
      const better = via < dist[v];
      if (better) {
        dist[v] = via;
        changed = true;
      }
      const action = better
        ? `Lower the cost for ${name(v)} to ${via}`
        : `Keep ${dist[v]} for ${name(v)}`;
      frames.push(
        record(
          `Pass ${pass}. ${name(u)} → ${name(v)} adds ${w} to ${dist[u]}. ${action}.`,
          [v],
          [[u, v]],
        ),
      );
    }
    if (!changed) break;
  }
  frames.push(
    record(
      `No cost changed in the last pass. The shortest cost to B is 8 − 6 = ${dist[1]}.`,
      [],
      [
        [0, 2],
        [2, 1],
      ],
    ),
  );
  return frames;
}

function floydWarshall() {
  const edges: WeightedEdge[] = [
    [0, 1, 3],
    [1, 2, 4],
    [0, 2, 10],
  ];
  const d = triangle.map((_, i) => triangle.map((_, j): number => (i === j ? 0 : Infinity)));
  for (const [u, v, w] of edges) d[u][v] = w;
  const record = (
    message: string,
    active: number[] = [],
    cells: number[] = [],
    highlight: Edge[] = [],
  ) =>
    frame(
      message,
      graph(triangle, edges, active, [], true, highlight),
      grid(
        'Costs',
        [
          ['→', ...triangle.map((_, i) => name(i))],
          ...d.map((line, i) => [name(i), ...line.map(cost)]),
        ],
        cells,
      ),
    );
  const frames = [
    record('Find the cheapest route for every pair. Read each row from its source to each column.'),
  ];
  for (let k = 0; k < d.length; k++) {
    let changed = false;
    for (let i = 0; i < d.length; i++) {
      for (let j = 0; j < d.length; j++) {
        const via = d[i][k] + d[k][j];
        if (via >= d[i][j]) continue;
        const old = d[i][j];
        d[i][j] = via;
        changed = true;
        frames.push(
          record(
            `Using ${name(k)}, ${name(i)} → ${name(j)} costs ${d[i][k]} + ${d[k][j]} = ${via}, down from ${old}.`,
            [k],
            [(i + 1) * 4 + j + 1],
            [
              [i, k],
              [k, j],
            ],
          ),
        );
      }
    }
    if (!changed)
      frames.push(
        record(
          `Try ${name(k)} as an intermediate stop. No path gets cheaper.`,
          [k],
          [k + 1, 4 * (k + 1)],
        ),
      );
  }
  frames.push(
    record(
      `All diagonal costs are zero. The cheapest route from A to C costs ${d[0][2]}.`,
      [],
      [7],
      [
        [0, 1],
        [1, 2],
      ],
    ),
  );
  return frames;
}

function groups(count: number) {
  const parent = Array.from({ length: count }, (_, i) => i);
  const size = parent.map(() => 1);
  function find(x: number) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }
  function join(a: number, b: number) {
    let x = find(a),
      y = find(b);
    if (x === y) return false;
    if (size[x] < size[y]) [x, y] = [y, x];
    parent[y] = x;
    size[x] += size[y];
    return true;
  }
  return { parent, join };
}

function unionFind() {
  const nodes = [
    [0, 50, 5],
    [1, 5, 95],
    [2, 50, 95],
    [3, 95, 95],
  ] as const;
  const { parent, join } = groups(nodes.length);
  const record = (message: string, active: number[] = []) => {
    const edges: Edge[] = [];
    parent.forEach((root, i) => {
      if (root !== i) edges.push([i, root]);
    });
    return frame(message, graph(nodes, edges, active, [], true), row('Parent', parent, active));
  };
  const frames = [record('Join four separate groups. Each node starts as its own parent.')];
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [1, 2],
  ]) {
    join(a, b);
    frames.push(record(`Join ${a} and ${b}. Attach root ${b} to root ${parent[b]}.`, [a, b]));
  }
  const old = parent[3];
  const merged = join(0, 3);
  frames.push(
    record(`Find the root of 3. Skip parent ${old} and point directly to ${parent[3]}.`, [3]),
  );
  frames.push(record(`Nodes 0 and 3 share root 0. Joining them again returns ${merged}.`, [0, 3]));
  return frames;
}

function kruskal() {
  const nodes = [
    ['A', 0, 95],
    ['B', 32, 0],
    ['C', 64, 95],
    ['D', 100, 24],
  ] as const;
  const edges: WeightedEdge[] = [
    [0, 1, 1],
    [0, 2, 3],
    [1, 2, 2],
    [2, 3, 5],
  ];
  const accepted: Edge[] = [];
  const { join } = groups(nodes.length);
  let total = 0;
  const record = (message: string, active: number[] = []) =>
    frame(
      message,
      graph(nodes, edges, active, [], false, accepted),
      row(
        'Tree edges',
        accepted.map(([u, v]) => nodes[u][0] + nodes[v][0]),
      ),
      row('Cost', [total]),
    );
  const frames = [
    record('Connect A through D at minimum cost. Examine edges from cheapest to most expensive.'),
  ];
  for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) {
    const pair = nodes[u][0] + nodes[v][0];
    if (join(u, v)) {
      total += w;
      accepted.push([u, v]);
      frames.push(record(`Take ${pair} for ${w}. It joins two different groups.`, [u, v]));
    } else {
      frames.push(
        record(`Skip ${pair} at cost ${w}. These vertices are already connected.`, [u, v]),
      );
    }
  }
  frames.push(record(`Three edges connect all four vertices at a minimum cost of ${total}.`));
  return frames;
}

function prim() {
  const edges: WeightedEdge[] = [
    [0, 1, 5],
    [0, 2, 2],
    [2, 1, 1],
  ];
  const best = [0, Infinity, Infinity];
  const source = [-1, -1, -1];
  const used: number[] = [];
  const accepted: Edge[] = [];
  let total = 0;
  const record = (message: string, active: number[] = [], highlight: Edge[] = []) =>
    frame(
      message,
      graph(triangle, edges, active, used, false, [...accepted, ...highlight]),
      row('A · B · C', best.map(cost), active, used),
      row('Tree cost', [total]),
    );
  const frames = [
    record('Grow a minimum spanning tree from A. Track the cheapest edge to each outside vertex.'),
  ];
  while (used.length < triangle.length) {
    const u = cheapestOutside(best, used);
    used.push(u);
    total += best[u];
    if (source[u] !== -1) accepted.push([source[u], u]);
    frames.push(
      record(`Add ${name(u)} to the tree for ${best[u]}. The total is now ${total}.`, [u]),
    );
    for (const [a, b, w] of edges) {
      if (a !== u && b !== u) continue;
      const v = a === u ? b : a;
      if (used.includes(v) || w >= best[v]) continue;
      best[v] = w;
      source[v] = u;
      frames.push(
        record(
          `${name(u)}${name(v)} is now the cheapest way to connect ${name(v)} at cost ${w}.`,
          [v],
          [[a, b]],
        ),
      );
    }
  }
  frames.push(record(`AC and CB connect all vertices at a minimum cost of ${total}.`));
  return frames;
}

export const traces = {
  'breadth-first-search': breadthFirst,
  'depth-first-search': depthFirst,
  'topological-sort': topologicalSort,
  dijkstra,
  'bellman-ford': bellmanFord,
  'floyd-warshall': floydWarshall,
  'union-find': unionFind,
  kruskal,
  prim,
} satisfies Record<(typeof graphs)[number]['id'], () => Frame[]>;
