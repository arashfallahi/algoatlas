import type { LessonDetails } from '../lesson';
import type { graphs } from './graphs';

export const details = {
  'breadth-first-search': {
    steps: [
      'Set the start distance to zero and enqueue the start vertex.',
      'Take vertices from the front of the queue. Enqueue each new neighbor with one extra hop.',
      'Stop when the queue is empty. Distances of −1 indicate unreachable vertices.',
    ],
    example:
      'With edges 0 → 1, 0 → 2 and 1 → 3, visit 0 first, then 1 and 2, then 3. Distances from 0 are [0, 1, 1, 2].',
    code: `function bfs(graph: number[][], start: number): number[] {
  const dist = Array<number>(graph.length).fill(-1);
  const queue = [start];
  dist[start] = 0;
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i];
    for (const v of graph[u]) {
      if (dist[v] !== -1) continue;
      dist[v] = dist[u] + 1;
      queue.push(v);
    }
  }
  return dist;
}`,
    tip: 'Mark vertices when adding them to the queue to prevent duplicate work. Minimum hops also minimizes cost when every edge has the same positive weight.',
  },
  'depth-first-search': {
    steps: [
      'Mark the starting vertex as seen and append it to the visit order.',
      'For each unseen neighbor, recursively explore everything reachable from it.',
      'Return when all neighbors have been visited. A seen check prevents cycles from looping.',
    ],
    example:
      'Given 0 → [1, 2], 1 → [3] and 3 → [0], start at 0. Skip 0 on the cycle back from 3 and visit 2 last. The order is [0, 1, 3, 2].',
    code: `function dfs(graph: number[][], start: number): number[] {
  const seen = Array<boolean>(graph.length).fill(false);
  const order: number[] = [];
  function visit(u: number): void {
    seen[u] = true;
    order.push(u);
    for (const v of graph[u]) {
      if (!seen[v]) visit(v);
    }
  }
  visit(start);
  return order;
}`,
    tip: 'To cover a disconnected graph, start another traversal from every still-unseen vertex. Deep graphs may require an explicit stack.',
  },
  'topological-sort': {
    steps: [
      'Count the incoming edges of every vertex in the directed graph.',
      'Queue vertices with zero incoming edges. Each is ready to run.',
      'Process queued vertices in order, reducing the incoming count of each neighbor and queuing it when ready.',
      'If fewer than V vertices were processed, a cycle prevents a complete ordering.',
    ],
    example:
      'For A → C, B → C and C → D, process A and B in either order. Only then can C run, followed by D.',
    code: `function topologicalSort(graph: number[][]): number[] | null {
  const degree = Array<number>(graph.length).fill(0);
  for (const neighbors of graph) {
    for (const v of neighbors) degree[v]++;
  }
  const order: number[] = [];
  degree.forEach((d, u) => {
    if (d === 0) order.push(u);
  });
  for (let i = 0; i < order.length; i++) {
    for (const v of graph[order[i]]) {
      if (--degree[v] === 0) order.push(v);
    }
  }
  return order.length === graph.length ? order : null;
}`,
    tip: 'In Kahn’s algorithm, multiple ready vertices imply multiple valid orders whenever the graph is acyclic.',
  },
  dijkstra: {
    steps: [
      'Set the source distance to zero and all others to infinity.',
      'Choose the unvisited vertex with the smallest finite distance. Its distance is now final.',
      'Try reaching each neighbor through this vertex and keep any shorter distance.',
      'Repeat until no reachable vertices remain unvisited.',
    ],
    example:
      'With A → B costing 9, A → C costing 2 and C → B costing 3, settle C before B. Going through C lowers B from 9 to 5.',
    code: `type Edge = [to: number, weight: number];

function dijkstra(graph: Edge[][], start: number): number[] {
  const dist = Array<number>(graph.length).fill(Infinity);
  const done = Array<boolean>(graph.length).fill(false);
  dist[start] = 0;
  while (true) {
    let u = -1;
    for (let i = 0; i < graph.length; i++) {
      if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) return dist;
    done[u] = true;
    for (const [v, weight] of graph[u]) {
      dist[v] = Math.min(dist[v], dist[u] + weight);
    }
  }
}`,
    tip: 'This version scans the vertices to choose the next one. An indexed binary heap reduces the bound to O((V + E) log V) on sparse graphs.',
  },
  'bellman-ford': {
    steps: [
      'Initialize the source distance to zero and the rest to infinity.',
      'Scan every directed edge and improve its destination distance if going through its source is cheaper.',
      'Repeat at most V − 1 times, the maximum edge count on a simple path.',
      'If a further improvement is possible, report a reachable negative cycle.',
    ],
    example:
      'With edges A → B costing 5, A → C costing 8 and C → B costing −6, the route through C lowers B to 2.',
    code: `type Edge = [from: number, to: number, weight: number];

function bellmanFord(n: number, edges: Edge[], start: number): number[] | null {
  const dist = Array<number>(n).fill(Infinity);
  dist[start] = 0;
  for (let i = 1; i < n; i++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) return dist;
  }
  return edges.some(([u, v, w]) => dist[u] + w < dist[v]) ? null : dist;
}`,
    tip: 'An unreachable negative cycle leaves the source’s distances unchanged. Returning early after an unchanged pass avoids unnecessary work.',
  },
  'floyd-warshall': {
    steps: [
      'Use a weight matrix with zeros on the diagonal and infinity for missing edges.',
      'Allow one more intermediate vertex k on each pass.',
      'For each pair i, j, compare the current route with a route through k.',
      'Check the diagonal for a negative distance, which signals a negative cycle.',
    ],
    example:
      'If A → B costs 3, B → C costs 4 and A → C costs 10, allowing B as an intermediate lowers the cost from A to C to 7.',
    code: `function floydWarshall(weights: number[][]): number[][] | null {
  const d = weights.map(row => [...row]);
  const n = d.length;
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
      }
    }
  }
  return d.some((row, i) => row[i] < 0) ? null : d;
}`,
    tip: 'Keep k in the outer loop. Each pass builds on paths already allowed to use all preceding intermediate vertices. Preserve any negative self-loop on the input diagonal.',
  },
  'union-find': {
    steps: [
      'Give each vertex its own group by making it its own parent.',
      'Find a group representative by following parents to the root, shortening the path on the way.',
      'To merge two groups, link the smaller root to the larger root and update its size.',
      'If the roots already match, the vertices are already connected.',
    ],
    example:
      'Union 0 with 1, then 1 with 2. A union of 0 with 2 now returns false because they share a root.',
    code: `class UnionFind {
  private parent: number[];
  private size: number[];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array(n).fill(1);
  }

  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }

  union(a: number, b: number): boolean {
    let x = this.find(a);
    let y = this.find(b);
    if (x === y) return false;
    if (this.size[x] < this.size[y]) [x, y] = [y, x];
    this.parent[y] = x;
    this.size[x] += this.size[y];
    return true;
  }
}`,
    tip: 'Initialization takes O(n). Each operation costs at most O(log n), with near-constant amortized time from path shortening and union by size.',
  },
  kruskal: {
    steps: [
      'Start with V isolated vertices and sort the undirected edges by ascending weight.',
      'For each edge, find the component of each endpoint.',
      'If the components differ, merge them and add the edge weight to the total.',
      'A spanning tree on V vertices needs exactly V − 1 accepted edges.',
    ],
    example:
      'For edges AB = 1, BC = 2, AC = 3 and CD = 5, accept AB and BC. Skip AC because it forms a cycle. Add CD for a total of 8.',
    code: `type Edge = [a: number, b: number, weight: number];

function kruskal(n: number, edges: Edge[]): number | null {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = Array<number>(n).fill(1);
  function root(x: number): number {
    while (parent[x] !== x) x = parent[x];
    return x;
  }

  let cost = 0;
  let groups = n;
  for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) {
    let x = root(u);
    let y = root(v);
    if (x === y) continue;
    if (size[x] < size[y]) [x, y] = [y, x];
    parent[y] = x;
    size[x] += size[y];
    cost += w;
    groups--;
  }
  return groups <= 1 ? cost : null;
}`,
    tip: 'The implementation returns null for disconnected graphs. To compute the cost of a minimum spanning forest instead, return the accumulated cost in every case.',
  },
  prim: {
    steps: [
      'Start at a vertex with connection cost zero and mark all others as unreachable.',
      'Pick the unvisited vertex with the cheapest connection to the current tree.',
      'Add its connection cost and update each remaining vertex with the cheapest incident edge seen.',
      'Report failure if no remaining vertex is reachable.',
    ],
    example:
      'Starting at A with AB = 5, AC = 2 and BC = 1, add C first. C lowers the cost to connect B from 5 to 1. The total is 3.',
    code: `function prim(weights: number[][]): number | null {
  const n = weights.length;
  const best = Array<number>(n).fill(Infinity);
  const used = Array<boolean>(n).fill(false);
  best[0] = 0;
  let total = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (u === -1 || best[i] < best[u])) u = i;
    }
    if (best[u] === Infinity) return null;
    used[u] = true;
    total += best[u];
    for (let v = 0; v < n; v++) {
      best[v] = Math.min(best[v], weights[u][v]);
    }
  }
  return total;
}`,
    tip: 'Use a symmetric weight matrix with infinity for missing edges. Each priority is the cost of one edge connecting to the tree. Dijkstra’s priorities measure a full path from the source.',
  },
} satisfies Record<(typeof graphs)[number]['id'], LessonDetails>;
