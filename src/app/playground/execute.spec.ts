import { beforeAll, describe, expect, it } from 'vitest';
import variant from '@jitl/quickjs-singlefile-browser-release-sync';
import { newQuickJSWASMModuleFromVariant, type QuickJSWASMModule } from 'quickjs-emscripten-core';
import { entries, loadDetails } from '../catalog/catalog';
import type { Program, RunResult } from './program';
import { execute } from './execute';

let engine: QuickJSWASMModule;
beforeAll(async () => {
  engine = await newQuickJSWASMModuleFromVariant(variant);
});
function run(program: Program) {
  const events: RunResult[] = [];
  execute(engine, program, (event) => events.push(event));
  return events;
}

function measurements(result: RunResult) {
  // Keep the guest's diagnostic in the failure report, including any deadline violation.
  if (result.kind === 'error') throw new Error(`${result.section} failed (${result.text})`);
  if (result.kind !== 'measurements') throw new Error('Missing measurements');
  return result.values;
}

// Independent answers for the worked examples, in curriculum order. Check the
// actual printed result so a successful run with a wrong answer also fails.
const answers: Record<string, unknown> = {
  'bubble-sort': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  'selection-sort': [2, 3, 5, 7],
  'insertion-sort': [2, 4, 5, 8],
  'merge-sort': [1, 2, 3, 4],
  'quick-sort': [1, 2, 3, 4],
  'heap-sort': [1, 2, 3, 4],
  'counting-sort': [-1, 0, 2, 2],
  'radix-sort': [11, 12, 21],

  'linear-search': 1,
  'binary-search': 3,
  'lower-bound': 1,
  'upper-bound': 3,
  'rotated-search': 1,
  'peak-finding': 2,
  'binary-search-on-answer': 5,
  quickselect: 3,

  'two-pointers': [1, 2],
  'sliding-window': 8,
  'prefix-sum': 9,
  'two-sum': [1, 2],
  kadane: 5,
  'dutch-national-flag': [0, 1, 2],
  'merge-intervals': [[1, 7]],
  'product-except-self': [12, 8, 6],
  'rotate-array': [4, 5, 1, 2, 3],
  'majority-vote': 3,

  palindrome: true,
  'anagram-check': true,
  'longest-unique-substring': 2,
  'longest-common-prefix': 'fl',
  'group-anagrams': [['eat', 'tea'], ['tan']],
  'expand-around-center': 'bb',
  kmp: 2,
  'rabin-karp': 3,

  'reverse-list': [3, 2, 1],
  'middle-node': 3,
  'cycle-detection': true,
  'cycle-entry': 2,
  'merge-sorted-lists': [1, 2, 3, 4],
  'remove-nth-from-end': [1, 2, 4],
  'list-intersection': true,
  'reorder-list': [1, 5, 2, 4, 3],
  'lru-cache': { first: 10, evicted: true },

  'valid-parentheses': false,
  'min-stack': [2, 5],
  'queue-via-stacks': [1, 2, 3],
  'postfix-evaluation': 10,
  'next-greater-element': [4, 4, -1, -1],
  'daily-temperatures': [2, 1, 0, 0],
  'sliding-window-maximum': [4, 3],
  'largest-histogram-rectangle': 10,
  'simplify-path': '/a/c',

  'preorder-traversal': [4, 2, 1, 3, 6, 5, 7],
  'inorder-traversal': [1, 2, 3, 4, 5, 6, 7],
  'postorder-traversal': [1, 3, 2, 5, 7, 6, 4],
  'level-order-traversal': [[4], [2, 6], [1, 3, 5, 7]],
  'tree-depth': 3,
  'bst-lookup': { value: 7, left: null, right: null },
  'validate-bst': false,
  'lowest-common-ancestor': 2,
  'heap-insertion': [1, 2, 6, 5],
  'trie-insertion': false,

  'breadth-first-search': [0, 1, 1, 2],
  'depth-first-search': [0, 1, 3, 2],
  'topological-sort': [0, 1, 2, 3],
  dijkstra: [0, 5, 2],
  'bellman-ford': [0, 2, 8],
  'floyd-warshall': 7,
  'union-find': false,
  kruskal: 8,
  prim: 3,

  fibonacci: 3,
  'climbing-stairs': 5,
  'house-robber': 12,
  'coin-change': 2,
  knapsack: 7,
  'longest-increasing-subsequence': 3,
  'longest-common-subsequence': 3,
  'edit-distance': 2,

  'interval-scheduling': [
    [2, 3],
    [3, 5],
  ],
  'huffman-coding': 17,
  'jump-game': true,
  'gas-station': 1,
  'fractional-knapsack': 240,
  'assign-cookies': 2,

  subsets: [[], [2], [1], [1, 2]],
  permutations: [
    [1, 2, 3],
    [1, 3, 2],
    [2, 1, 3],
    [2, 3, 1],
    [3, 2, 1],
    [3, 1, 2],
  ],
  'combination-sum': [[2, 2, 3], [7]],
  'n-queens': 2,
  'word-search': true,
  sudoku: [5, 3, 4, 6, 7, 8, 9, 1, 2],

  'euclidean-gcd': 6,
  'sieve-of-eratosthenes': [2, 3, 5, 7, 11, 13],
  'fast-exponentiation': 243,
  'prime-factorization': [2, 2, 3, 7],
  'count-set-bits': 2,
  'power-of-two': true,
  'single-number': 4,
  'missing-number': 2,
  'reverse-bits': 3221225472,
};

describe('Playground runtime', () => {
  it('has a checked answer for every lesson', () => {
    expect(Object.keys(answers).sort()).toEqual(entries.map(({ id }) => id).sort());
  });

  it('counts the character checks on every colliding Rabin–Karp window', async () => {
    const details = await loadDetails('rabin-karp');
    const [, benchmark] = run(details);
    // One function entry, m initialization iterations, then one window visit
    // and m - 2 successful comparisons before the mismatch in each window.
    const expected = details.sizes.map((n) => {
      const m = n / 2;
      return 1 + m + (n - m + 1) * (1 + m - 2);
    });
    expect(measurements(benchmark).map((point) => point.steps)).toEqual(expected);
  });

  it.each(entries)('runs the $id example and all six sizes', async ({ id }) => {
    const details = await loadDetails(id);
    const [sample, benchmark] = run(details);
    const answer = answers[id];
    expect(sample).toEqual({
      kind: 'output',
      text: typeof answer === 'string' ? answer : JSON.stringify(answer),
    });
    const values = measurements(benchmark);
    expect(values.map((point) => point.n)).toEqual(details.sizes);
    for (const point of values) {
      expect(point.steps).toBeGreaterThan(0);
      expect(Number.isFinite(point.ms)).toBe(true);
      expect(point.ms).toBeGreaterThanOrEqual(0);
    }
  });

  it('updates results and the step curve for edited TypeScript, excluding input generation', () => {
    const source = {
      code: 'function total(a:number[]){ let sum=0; for(const x of a) sum+=x; return sum; }',
      sample: 'total([3,5])',
      benchmark: '(n:number)=>{const a=Array.from({length:n},()=>1);return ()=>total(a)}',
      sizes: [4, 8],
    };
    expect(run(source)).toMatchObject([
      { kind: 'output', text: '8' },
      { kind: 'measurements', values: [{ steps: 5 }, { steps: 9 }] },
    ]);
    expect(run({ ...source, code: 'const total=(a:number[])=>a.length' })).toMatchObject([
      { kind: 'output', text: '2' },
      { kind: 'measurements', values: [{ steps: 1 }, { steps: 1 }] },
    ]);
  });
  it('isolates the guest and captures log lines', () => {
    const [out] = run({
      code: 'console.log(typeof document,typeof fetch,typeof localStorage,typeof process)',
      sample: '42',
      benchmark: 'n=>()=>n',
      sizes: [4],
    });
    expect(out).toEqual({ kind: 'output', text: 'undefined undefined undefined undefined\n42' });
  });

  it('prints collections, cycles and special numeric values without losing the example', () => {
    const [output] = run({
      code: `
        const node: { next?: unknown } = {};
        node.next = node;
        const counts = new Map([['a', 2n]]);
        const values = new Set([Infinity, -Infinity, NaN]);
      `,
      sample: '({ node, counts, values })',
      benchmark: '() => () => {}',
      sizes: [],
    });
    expect(output).toEqual({
      kind: 'output',
      text: JSON.stringify({
        node: { next: '[Repeated reference]' },
        counts: [['a', '2n']],
        values: ['Infinity', '-Infinity', 'NaN'],
      }),
    });
  });

  it('prepares fresh mutable inputs without counting setup work from the implementation', () => {
    const events = run({
      code: `
        function prepare(n: number) {
          return Array.from({ length: n }, (_, i) => i);
        }
        function consume(items: number[]) {
          if (!items.length) throw Error('Input already consumed');
          let sum = 0;
          while (items.length) sum += items.pop()!;
          return sum;
        }
      `,
      sample: 'consume(prepare(4))',
      benchmark: '(n: number) => { const items = prepare(n); return () => consume(items); }',
      sizes: [2, 4],
    });
    // The counted call contains one function entry and one iteration per item.
    expect(events).toMatchObject([
      { kind: 'output', text: '6' },
      {
        kind: 'measurements',
        values: [
          { n: 2, steps: 3 },
          { n: 4, steps: 5 },
        ],
      },
    ]);
  });

  it('reports sample and benchmark errors separately', () => {
    const events = run({ code: '', sample: 'missing()', benchmark: 'n=>n', sizes: [1] });
    expect(events).toMatchObject([
      { kind: 'error', section: 'Example', text: expect.stringContaining('missing') },
      { kind: 'error', section: 'Benchmark', text: expect.stringContaining('return a function') },
    ]);
  });

  it('rejects asynchronous results independently in the example and benchmark', () => {
    const events = run({
      code: 'async function later(n: number) { return n; }',
      sample: 'later(3)',
      benchmark: '(n: number) => () => later(n)',
      sizes: [1],
    });
    expect(events).toMatchObject([
      { kind: 'error', section: 'Example', text: expect.stringContaining('synchronous') },
      { kind: 'error', section: 'Benchmark', text: expect.stringContaining('synchronous') },
    ]);
  });

  it('stops before evaluating the example when the implementation exceeds the editor limit', () => {
    const events = run({
      code: ' '.repeat(50_001),
      sample: '42',
      benchmark: 'n => () => n',
      sizes: [1],
    });
    expect(events).toEqual([
      { kind: 'error', section: 'Implementation', text: expect.stringContaining('50,000') },
    ]);
  });

  it('bounds displayed output without truncating the benchmark run', () => {
    const events = run({
      code: '',
      sample: '"a".repeat(8001)',
      benchmark: 'n => () => n',
      sizes: [2, 4],
    });
    expect(events).toMatchObject([
      { kind: 'output', text: 'a'.repeat(8000) + '…' },
      { kind: 'measurements', values: [{ n: 2 }, { n: 4 }] },
    ]);
  });

  it('interrupts runaway examples and still profiles a valid benchmark', () => {
    const events = run({
      code: '',
      sample: '(()=>{while(true){}})()',
      benchmark: 'n=>()=>n',
      sizes: [4],
    });
    expect(events).toMatchObject([
      { kind: 'error', section: 'Example', text: expect.stringContaining('Time limit') },
      { kind: 'measurements' },
    ]);
  });
});
