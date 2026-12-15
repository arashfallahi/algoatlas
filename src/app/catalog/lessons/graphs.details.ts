import type { LessonDetails } from '../lesson';
import type { graphs } from './graphs';

export const details = {
  'breadth-first-search': {
    intuition:
      'Choose breadth-first search for minimum hops through an unweighted network. The queue visits vertices in order of increasing distance. When a vertex is first discovered, every shorter route would already have reached it from an earlier layer.',
    analysis:
      'With V vertices and E directed adjacency entries, initializing distances takes O(V) time and scanning reachable neighbors costs at most O(E). Each reachable vertex is enqueued once, so the queue and distance array use O(V) space.',
    challenge:
      'Add an isolated vertex 4 and a back edge from 3 to 0. Check that the search terminates despite the cycle and returns [0, 1, 1, 2, −1].',
    sample: `bfs([[1, 2], [3], [], []], 0)`,
    benchmark: `(n: number) => {
  const graph = Array.from({ length: n }, (_, i) =>
    [i + 1, i + 2].filter(v => v < n)
  );
  return () => bfs(graph, 0);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A graph of n vertices with edges to the next one and two vertices when available. Starting at 0 reaches every vertex, with about 2n edges.',
    model: (n) => n,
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
    tips: [
      'Mark vertices when adding them to the queue to prevent duplicate work. Minimum hops also minimizes cost when every edge has the same positive weight.',
      'To recover a shortest path, save the vertex that first discovered each neighbor. Follow those links back from the target and reverse the path.',
      'For distances to the nearest source in an undirected graph, enqueue every source at distance zero before processing the first one.',
    ],
  },
  'depth-first-search': {
    intuition:
      'Use depth-first search to test reachability or explore a connected region. Each call claims its vertex before following outgoing edges, so a cycle cannot restart work on an active path. Returning from a call means every edge out of that vertex has been examined.',
    analysis:
      'In an adjacency list with V vertices and E edge entries, initialization and the full traversal cost O(V + E). The seen array uses O(V) space and the recursion stack can reach V calls on a chain. The output also holds up to V vertices.',
    challenge:
      'Reverse the neighbor order of vertex 0 to [2, 1]. Check that the traversal becomes [0, 2, 1, 3] and still visits each vertex once.',
    sample: `dfs([[1, 2], [3], [], [0]], 0)`,
    benchmark: `(n: number) => {
  const graph = Array.from({ length: n }, (_, i) =>
    [i + 1, i + 2].filter(v => v < n)
  );
  return () => dfs(graph, 0);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    scenario:
      'A graph of n vertices with forward edges to the next one and two vertices. Following the first edge at every step creates a path of depth n.',
    model: (n) => n,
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
    tips: [
      'To cover a disconnected graph, start another traversal from every still-unseen vertex. Deep graphs may require an explicit stack.',
      'For directed cycle detection, distinguish active calls from completed ones. An edge back to an active ancestor closes a cycle.',
      'To reproduce the recursive visit order iteratively, store each vertex with its next neighbor index. Resume there when a child finishes.',
    ],
  },
  'topological-sort': {
    intuition:
      'Use a topological ordering for jobs that depend on earlier jobs. The incoming count always equals the number of prerequisites still waiting. A zero count makes a job safe to emit. If work remains when the queue empties, following the unresolved prerequisites eventually repeats a vertex and exposes a cycle.',
    analysis:
      'Counting and removing incoming edges each take O(E) work across E edges. Scanning V vertices and appending each at most once gives O(V + E) time. Counts and the queue, reused as the answer, occupy O(V) space.',
    challenge:
      'Add an edge from D back to A by changing the last adjacency list to [0]. With A, C and D waiting on one another, the function should return null.',
    sample: `topologicalSort([[2], [2], [3], []])`,
    benchmark: `(n: number) => {
  const graph = Array.from({ length: n }, (_, i) =>
    [i + 1, i + 2].filter(v => v < n)
  );
  return () => topologicalSort(graph);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'Each of n jobs depends on up to two earlier jobs, so the edge count grows linearly and every job can finish.',
    model: (n) => n,
    steps: [
      'Count the incoming edges of every vertex in the directed graph.',
      'Queue vertices with zero incoming edges. Each is ready to run.',
      'Process queued vertices in order, reducing the incoming count of each neighbor and queuing it when ready.',
      'If fewer than V vertices were processed, a cycle prevents a complete ordering.',
    ],
    example:
      'For A → C, B → C and C → D, process A and B in either order. Only then can C run, followed by D. The sample numbers A through D from 0 to 3 and returns [0, 1, 2, 3].',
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
    tips: [
      'In Kahn’s algorithm, multiple ready vertices imply multiple valid orders whenever the graph is acyclic.',
      'An unfinished job can depend on a cycle without belonging to it. In A → B → A with B → C, all three remain blocked.',
      'For the alphabetically first valid schedule, use a min-heap of ready jobs. A newly ready job can precede one already waiting.',
    ],
  },
  dijkstra: {
    intuition:
      'Use Dijkstra’s algorithm for minimum-cost routes with nonnegative edge weights. The unvisited vertex with the smallest tentative distance cannot be improved through any other unvisited vertex. This makes its distance permanent and lets its outgoing edges offer valid new routes.',
    analysis:
      'The implementation scans all V vertices for the next candidate up to V times, then checks each of E edges at most once. Total time is O(V² + E). The settled flags and distances need O(V) space beyond the adjacency lists.',
    challenge:
      'Raise the cost of C → B from 3 to 8. The direct route from A should win, giving distances [0, 9, 2].',
    sample: `dijkstra([[[1, 9], [2, 2]], [], [[1, 3]]], 0)`,
    benchmark: `(n: number) => {
  const graph = Array.from({ length: n }, (_, i): Edge[] =>
    i + 1 < n ? [[i + 1, 1]] : []
  );
  return () => dijkstra(graph, 0);
}`,
    sizes: [16, 32, 48, 64, 80, 96],
    scenario:
      'A chain of n vertices and n − 1 unit-weight edges. Selecting each next vertex by scanning the full array dominates the cost.',
    model: (n) => n * n,
    steps: [
      'Set the source distance to zero and all others to infinity.',
      'Choose the unvisited vertex with the smallest finite distance. Its distance is now final.',
      'Try reaching each neighbor through this vertex and keep any shorter distance.',
      'Repeat until no reachable vertices remain unvisited.',
    ],
    example:
      'With A → B costing 9, A → C costing 2 and C → B costing 3, settle C before B. Going through C lowers B from 9 to 5. The distances in vertex order A, B, C are [0, 5, 2].',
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
    tips: [
      'This version scans the vertices to choose the next one. An indexed binary heap reduces the bound to O((V + E) log V) on sparse graphs.',
      'For a single destination, stop when you settle it. In the example, stopping when B first receives a cost would return 9 instead of 5.',
      'To reconstruct a route, update the predecessor whenever a distance strictly improves. Equal-cost updates on zero-weight cycles can create loops in those links.',
    ],
  },
  'bellman-ford': {
    intuition:
      'Choose Bellman–Ford when a route can include negative edge weights. After each full pass, paths using up to that many edges have had a chance to improve the distances. A shortest path without a negative cycle needs at most V − 1 edges, so another improvement exposes a reachable negative cycle.',
    analysis:
      'Initializing V distances takes O(V) time. Up to V − 1 passes and one cycle check scan E edges each, for O(V + VE) time and O(V) distance storage. A pass without an update stops the search early.',
    challenge:
      'Add B → C with weight 1 to the example. Together with C → B at −6, the reachable cycle costs −5 per trip and should produce null.',
    sample: `bellmanFord(3, [[0, 1, 5], [0, 2, 8], [2, 1, -6]], 0)`,
    benchmark: `(n: number) => {
  const edges = Array.from({ length: n - 1 }, (_, i): Edge =>
    [n - 2 - i, n - 1 - i, 1]
  );
  return () => bellmanFord(n, edges, 0);
}`,
    sizes: [16, 32, 48, 64, 80, 96],
    scenario:
      'A chain of n vertices with its n − 1 edges listed in reverse order. Each pass reaches only one new vertex, forcing all passes.',
    model: (n) => n * n,
    steps: [
      'Initialize the source distance to zero and the rest to infinity.',
      'Scan every directed edge and improve its destination distance if going through its source is cheaper.',
      'Repeat at most V − 1 times, the maximum edge count on a simple path.',
      'If a further improvement is possible, report a reachable negative cycle.',
    ],
    example:
      'With edges A → B costing 5, A → C costing 8 and C → B costing −6, the route through C lowers B to 2. The distances in vertex order A, B, C are [0, 2, 8].',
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
    tips: [
      'An unreachable negative cycle leaves the source’s distances unchanged. Returning early after an unchanged pass avoids unnecessary work.',
      'Edge order affects the number of passes. On a chain, scanning from the source can propagate all distances in one pass, while scanning backward advances one edge per pass.',
      'To find a negative cycle anywhere in the graph, add a new source with a zero-cost edge to every original vertex.',
    ],
  },
  'floyd-warshall': {
    intuition:
      'Use this algorithm when many shortest-path queries share a small weighted graph. After processing vertex k, each distance is optimal among paths whose intermediate vertices come from 0 through k, provided there is no negative cycle. Such a path either skips k or splits there into two previously solved paths.',
    analysis:
      'Each of V choices of intermediate vertex updates V² ordered pairs, so time is O(V³). Copying the input matrix preserves it and uses O(V²) additional storage. Updates reuse this copy instead of storing a table per pass.',
    challenge:
      'Add a return edge C → A with weight −8. The cycle A → B → C → A now costs −1. Expect null from the diagonal check.',
    sample: `floydWarshall([
  [0, 3, 10],
  [Infinity, 0, 4],
  [Infinity, Infinity, 0],
])?.[0][2] ?? null`,
    benchmark: `(n: number) => {
  const weights = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => i === j ? 0 : (i * 3 + j * 7) % 17 + 1)
  );
  return () => floydWarshall(weights)?.[0][n - 1];
}`,
    sizes: [4, 8, 12, 16, 20, 24],
    scenario:
      'A complete directed graph with n vertices and positive edge weights. The algorithm examines every ordered pair for each possible intermediate vertex.',
    model: (n) => n ** 3,
    steps: [
      'Use a square weight matrix. Set missing edges to infinity. On the diagonal use zero for the empty path, keeping any negative self-loop instead.',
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
    tips: [
      'Keep k in the outer loop. Each pass builds on paths already allowed to use all preceding intermediate vertices. Preserve any negative self-loop on the input diagonal.',
      'When converting an edge list into the matrix, keep the cheapest parallel edge for each ordered pair. Input order should never decide the cost.',
      'To recover routes, keep a second matrix of first hops. When going through k improves i → j, copy the first hop of i → k.',
    ],
  },
  'union-find': {
    intuition:
      'Choose union-find for repeated connectivity queries as undirected edges arrive. Two elements belong together exactly when their parent paths end at the same root. Linking one root to another merges those components, while pointing a node to its grandparent shortens the route without changing membership.',
    analysis:
      'Creating the parent and size arrays costs O(n) time and space for n elements. When a smaller root becomes a child, its new group has at least twice as many members. This limits depth and individual operations to O(log n) worst-case time. Repeated queries benefit from path shortening and use O(1) extra space each.',
    challenge:
      'Remove the call to union(1, 2). Predict the roots of 0 and 3 before the last union, then check that union(0, 3) returns true.',
    sample: `(() => {
  const sets = new UnionFind(4);
  sets.union(0, 1);
  sets.union(2, 3);
  sets.union(1, 2);
  return sets.union(0, 3);
})()`,
    benchmark: `(n: number) => {
  const sets = new UnionFind(n);
  for (let width = 1; width < n; width *= 2) {
    for (let i = 0; i < n; i += width * 2) {
      sets.union(i, i + width);
    }
  }
  return () => sets.find(n - 1);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'Build n elements into equal-size groups before timing. The first lookup of the deepest leaf follows a logarithmic path before repeated lookups can shorten it.',
    model: (n) => Math.log2(n),
    steps: [
      'Give each vertex its own group by making it its own parent.',
      'Find a group representative by following parents to the root, shortening the path on the way.',
      'To merge two groups, link the smaller root to the larger root and update its size.',
      'If the roots already match, the vertices are already connected.',
    ],
    example:
      'Union 0 with 1 and 2 with 3. Joining 1 and 2 then links root 2 to root 0. Calling union(0, 3) shortens the path 3 → 2 → 0 to 3 → 0 and returns false because the roots already match.',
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
    tips: [
      'Initialization takes O(n). Each operation costs at most O(log n), with near-constant amortized time from path shortening and union by size.',
      'To count components, start at n and subtract one only when union returns true. Repeated edges then leave the count unchanged.',
      'Read the size at find(x). Once a root becomes a child, its old size entry can be stale.',
    ],
  },
  kruskal: {
    intuition:
      'Choose Kruskal’s algorithm for a sparse undirected graph given as an edge list. The accepted edges form a forest. The next cheapest edge joining two components is safe. Adding it to a spanning tree that already contains the forest but lacks this edge creates a cycle. Another edge on that cycle leaves the same component and costs at least as much. Removing that edge preserves the forest and cannot increase the tree cost.',
    analysis:
      'Initializing V vertices costs O(V). Sorting E copied edges costs O(E log E), and union by size keeps root searches logarithmic in the size of each connected component, which has at most E + 1 vertices. The total is O(V + E log E) time and O(V + E) space for groups and edges.',
    challenge:
      'Remove edge CD but keep all four vertices. The algorithm can connect A, B and C only, so it should return null.',
    sample: `kruskal(4, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 5]])`,
    benchmark: `(n: number) => {
  const edges: Edge[] = [];
  for (let i = 1; i < n; i++) {
    edges.push([i - 1, i, (i * 73) % 251 + 1]);
    if (i > 1) edges.push([i - 2, i, (i * 47) % 241 + 1]);
  }
  return () => kruskal(n, edges);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    scenario:
      'A connected graph of n vertices with a chain plus short extra edges. About 2n unsorted edges make the sorting bound proportional to n log n.',
    model: (n) => n * Math.log2(n),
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
    tips: [
      'The implementation returns null for disconnected graphs. To compute the cost of a minimum spanning forest instead, return the accumulated cost in every case.',
      'Stop as soon as the component count reaches one. Every remaining edge would connect vertices already in the same tree.',
      'Equal weights can give several optimal trees. In a triangle of unit edges, any two edges give the same total cost.',
    ],
  },
  prim: {
    intuition:
      'Choose Prim’s algorithm for a dense undirected graph with a weight matrix. For each outside vertex, remember its cheapest edge into the growing tree. Adding the cheapest of these to a spanning tree that lacks it creates a cycle. That cycle must cross the boundary again. Removing that other crossing keeps the graph connected without increasing the cost.',
    analysis:
      'For V vertices, each of V rounds scans V candidates and then V matrix entries, so time is O(V²). The best costs and visited flags take O(V) additional space. The input matrix already occupies O(V²).',
    challenge:
      'Set both directions of edge BC to infinity in the sample. With only AB and AC available, the cost rises to 7.',
    sample: `prim([[0, 5, 2], [5, 0, 1], [2, 1, 0]])`,
    benchmark: `(n: number) => {
  const weights = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Math.abs(i - j))
  );
  return () => prim(weights);
}`,
    sizes: [12, 24, 36, 48, 60, 72],
    scenario:
      'A complete undirected graph of n vertices with weights given by index distance. Every round scans a full row.',
    model: (n) => n * n,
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
      if (!used[v]) best[v] = Math.min(best[v], weights[u][v]);
    }
  }
  return total;
}`,
    tips: [
      'Use a symmetric weight matrix with infinity for missing edges. Each priority is the cost of one edge connecting to the tree. Dijkstra’s priorities measure a full path from the source.',
      'To return the actual tree, record which inside vertex offered each improved cost. Commit that edge only when its outside endpoint joins.',
      'Negative weights are valid here. Even a negative edge must cross from the current tree to an outside vertex to be eligible.',
    ],
  },
} satisfies Record<(typeof graphs)[number]['id'], LessonDetails>;
