import type { LessonDetails } from '../lesson';
import type { trees } from './trees';

// Keep all four playground traversals on the tree shown in the walkthroughs.
const traversalTree = `{
  value: 4,
  left: {
    value: 2,
    left: { value: 1, left: null, right: null },
    right: { value: 3, left: null, right: null },
  },
  right: {
    value: 6,
    left: { value: 5, left: null, right: null },
    right: { value: 7, left: null, right: null },
  },
}`;

export const details = {
  'preorder-traversal': {
    intuition:
      'Use preorder when a parent must be processed before its descendants, such as when copying a directory tree. The stack stores pending subtree roots in reverse visit order. Pushing the right child first keeps that subtree waiting until the left one is complete.',
    analysis:
      'Each of n nodes enters and leaves the stack once, so time is O(n). Pending siblings along a root-to-leaf path occupy O(h) space for height h. The result holds n additional values.',
    challenge:
      'Swap the two push statements. The sample should now visit [4, 6, 7, 5, 2, 3, 1]. Explain why each parent still comes first.',
    sample: `preorder(${traversalTree})`,
    benchmark: `(n: number) => {
  function build(i: number): Tree | null {
    if (i >= n) return null;
    return { value: i, left: build(2 * i + 1), right: build(2 * i + 2) };
  }
  const root = build(0);
  return () => preorder(root);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A complete binary tree with n nodes. Both the left and right branches grow as levels fill.',
    model: (n) => n,
    steps: [
      'Push the root onto a stack if the tree is nonempty.',
      'Pop the top node and record its value immediately.',
      'Push the right child first and the left child second. The left child now sits on top, ready to visit next.',
      'Repeat until the stack is empty.',
    ],
    example:
      'Visit 4 and push 6 then 2. Popping 2 reveals its children 1 and 3. Visit both before 6 and its children 5 and 7. The result is [4, 2, 1, 3, 6, 5, 7].',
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
    tips: [
      'Preorder can serialize a binary tree if you also record missing children. The stack holds at most one pending sibling per level of height h, plus the next node.',
      'To copy a tree iteratively, pair each pending node with its newly created copy. This tells you where to attach each child as you visit it.',
      'To rebuild a tree from preorder and inorder with distinct keys, take the first preorder key as the root and split inorder there.',
    ],
  },
  'inorder-traversal': {
    intuition:
      'Choose inorder to read a binary search tree in ascending order. Each stacked node is waiting for its left subtree to finish. Once the left path ends, the top node is the smallest remaining key, and its right subtree contains the next candidates.',
    analysis:
      'The nested loops together push and pop each of n nodes once, giving O(n) time. A stack of at most h nodes follows the tree height h. Collecting all values adds O(n) output space.',
    challenge:
      'Remove the right child of node 2 by setting its right link to null. Predict when the stack releases 4, then check for [1, 2, 4, 5, 6, 7].',
    sample: `inorder(${traversalTree})`,
    benchmark: `(n: number) => {
  function build(i: number): Tree | null {
    if (i >= n) return null;
    return { value: i, left: build(2 * i + 1), right: build(2 * i + 2) };
  }
  const root = build(0);
  return () => inorder(root);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A complete binary tree with n nodes. Both the left and right branches grow as levels fill.',
    model: (n) => n,
    steps: [
      'Follow left children, pushing each node onto a stack.',
      'When the path ends, pop and record the nearest unvisited ancestor.',
      'Move to its right child. Repeat until both the stack and the current path are empty.',
    ],
    example:
      'Push 4, 2 and 1. Pop 1, then 2. Visit 3 on the right of 2 before popping 4. The right subtree of 4 adds 5, 6 and 7, yielding [1, 2, 3, 4, 5, 6, 7].',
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
    tips: [
      'Inorder gives sorted keys in a binary search tree. The stack holds at most h nodes for tree height h, excluding the output.',
      'To find the kth smallest key, count pops and stop at k. Check what to return if the stack empties too soon.',
      'For a descending iterator, follow right children first and resume on the left after each pop.',
    ],
  },
  'postorder-traversal': {
    intuition:
      'Choose postorder to compute a value that depends on both children, such as a directory’s total size. Each call finishes the entire left subtree and then the right one. Appending the parent last guarantees both children have already contributed their results.',
    analysis:
      'Each of n nodes runs one visit with constant work outside the recursive calls, giving O(n) total time. The longest active call chain has tree height h, so auxiliary space is O(h), plus n output values.',
    challenge:
      'Visit the right child before the left. The sample should yield [7, 5, 6, 3, 1, 2, 4]. Check that every parent still follows its children.',
    sample: `postorder(${traversalTree})`,
    benchmark: `(n: number) => {
  function build(i: number): Tree | null {
    if (i >= n) return null;
    return { value: i, left: build(2 * i + 1), right: build(2 * i + 2) };
  }
  const root = build(0);
  return () => postorder(root);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A complete binary tree with n nodes. Both the left and right branches grow as levels fill.',
    model: (n) => n,
    steps: [
      'Return immediately for an empty subtree.',
      'Recursively visit the left child, then the right child.',
      'Record the current node only after both recursive calls return.',
    ],
    example:
      'Finish 1 and 3 before their parent 2. Then finish 5 and 7 before 6. Both subtrees are complete, so record 4 last. The result is [1, 3, 2, 5, 7, 6, 4].',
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
    tips: [
      'Use postorder when a parent needs results from both children, as in subtree size or height calculations. The recursion stack uses O(h) space for a tree of height h, excluding output.',
      'To simulate the recursive calls, push a return marker for the parent, then its right and left children. Record the parent when the marker comes off.',
      'For repeated subtree sums, return each sum to its parent. Rescanning every subtree can take quadratic time on a chain.',
    ],
  },
  'level-order-traversal': {
    intuition:
      'Choose level order for questions about peers, such as the largest value at each depth. At the start of each pass, the current row holds every node at a single depth in left-to-right order. Collecting their children in the same order establishes that property for the next row.',
    analysis:
      'Mapping values and collecting children each touch all n nodes once, for O(n) time. The two adjacent rows together hold at most twice the maximum width w, giving O(w) auxiliary space. The returned rows contain n values.',
    challenge:
      'Swap the values 3 and 5 in the sample tree. The final row should be [1, 5, 3, 7]. Which parents determine that order?',
    sample: `levels(${traversalTree})`,
    benchmark: `(n: number) => {
  function build(i: number): Tree | null {
    if (i >= n) return null;
    return { value: i, left: build(2 * i + 1), right: build(2 * i + 2) };
  }
  const root = build(0);
  return () => levels(root);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A complete binary tree with n nodes. Both the left and right branches grow as levels fill.',
    model: (n) => n,
    steps: [
      'Begin with the root as the only node in the first level.',
      'Read every value in this level from left to right.',
      'Collect each node’s children in a separate list and use it as the next level.',
    ],
    example:
      'Root 4 has children 2 and 6. Read the children of 2 before the children of 6. The result is [[4], [2, 6], [1, 3, 5, 7]].',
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
    tips: [
      'Working memory depends on the maximum width w. The returned array adds O(n) storage.',
      'For a right-side view, keep the last value of each row. This also works when the rightmost node comes from a left subtree.',
      'With a single queue, save its current length before adding children. Process exactly that many nodes to keep the levels separate.',
    ],
  },
  'tree-depth': {
    intuition:
      'Count nodes along the longest path from the root to a leaf. Each recursive call computes the height of its subtree. A leaf contributes one node. At an internal node, choose the taller child subtree and add one for the current node.',
    analysis:
      'Every one of the n nodes combines two depths in constant time, giving O(n) time. A path of height h keeps O(h) calls active. A balanced tree needs logarithmic stack space, while a chain needs linear stack space.',
    challenge:
      'Compare depth(null), a single leaf and a chain of three nodes. Expect 0, 1 and 3 because this implementation counts nodes.',
    sample: `depth({
  value: 1,
  left: {
    value: 2,
    left: { value: 4, left: null, right: null },
    right: { value: 5, left: null, right: null },
  },
  right: { value: 3, left: null, right: null },
})`,
    benchmark: `(n: number) => {
  function build(i: number): Tree | null {
    if (i >= n) return null;
    return { value: i, left: build(2 * i + 1), right: build(2 * i + 2) };
  }
  const root = build(0);
  return () => depth(root);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A complete binary tree with n nodes. Both the left and right branches grow as levels fill.',
    model: (n) => n,
    steps: [
      'Give an empty subtree depth zero.',
      'Find the depths of the left and right subtrees recursively.',
      'Take the larger result and add one for the current node.',
    ],
    example:
      'Leaves 4 and 5 give their parent 2 a subtree height of 2. The other child of the root, 3, is a leaf. The maximum depth is 1 + max(2, 1) = 3 nodes along 1 → 2 → 4 or 1 → 2 → 5.',
    code: `type Tree = { value: number; left: Tree | null; right: Tree | null };

function depth(node: Tree | null): number {
  if (!node) return 0;
  return 1 + Math.max(depth(node.left), depth(node.right));
}`,
    tips: [
      'A chain of n nodes has height h = n and may overflow the call stack. An explicit stack avoids that limit.',
      'Clarify whether depth counts edges or nodes. For a nonempty tree, the edge count is one less than this function returns.',
      'For minimum depth, handle a missing child separately. A node with one child must follow that child to reach a leaf.',
    ],
  },
  'bst-lookup': {
    intuition:
      'Use this search when a tree already satisfies the binary search ordering rule. If the target is smaller than the current key, every key in the right subtree is too large. Each comparison discards a whole subtree while preserving the only possible path to a match.',
    analysis:
      'A search descends at most h nodes, where h is the tree height. That costs O(h) time, ranging from logarithmic on a balanced tree to linear on a chain. A single moving node reference needs O(1) auxiliary space.',
    challenge:
      'Replace 7 with 6 as the target. Trace the comparisons at 10, 5 and 7 before the lookup returns null.',
    sample: `lookup({
  value: 10,
  left: {
    value: 5,
    left: { value: 2, left: null, right: null },
    right: { value: 7, left: null, right: null },
  },
  right: { value: 15, left: null, right: null },
}, 7)`,
    benchmark: `(n: number) => {
  let root: Tree | null = null;
  for (let i = n - 1; i >= 0; i--) {
    root = { value: i, left: null, right: root };
  }
  return () => lookup(root, n);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A right-leaning chain of n keys. Looking up the absent key n visits the full height h = n.',
    model: (n) => n,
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
    tips: [
      'Lookup follows one path of at most h nodes. A balanced tree has logarithmic height, but inserting sorted keys into an ordinary binary search tree can create a chain of n nodes.',
      'For a failed search, remember the last node and the branch taken. That empty link is the insertion point.',
      'To find the smallest key at least as large as the target, save each larger key before moving left. Keep the last candidate if the search misses.',
    ],
  },
  'validate-bst': {
    intuition:
      'Use bounds when checking whether a tree obeys every ancestor’s ordering constraint. The current interval is the intersection of all restrictions along the path from the root. Tightening one boundary for each child carries the full history in two numbers.',
    analysis:
      'A valid tree requires checking every one of n keys, so worst-case time is O(n). A violation can end the search early. Each call saves two bounds and a node reference, using O(h) stack space for height h.',
    challenge:
      'Change the misplaced 7 to 12 and expect true. Then try 10 and expect false because equality with an ancestor violates the strict bound.',
    sample: `valid({
  value: 10,
  left: {
    value: 5,
    left: { value: 2, left: null, right: null },
    right: { value: 8, left: null, right: null },
  },
  right: {
    value: 15,
    left: { value: 7, left: null, right: null },
    right: { value: 20, left: null, right: null },
  },
})`,
    benchmark: `(n: number) => {
  function build(lo: number, hi: number): Tree | null {
    if (lo >= hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    return { value: mid, left: build(lo, mid), right: build(mid + 1, hi) };
  }
  const root = build(0, n);
  return () => valid(root);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A balanced search tree with n distinct keys. Every bound holds, so validation visits every node.',
    model: (n) => n,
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
    tips: [
      'Confirm the duplicate-key policy first. This version requires distinct finite keys and uses a stack of height h.',
      'An alternative check compares each inorder key with the previous one. Carry that previous value across subtree boundaries.',
      'Use open bounds directly. Subtracting one from a parent key would wrongly reject a left child such as 4.5 under 5.',
    ],
  },
  'lowest-common-ancestor': {
    intuition:
      'Choose this search to find the lowest shared ancestor in an unordered tree where both targets exist. A subtree with one target reports it upward. The first node with a match on each side joins the two paths. If one target is an ancestor of the other, that target is already the answer.',
    analysis:
      'Searching both branches can visit all n nodes once, for O(n) time. Each call keeps a constant number of references, so the active path uses O(h) space for tree height h.',
    challenge:
      'Pass the node with value 2 and its child 4 as the two targets. The result should be 2 because a node is its own ancestor.',
    sample: `(() => {
  const a = { value: 4, left: null, right: null };
  const b = { value: 5, left: null, right: null };
  const parent = { value: 2, left: a, right: b };
  const sibling = { value: 3, left: null, right: null };
  return lca({ value: 1, left: parent, right: sibling }, a, b)?.value;
})()`,
    benchmark: `(n: number) => {
  const nodes = Array.from({ length: n }, (_, i): Tree => ({ value: i, left: null, right: null }));
  for (let i = 1; i < n; i++) {
    const parent = nodes[Math.floor((i - 1) / 2)];
    if (i % 2) parent.left = nodes[i];
    else parent.right = nodes[i];
  }
  return () => lca(nodes[0], nodes[n - 2], nodes[n - 1])?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'A complete tree of n nodes. Both targets are leaves, so the traversal explores the full tree.',
    model: (n) => n,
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
    tips: [
      'Both targets must exist. Compare node references so duplicate values do not create false matches. The call stack uses O(h) space for a tree of height h.',
      'If either of two distinct targets can be absent, return a match count with the candidate. Keep searching below a matched node to check for the other target.',
      'For distinct keys in a search tree, walk down while both targets lie on the same side. Stop at a target or the first split.',
    ],
  },
  'heap-insertion': {
    intuition:
      'Use a min-heap to keep the lowest priority value ready for removal as items arrive. Appending preserves the complete tree shape, and only the new node can violate the order with its parent. A swap repairs that edge and moves any remaining violation one level higher.',
    analysis:
      'A heap of n items has O(log n) levels, and each swap climbs one. The loop uses O(1) auxiliary space. These bounds assume the backing array has capacity to append without reallocating.',
    challenge:
      'Insert 8 instead of 1 into [2, 5, 6]. The array should remain [2, 5, 6, 8] after appending. Count the comparisons before the loop exits.',
    sample: `(() => {
  const heap = [2, 5, 6];
  insert(heap, 1);
  return heap;
})()`,
    benchmark: `(n: number) => {
  const heap = Array.from({ length: n + 1 }, (_, i) => i + 1);
  heap.pop();
  return () => { insert(heap, 0); return heap[0]; };
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'An ascending heap with n positive keys. Inserting zero forces a swap at every level up to the root.',
    model: (n) => Math.log2(n),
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
    tips: [
      'A heap orders parents against children only. Siblings can occur in either order. The bound assumes capacity for the new item.',
      'To reduce writes, hold the new key aside, slide larger parents down one slot and place the key once at the end.',
      'If all keys arrive together, build the heap from the last parent up. Most parents are near the leaves, so this takes linear time.',
    ],
  },
  'trie-insertion': {
    intuition:
      'Choose a trie for dictionaries that share prefixes or support autocomplete. Each path spells exactly one prefix, so words with the same beginning reuse the same nodes. The terminal marker distinguishes a complete word from a path that only leads to longer words.',
    analysis:
      'For L characters and a fixed alphabet, each operation follows at most L edges in O(L) time. Inserting a new path can allocate O(L) nodes. A lookup tracks just the current node and needs O(1) auxiliary space.',
    challenge:
      "After inserting “car” and “cat”, insert “ca” too. Check that has('ca') and has('cat') both return true.",
    sample: `(() => {
  const trie = new Trie();
  trie.insert('car');
  trie.insert('cat');
  return trie.has('ca');
})()`,
    benchmark: `(n: number) => {
  const word = 'a'.repeat(n);
  const trie = new Trie();
  return () => { trie.insert(word); return trie.has(word); };
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    scenario:
      'Insert one n-character word into an empty trie, then look it up. Both operations follow the full path.',
    model: (n) => n,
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
    tips: [
      'For length L and a fixed alphabet, insertion can allocate L nodes. Lookup uses constant extra memory. For prefix queries, accept any fully traversed path.',
      'Inserting the empty string marks the root as a word. An empty trie already has that root, so its terminal flag matters.',
      'When deleting “car” from a trie that also holds “cat”, prune the r branch and stop at a because it still has a child.',
    ],
  },
} satisfies Record<(typeof trees)[number]['id'], LessonDetails>;
