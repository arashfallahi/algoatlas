import type { LessonDetails } from '../lesson';
import type { trees } from './trees';

export const details = {
  'preorder-traversal': {
    steps: [
      'Push the root onto a stack if the tree is nonempty.',
      'Pop the top node and record its value immediately.',
      'Push the right child first and the left child second. The left child now sits on top, ready to visit next.',
      'Repeat until the stack is empty.',
    ],
    example:
      'Root 4 has children 2 and 6, and 2 has a left child 1. Visit 4, push 6 then 2, and explore 2 and 1 before 6. The result is [4, 2, 1, 6].',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function preorder(root: Tree | null): number[] {
  const values: number[] = [];
  const stack: Tree[] = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop()!;
    values.push(node.value);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return values;
}`,
    tip: 'Preorder can serialize a binary tree if you also record missing children. The stack holds at most one pending sibling per level of height h, plus the next node.',
  },
  'inorder-traversal': {
    steps: [
      'Follow left children, pushing each node onto a stack.',
      'When the path ends, pop and record the nearest unvisited ancestor.',
      'Move to its right child. Repeat until both the stack and the current path are empty.',
    ],
    example:
      'For root 4 with children 2 and 6, push 4 and 2. Visit 2, pop 4, then visit 6. The result is [2, 4, 6].',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function inorder(node: Tree | null): number[] {
  const values: number[] = [];
  const stack: Tree[] = [];
  while (node || stack.length) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    const next = stack.pop()!;
    values.push(next.value);
    node = next.right;
  }
  return values;
}`,
    tip: 'Inorder gives sorted keys in a binary search tree. The stack holds at most h nodes for tree height h, excluding the output.',
  },
  'postorder-traversal': {
    steps: [
      'Return immediately for an empty subtree.',
      'Recursively visit the left child, then the right child.',
      'Record the current node only after both recursive calls return.',
    ],
    example:
      'Root 4 has children 2 and 6, and 2 has a left child 1. Finish 1 before 2, visit 6, then record 4. The result is [1, 2, 6, 4].',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function postorder(root: Tree | null): number[] {
  const values: number[] = [];
  function visit(node: Tree | null): void {
    if (!node) return;
    visit(node.left);
    visit(node.right);
    values.push(node.value);
  }
  visit(root);
  return values;
}`,
    tip: 'Use postorder when a parent needs results from both children, as in subtree size or height calculations. The recursion stack uses O(h) space for a tree of height h, excluding output.',
  },
  'level-order-traversal': {
    steps: [
      'Begin with the root as the only node in the first level.',
      'Read every value in this level from left to right.',
      'Collect each node’s children in a separate list and use it as the next level.',
    ],
    example:
      'Root 1 has children 2 and 3. If 2 has a right child 5, the three levels are [[1], [2, 3], [5]].',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function levels(root: Tree | null): number[][] {
  const result: number[][] = [];
  let row: Tree[] = root ? [root] : [];
  while (row.length) {
    result.push(row.map(node => node.value));
    const next: Tree[] = [];
    for (const node of row) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    row = next;
  }
  return result;
}`,
    tip: 'Working memory depends on the maximum width w. The returned array adds O(n) storage.',
  },
  'tree-depth': {
    steps: [
      'Give an empty subtree depth zero.',
      'Find the depths of the left and right subtrees recursively.',
      'Take the larger result and add one for the current node.',
    ],
    example:
      'A leaf has depth 1. A root above a leaf and a subtree of depth 3 has depth 1 + max(1, 3) = 4.',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function depth(node: Tree | null): number {
  if (!node) return 0;
  return 1 + Math.max(depth(node.left), depth(node.right));
}`,
    tip: 'A chain of n nodes has height h = n and may overflow the call stack. An explicit stack avoids that limit.',
  },
  'bst-lookup': {
    steps: [
      'Start at the root of a binary search tree.',
      'Return the current node if its key matches the target.',
      'Follow the left child for a smaller target or the right child for a larger one.',
      'Repeat until you find a match or reach a missing child.',
    ],
    example:
      'To find 7 in a tree rooted at 10, go left to 5 because 7 < 10. Then go right because 7 > 5. The next node holds 7, so return it.',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function lookup(node: Tree | null, target: number): Tree | null {
  while (node) {
    if (node.value === target) return node;
    node = target < node.value ? node.left : node.right;
  }
  return null;
}`,
    tip: 'Lookup follows one path of at most h nodes. A balanced tree has logarithmic height, but inserting sorted keys into an ordinary binary search tree can create a chain of n nodes.',
  },
  'validate-bst': {
    steps: [
      'Start with an open interval covering every finite key.',
      'Reject a key outside its interval or equal to either boundary.',
      'Use this key as the upper bound on the left and the lower bound on the right.',
    ],
    example:
      'In a tree rooted at 10, the right child 15 may have a left child 12. A left child 7 fails the inherited interval (10, 15).',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function valid(node: Tree | null, low = -Infinity, high = Infinity): boolean {
  if (!node) return true;
  return low < node.value && node.value < high
    && valid(node.left, low, node.value)
    && valid(node.right, node.value, high);
}`,
    tip: 'Confirm the duplicate-key policy first. This version requires distinct finite keys and uses a stack of height h.',
  },
  'lowest-common-ancestor': {
    steps: [
      'Return immediately at a missing node or either target.',
      'Ask the left and right subtrees which target or shared ancestor they found.',
      'If both report a match, return this node. Otherwise pass the single result upward.',
    ],
    example:
      'If nodes 4 and 5 are children of 2, both subtrees report a match at 2. Its parent receives one result and passes 2 up.',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function lca(node: Tree | null, a: Tree, b: Tree): Tree | null {
  if (!node || node === a || node === b) return node;
  const left = lca(node.left, a, b);
  const right = lca(node.right, a, b);
  return left && right ? node : left ?? right;
}`,
    tip: 'Both targets must exist. Compare node references so duplicate values do not create false matches. The stack depth is the height h.',
  },
  'heap-insertion': {
    steps: [
      'Append the value to preserve the shape of the complete binary tree.',
      'Find its parent at index floor((i − 1) / 2).',
      'Swap with a larger parent and continue upward until the order holds or the root is reached.',
    ],
    example:
      'Inserting 1 into [2, 5, 6] gives [2, 5, 6, 1]. Swap with 5, then 2, to get [1, 2, 6, 5].',
    code: `function insert(heap: number[], value: number): void {
  let i = heap.push(value) - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (heap[parent] <= heap[i]) break;
    [heap[i], heap[parent]] = [heap[parent], heap[i]];
    i = parent;
  }
}`,
    tip: 'A heap orders parents against children only. Siblings can occur in either order. The bound assumes capacity for the new item.',
  },
  'trie-insertion': {
    steps: [
      'Start at the empty root and follow one edge per character.',
      'On insertion, create each missing node and mark the last one as a word.',
      'On lookup, reject any missing edge and check the final word marker.',
    ],
    example:
      'Insert “car” and “cat”. They share the path c → a. Looking up “ca” follows both edges but returns false because a has no word marker.',
    code: `class Trie {
  private children = new Map<string, Trie>();
  private terminal = false;

  insert(word: string): void {
    let node: Trie = this;
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, new Trie());
      node = node.children.get(ch)!;
    }
    node.terminal = true;
  }

  has(word: string): boolean {
    let node: Trie = this;
    for (const ch of word) {
      const next = node.children.get(ch);
      if (!next) return false;
      node = next;
    }
    return node.terminal;
  }
}`,
    tip: 'For length L and a fixed alphabet, insertion can allocate L nodes. Lookup uses constant extra memory. For prefix queries, accept any fully traversed path.',
  },
} satisfies Record<(typeof trees)[number]['id'], LessonDetails>;
