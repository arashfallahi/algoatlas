import type { trees } from '../../catalog/lessons/trees';
import { frame, graph, row, type Frame } from '../trace';

const left = (i: number) => i * 2 + 1;
const right = (i: number) => i * 2 + 2;
const parent = (i: number) => Math.floor((i - 1) / 2);

// Level-order indices keep node positions stable while heap values move.
function binaryTree(values: number[], active: number[] = [], done: number[] = []) {
  const nodes = values.map((value, i) => {
    const level = Math.floor(Math.log2(i + 1));
    const width = 2 ** level;
    const slot = i + 1 - width;
    return [value, ((slot + 0.5) * 100) / width, level * 50] as const;
  });
  return graph(
    nodes,
    values.slice(1).map((_, i) => [parent(i + 1), i + 1]),
    active,
    done,
  );
}

// Traverse the same tree four ways so the visit orders can be compared.
const example = [4, 2, 6, 1, 3, 5, 7];
function traversal(intro: string, workLabel: string, work: number[] = []) {
  const order: number[] = [];
  const values = (positions: number[]) => positions.map((i) => example[i]);
  const frames: Frame[] = [];
  const show = (message: string, active: number[] = []) => {
    frames.push(
      frame(
        message,
        binaryTree(example, active, order),
        row(workLabel, values(work)),
        row('Visit order', values(order)),
      ),
    );
  };
  show(intro, [0]);
  return {
    order,
    work,
    show,
    finish: (message = `The visit order is ${values(order).join(' → ')}.`) => {
      show(message);
      return frames;
    },
  };
}

function preorder() {
  const {
    order,
    work: stack,
    show,
    finish,
  } = traversal('Visit each parent before its left and right subtrees. Start at 4.', 'Stack', [0]);
  while (stack.length) {
    const i = stack.pop()!;
    order.push(i);
    show(`Pop ${example[i]} and add it to the visit order immediately.`, [i]);
    if (right(i) < example.length) stack.push(right(i));
    if (left(i) < example.length) {
      stack.push(left(i));
      show(
        `Push ${example[right(i)]} before ${example[left(i)]} so the left child comes off first.`,
        [right(i), left(i)],
      );
    }
  }
  return finish();
}

function inorder() {
  const {
    order,
    work: stack,
    show,
    finish,
  } = traversal(
    'Read the search tree in sorted order. Follow left children before recording each parent.',
    'Stack',
  );
  let i = 0;
  while (stack.length || i < example.length) {
    while (i < example.length) {
      stack.push(i);
      show(`Push ${example[i]} and check for a left child.`, [i]);
      i = left(i);
    }
    const next = stack.pop()!;
    order.push(next);
    show(`Pop and record ${example[next]}. Check its right subtree next.`, [next]);
    i = right(next);
  }
  return finish();
}

function postorder() {
  const {
    order,
    work: stack,
    show,
    finish,
  } = traversal(
    'Explore both children before their parent. The root 4 will be last.',
    'Call stack',
  );
  function visit(i: number) {
    if (i >= example.length) return;
    stack.push(i);
    show(
      left(i) < example.length
        ? `Wait to record ${example[i]} until both subtrees finish.`
        : `Node ${example[i]} is a leaf. Neither child needs a visit.`,
      [i],
    );
    visit(left(i));
    visit(right(i));
    stack.pop();
    order.push(i);
    show(
      `Record ${example[i]} and return to ${stack.length ? example[stack.at(-1)!] : 'the caller'}.`,
      [i],
    );
  }
  visit(0);
  return finish();
}

function levelOrder() {
  const {
    order,
    work: queue,
    show,
    finish,
  } = traversal(
    'Visit one level at a time, reading each row from left to right.',
    'Next level',
    [0],
  );
  const levels: string[] = [];
  while (queue.length) {
    const level = queue.splice(0);
    order.push(...level);
    const group = `[${level.map((i) => example[i]).join(', ')}]`;
    levels.push(group);
    show(`Record the entire level ${group} together.`, level);
    for (const i of level) {
      for (const child of [left(i), right(i)]) {
        if (child < example.length) queue.push(child);
      }
    }
    if (queue.length)
      show('Collect the children in left-to-right order for the next level.', queue);
  }
  return finish(`Return the values grouped by level as [${levels.join(', ')}].`);
}

function depth() {
  const values = [1, 2, 3, 4, 5];
  const heights: (number | string)[] = values.map(() => '·');
  const done: number[] = [];
  const record = (message: string, i: number) =>
    frame(message, binaryTree(values, [i], done), row('Heights 1–5', heights, [i], done));
  const frames = [record('Measure subtree heights in nodes. An empty child contributes 0.', 0)];
  function visit(i: number): number {
    if (i >= values.length) return 0;
    const a = visit(left(i));
    const b = visit(right(i));
    const result = 1 + Math.max(a, b);
    heights[i] = result;
    frames.push(
      record(
        `At ${values[i]}, include this node and the deeper child. 1 + max(${a}, ${b}) = ${result}.`,
        i,
      ),
    );
    done.push(i);
    return result;
  }
  const answer = visit(0);
  frames.push(record(`The maximum depth is ${answer} nodes. One longest path is 1 → 2 → 4.`, 0));
  return frames;
}

function lookup() {
  const values = [10, 5, 15, 2, 7];
  const target = 7;
  const path: number[] = [];
  const record = (message: string, i: number) =>
    frame(
      message,
      binaryTree(values, [i], path),
      row(
        'Search path',
        path.map((j) => values[j]),
      ),
    );
  const frames = [record('Find 7 in this search tree. Compare it with the root first.', 0)];
  let i = 0;
  while (i < values.length) {
    const current = values[i];
    path.push(i);
    if (target === current) {
      frames.push(
        record(`Found ${target} after visiting ${path.length} nodes. Return this node.`, i),
      );
      break;
    }
    const smaller = target < current;
    frames.push(
      record(
        `${target} ${smaller ? '<' : '>'} ${current}. Follow the ${smaller ? 'left' : 'right'} branch to ${values[smaller ? left(i) : right(i)]}.`,
        i,
      ),
    );
    i = smaller ? left(i) : right(i);
  }
  return frames;
}

function validate() {
  const values = [10, 5, 15, 2, 8, 7, 20];
  const done: number[] = [];
  const bound = (x: number) => (Number.isFinite(x) ? x : x < 0 ? '−∞' : '∞');
  const record = (message: string, i: number, low: number, high: number) =>
    frame(message, binaryTree(values, [i], done), row('Low · High', [bound(low), bound(high)]));
  const frames = [
    record(
      'Is this a valid search tree? Every value must stay strictly inside its inherited bounds.',
      0,
      -Infinity,
      Infinity,
    ),
  ];
  function check(i: number, low: number, high: number): boolean {
    if (i >= values.length) return true;
    const value = values[i];
    if (value <= low || value >= high) {
      frames.push(
        record(
          `${value} is in the right subtree of ${low}. It must exceed ${low} even as the left child of ${high}, so the tree is invalid.`,
          i,
          low,
          high,
        ),
      );
      return false;
    }
    frames.push(
      record(
        `${bound(low)} < ${value} < ${bound(high)}. Pass ${value} down as a stricter bound for each child.`,
        i,
        low,
        high,
      ),
    );
    done.push(i);
    return check(left(i), low, value) && check(right(i), value, high);
  }
  check(0, -Infinity, Infinity);
  return frames;
}

function lowestCommonAncestor() {
  const values = [1, 2, 3, 4, 5];
  const targets = [3, 4];
  const returned: (number | string)[] = values.map(() => '·');
  const record = (message: string, i: number) =>
    frame(message, binaryTree(values, [i], targets), row('Returns 1–5', returned, [i]));
  const frames = [
    record('Find the lowest common ancestor of nodes 4 and 5 by returning matches up the tree.', 0),
  ];
  function visit(i: number): number | null {
    if (i >= values.length) return null;
    if (targets.includes(i)) {
      returned[i] = values[i];
      frames.push(record(`Node ${values[i]} is a target. Return it to its parent.`, i));
      return values[i];
    }
    const a = visit(left(i)),
      b = visit(right(i));
    const match = a !== null && b !== null ? values[i] : (a ?? b);
    returned[i] = match ?? 'null';
    const reason =
      a !== null && b !== null
        ? `Both children reported targets. Node ${match} is their first shared ancestor.`
        : match === null
          ? `No target below or at ${values[i]}. Return null.`
          : `Only one child of ${values[i]} has a result. Pass ${match} up.`;
    frames.push(record(reason, i));
    return match;
  }
  const answer = visit(0)!;
  frames.push(
    record(`The lowest common ancestor of 4 and 5 is ${answer}.`, values.indexOf(answer)),
  );
  return frames;
}

function heapInsertion() {
  const heap = [2, 5, 6];
  const record = (message: string, active: number[] = []) =>
    frame(message, binaryTree(heap, active), row('Heap array', heap, active));
  const frames = [
    record('Insert 1 into this min heap. Each parent must be at most as large as its children.'),
  ];
  let i = heap.push(1) - 1;
  frames.push(record('Put 1 in the next free position, as a child of 5.', [i]));
  while (i > 0 && heap[parent(i)] > heap[i]) {
    const p = parent(i);
    frames.push(record(`${heap[i]} is smaller than its parent ${heap[p]}. Swap them.`, [i, p]));
    [heap[p], heap[i]] = [heap[i], heap[p]];
    i = p;
    frames.push(record(`The new value 1 has moved up to index ${i}.`, [i]));
  }
  frames.push(record(`The heap now holds [${heap.join(', ')}] with 1 at the root.`, [0]));
  return frames;
}

function trieInsertion() {
  const nodes: [string, number, number][] = [['ε', 0, 50]];
  const edges: [number, number][] = [];
  const terminal: number[] = [];
  const children: Map<string, number>[] = [new Map()];
  const words: string[] = [];
  const record = (message: string, i: number) =>
    frame(message, graph(nodes, edges, [i], terminal, true), row('Words', words));
  const frames = [
    record('Insert “car” and “cat”, then look up “ca”. The root ε holds the empty prefix.', 0),
  ];
  for (const word of ['car', 'cat']) {
    let i = 0;
    for (const [j, ch] of [...word].entries()) {
      let next = children[i].get(ch);
      const create = next === undefined;
      if (next === undefined) {
        next = nodes.length;
        nodes.push([ch, (j + 1) * 32, ch === 'r' ? 8 : ch === 't' ? 92 : 50]);
        edges.push([i, next]);
        children[i].set(ch, next);
        children.push(new Map());
      }
      i = next;
      frames.push(
        record(
          `${create ? 'Create' : 'Reuse'} the “${ch}” node for “${word}”. The prefix is now “${word.slice(0, j + 1)}”.`,
          i,
        ),
      );
    }
    terminal.push(i);
    words.push(word);
    frames.push(record(`Mark “${word.at(-1)}” as the end of “${word}”.`, i));
  }
  let i = 0;
  for (const ch of 'ca') {
    i = children[i].get(ch)!;
    frames.push(record(`Look up “ca” by following the “${ch}” node.`, i));
  }
  frames.push(
    record(
      `“ca” is only a prefix. Its last node has no word marker, so the lookup returns ${terminal.includes(i)}.`,
      i,
    ),
  );
  return frames;
}

export const traces = {
  'preorder-traversal': preorder,
  'inorder-traversal': inorder,
  'postorder-traversal': postorder,
  'level-order-traversal': levelOrder,
  'tree-depth': depth,
  'bst-lookup': lookup,
  'validate-bst': validate,
  'lowest-common-ancestor': lowestCommonAncestor,
  'heap-insertion': heapInsertion,
  'trie-insertion': trieInsertion,
} satisfies Record<(typeof trees)[number]['id'], () => Frame[]>;
