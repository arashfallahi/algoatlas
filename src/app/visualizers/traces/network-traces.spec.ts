import { describe, expect, it } from 'vitest';
import { runExample } from '../../playground/example-testing';
import { traces as graphs } from './graphs';
import { traces as lists } from './linked-lists';
import { traces as trees } from './trees';
import type { Frame } from '../trace';

function values(step: Frame, label: string) {
  const view = step.views.find((view) => view.kind === 'row' && view.label === label);
  if (!view || view.kind !== 'row') throw new Error(`Missing row ${label}`);
  return view.values;
}

describe('Graph traces', () => {
  it('distinguishes minimum hops from depth-first discovery order and skips a cycle', () => {
    const bfs = graphs['breadth-first-search']();
    expect(values(bfs[0], 'Queue')).toEqual([0]);
    expect(values(bfs.at(-1)!, 'Hops from 0')).toEqual([0, 1, 1, 2]);
    const dfs = graphs['depth-first-search']();
    expect(dfs.some((step) => step.message.includes('Skip 3 → 0'))).toBe(true);
    expect(values(dfs.at(-1)!, 'Visit order')).toEqual([0, 1, 3, 2]);
  });
  it('runs C only after both prerequisites are cleared', () => {
    const frames = graphs['topological-sort']();
    expect(values(frames[0], 'Prerequisites')).toEqual([0, 0, 2, 1]);
    expect(
      values(
        frames.find((step) => values(step, 'Order').includes('C'))!,
        'Prerequisites',
      ),
    ).toEqual([0, 0, 0, 1]);
    expect(values(frames.at(-1)!, 'Order')).toEqual(['A', 'B', 'C', 'D']);
  });
  it('improves a tentative distance through C before settling B', () => {
    const frames = graphs.dijkstra();
    expect(frames.map((f) => values(f, 'A · B · C'))).toContainEqual([0, 9, 2]);
    expect(values(frames.at(-1)!, 'Settled')).toEqual(['A', 'C', 'B']);
    expect(values(frames.at(-1)!, 'A · B · C')).toEqual([0, 5, 2]);
  });
  it('relaxes a negative edge and stops when a pass makes no change', () => {
    const frames = graphs['bellman-ford']();
    expect(frames.map((step) => values(step, 'A · B · C'))).toContainEqual([0, 5, 8]);
    for (const step of frames.slice(-4)) expect(values(step, 'A · B · C')).toEqual([0, 2, 8]);
  });
  it('lowers the A to C matrix cell only when B becomes an intermediate vertex', () => {
    const frames = graphs['floyd-warshall']();
    const costs = frames.map((step) => step.views.find((v) => v.kind === 'grid')!.values[1][3]);
    expect(costs).toEqual([10, 10, 7, 7, 7]);
  });
  it('compresses the path from 3 to the root', () => {
    const union = graphs['union-find']();
    expect(values(union[3], 'Parent')).toEqual([0, 0, 0, 2]);
    expect(values(union.at(-1)!, 'Parent')).toEqual([0, 0, 0, 0]);
    for (const step of union) {
      const parents = values(step, 'Parent');
      expect(step.views[0]).toMatchObject({
        kind: 'graph',
        directed: true,
        edges: parents.flatMap((p, i) => (i === p ? [] : [[i, p]])),
      });
    }
  });
  it('skips cycle edges and counts each spanning-tree edge once', () => {
    const mst = graphs.kruskal().at(-1)!;
    expect(values(mst, 'Tree edges')).toEqual(['AB', 'BC', 'CD']);
    expect(values(mst, 'Cost')).toEqual([8]);
    const prim = graphs.prim().at(-1)!;
    expect(values(prim, 'Tree cost')).toEqual([3]);
    expect(values(prim, 'A · B · C')).toEqual([0, 1, 2]);
    expect(prim.views[0]).toMatchObject({
      highlight: [
        [0, 2],
        [2, 1],
      ],
    });
  });
});

describe('Tree traces', () => {
  it.each([
    ['preorder-traversal', [4, 2, 1, 3, 6, 5, 7]],
    ['inorder-traversal', [1, 2, 3, 4, 5, 6, 7]],
    ['postorder-traversal', [1, 3, 2, 5, 7, 6, 4]],
    ['level-order-traversal', [4, 2, 6, 1, 3, 5, 7]],
  ] as const)('shows %s on the same balanced tree', (id, order) => {
    expect(values(trees[id]().at(-1)!, 'Visit order')).toEqual(order);
  });
  it('retains the lower bound inherited from an ancestor', () => {
    const result = trees['validate-bst']().at(-1)!;
    expect(values(result, 'Low · High')).toEqual([10, 15]);
    const tree = result.views[0];
    if (tree.kind !== 'graph') throw new Error('Expected the invalid tree');
    expect(tree.active.map((i) => tree.nodes[i][0])).toEqual([7]);
    expect(result.message).toContain('invalid');
    expect(values(trees['bst-lookup']().at(-1)!, 'Search path')).toEqual([10, 5, 7]);
  });
  it('bubbles a new minimum up through both parents', () => {
    const frames = trees['heap-insertion']();
    expect(values(frames[0], 'Heap array')).toEqual([2, 5, 6]);
    expect(frames.map((step) => values(step, 'Heap array'))).toContainEqual([2, 1, 6, 5]);
    expect(values(frames.at(-1)!, 'Heap array')).toEqual([1, 2, 6, 5]);
  });
  it('computes subtree heights and propagates the first common ancestor to the root', () => {
    expect(values(trees['tree-depth']().at(-1)!, 'Heights 1–5')).toEqual([3, 2, 1, 1, 1]);
    expect(values(trees['lowest-common-ancestor']().at(-1)!, 'Returns 1–5')).toEqual([
      2,
      2,
      'null',
      4,
      5,
    ]);
  });
  it('shares the trie prefix without accepting it as a word', () => {
    const result = trees['trie-insertion']().at(-1)!;
    expect(result.views[0]).toMatchObject({
      kind: 'graph',
      active: [2],
      done: [3, 4],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [2, 4],
      ],
    });
    expect(values(result, 'Words')).toEqual(['car', 'cat']);
    expect(result.message).toContain('false');
  });
});

describe('Linked-list traces', () => {
  it('changes each link in turn and retains the original snapshot', () => {
    const frames = lists['reverse-list']();
    expect(frames[0].views[0]).toMatchObject({
      kind: 'graph',
      edges: [
        [0, 1],
        [1, 2],
      ],
    });
    expect(frames.at(-1)!.views[0]).toMatchObject({
      kind: 'graph',
      edges: [
        [1, 0],
        [2, 1],
      ],
    });
    expect(values(frames.at(-1)!, 'Reversed')).toEqual([3, 2, 1]);
  });
  it('distinguishes the first meeting point from the loop entry', () => {
    expect(values(lists['cycle-detection']().at(-1)!, 'Slow · Fast')).toEqual([4, 4]);
    expect(values(lists['cycle-entry']().at(-1)!, 'Start · Slow')).toEqual([2, 2]);
    expect(values(lists['middle-node']().at(-1)!, 'Slow · Fast')).toEqual([3, 'null']);
    expect(values(lists['list-intersection']().at(-1)!, 'P · Q')).toEqual(['X', 'X']);
  });
  it('merges, interleaves and bypasses the intended nodes', () => {
    expect(values(lists['merge-sorted-lists']().at(-1)!, 'Merged')).toEqual([1, 2, 3, 4]);
    expect(values(lists['reorder-list']().at(-1)!, 'Front')).toEqual([1, 5, 2, 4, 3]);
    expect(values(lists['remove-nth-from-end']().at(-1)!, 'Result')).toEqual([1, 2, 4]);
  });
  it('promotes a recently read cache entry before eviction', () => {
    const frames = lists['lru-cache']();
    expect(values(frames[2], 'Keys')).toEqual([2, 1]);
    expect(values(frames[3], 'Keys')).toEqual([1, 2]);
    const beforeEviction = frames.at(-3)!;
    expect(values(beforeEviction, 'Keys')).toEqual([3, 1, 2]);
    const list = beforeEviction.views[0];
    if (list.kind !== 'graph') throw new Error('Expected a doubly linked list');
    expect(list.active.map((i) => list.nodes[i][0])).toEqual([2]);
    expect(frames.at(-2)!.views[0].active).toEqual([]);
    expect(values(frames.at(-1)!, 'Keys')).toEqual([3, 1]);
    expect(values(frames.at(-1)!, 'Values')).toEqual([30, 10]);
  });
});

describe('Network playground edge cases', () => {
  it('distinguishes reachable and unreachable negative cycles', async () => {
    const result = await runExample(
      'bellman-ford',
      `[
        bellmanFord(3, [[0, 1, 5], [0, 2, 8], [2, 1, -6], [1, 2, 1]], 0),
        bellmanFord(3, [[2, 1, -6], [1, 2, 1]], 0)
      ]`,
    );
    expect(JSON.parse(result)).toEqual([null, [0, 'Infinity', 'Infinity']]);
    expect(await runExample('floyd-warshall', 'floydWarshall([[-1]])')).toBe('null');
  });

  it('rejects disconnected graphs for spanning trees and cycles in prerequisites', async () => {
    expect(await runExample('prim', 'prim([[0, Infinity], [Infinity, 0]])')).toBe('null');
    expect(await runExample('kruskal', 'kruskal(3, [[0, 1, 1]])')).toBe('null');
    expect(await runExample('topological-sort', 'topologicalSort([[2], [2], [3], [0]])')).toBe(
      'null',
    );
  });

  it('checks strict ancestor bounds, even for a key equal to a grandparent', async () => {
    const result = await runExample(
      'validate-bst',
      `[7, 10, 12].map(value => valid({
        value: 10, left: null,
        right: { value: 15, left: { value, left: null, right: null }, right: null }
      }))`,
    );
    expect(JSON.parse(result)).toEqual([false, false, true]);
  });

  it('keeps the first head on ties and appends the remaining chain', async () => {
    const result = await runExample(
      'merge-sorted-lists',
      `(() => {
        const a = { value: 1, next: { value: 3, next: null } };
        const b = { value: 1, next: { value: 2, next: null } };
        const head = mergeLists(a, b);
        const values = [];
        for (let node = head; node; node = node.next) values.push(node.value);
        return [head === a, head.next === b, values];
      })()`,
    );
    expect(JSON.parse(result)).toEqual([true, true, [1, 1, 2, 3]]);
  });
});
