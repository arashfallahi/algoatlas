import type { LessonDetails } from '../lesson';
import type { linkedLists } from './linked-lists';

export const details = {
  'reverse-list': {
    intuition:
      'Use in-place reversal when a singly linked list must be traversed in the opposite direction and its links may change. The previous pointer heads a fully reversed prefix, while the current pointer heads the untouched suffix. Moving one node across that boundary preserves both parts.',
    analysis:
      'With n nodes in an acyclic list, the loop changes each link exactly once in O(n) time. Three node references give O(1) auxiliary space. The array used to display the sample result is separate from the reversal.',
    challenge:
      'Reverse a one-node list, then try null. Check that the first result is the same node with a null next link and that the second result is null.',
    sample: `(() => {
  const head = [1, 2, 3].reduceRight<ListNode | null>(
    (next, value) => ({ value, next }), null,
  );
  const result: number[] = [];
  for (let node = reverseList(head); node; node = node.next) {
    result.push(node.value);
  }
  return result;
})()`,
    benchmark: `(n: number) => {
  let head: ListNode | null = null;
  for (let i = n; i > 0; i--) head = { value: i, next: head };
  return () => reverseList(head)?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario: 'Reverse all n links in a freshly constructed acyclic list.',
    steps: [
      'Set the previous node to null and the current node to the head.',
      'Save the next node before redirecting the current link toward the previous node.',
      'Move the previous pointer to the current node and continue at the saved next node.',
      'Return the previous pointer when the current pointer reaches null.',
    ],
    example: 'For 1 → 2 → 3, the reversed part grows from 1 to 2 → 1 and finally 3 → 2 → 1.',
    code: `type ListNode = { value: number; next: ListNode | null };

function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let current = head;
  while (current) {
    const next: ListNode | null = current.next;
    current.next = prev;
    prev = current;
    current = next;
  }
  return prev;
}`,
    tips: [
      'Save the original next pointer first. Once the link is reversed, the rest of the input is reachable only through that saved pointer.',
      'The original head becomes the tail. Check that its next link is null after the first iteration and stays null.',
      'Reverse the result again as a test. You should recover the original node references in their original order, even with repeated values.',
    ],
  },
  'middle-node': {
    intuition:
      'Use different pointer speeds when the list length is unknown and a second pass is undesirable. After t iterations the slow pointer has moved t links while the fast pointer has moved 2t. When the faster one can no longer make two moves, the slow pointer has advanced exactly half the length rounded down.',
    analysis:
      'For a list of n nodes, the loop executes floor(n/2) times, giving O(n) time. The two pointers occupy O(1) space. A cycle would prevent the stopping condition from being reached.',
    challenge:
      'Compare [1, 2, 3] and [1, 2, 3, 4]. Expect middle values of 2 and 3. Start the fast pointer one node ahead and check the even case again.',
    sample: `(() => {
  const head = [1, 2, 3, 4].reduceRight<ListNode | null>(
    (next, value) => ({ value, next }), null,
  );
  return middle(head)?.value;
})()`,
    benchmark: `(n: number) => {
  let head: ListNode | null = null;
  for (let i = n; i > 0; i--) head = { value: i, next: head };
  return () => middle(head)?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Use an acyclic list of n nodes with even length. The fast pointer reaches null after n/2 iterations.',
    steps: [
      'Place a slow and fast pointer at the head of an acyclic list.',
      'While the fast pointer and its next node both exist, move slow one link and fast two.',
      'When fast runs out of links, return slow.',
    ],
    example:
      'On 1 → 2 → 3 → 4, fast moves from 1 to 3 to null. Slow moves from 1 to 2 to 3, the second middle node.',
    code: `type ListNode = { value: number; next: ListNode | null };

function middle(head: ListNode | null): ListNode | null {
  let slow = head, fast = head;
  while (fast?.next && slow) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}`,
    tips: [
      'This returns the second middle node for an even length. Start fast at head?.next to favor the first middle instead.',
      'At exit, a non-null fast pointer sits on the last node of an odd-length list. A null fast pointer indicates even length.',
      'If you need to split before the returned middle, keep the previous slow node. Its next link is the one to cut.',
    ],
  },
  'cycle-detection': {
    intuition:
      'Use slow and fast pointers to detect repetition without recording every visited node. Once both pointers enter a cycle, the fast pointer gains one link per step modulo the cycle length. This closes every possible gap, while an acyclic list lets the fast pointer reach the end.',
    analysis:
      'Let n count distinct reachable nodes. A prefix of length p leads into a cycle of length c, and a meeting occurs within p + c steps. An acyclic list also takes O(n) time. The pointers take O(1) space.',
    challenge:
      'Make a node whose next link points to itself. It should return true after one move. Two separate nodes with equal values followed by null should return false.',
    sample: `(() => {
  const entry: ListNode = { value: 2, next: null };
  entry.next = { value: 3, next: { value: 4, next: entry } };
  const head = { value: 1, next: entry };
  return hasCycle(head);
})()`,
    benchmark: `(n: number) => {
  const nodes: ListNode[] = Array.from({ length: n },
    (_, value) => ({ value, next: null }));
  for (let i = 1; i < n; i++) nodes[i - 1].next = nodes[i];
  nodes[n - 1].next = nodes[n / 2];
  return () => hasCycle(nodes[0]);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Link the last of n nodes back to the midpoint, creating a prefix and cycle of equal length.',
    steps: [
      'Place both pointers at the head.',
      'Advance the slow pointer by one link and the fast pointer by two.',
      'If the pointers reach the same node after moving, report a cycle.',
      'If fast reaches the end, the list is acyclic.',
    ],
    example:
      'In 1 → 2 → 3 → 4 → 2, the pointer pairs after moving are (2, 3), (3, 2) and (4, 4). Meeting at 4 proves a cycle.',
    code: `type ListNode = { value: number; next: ListNode | null };

function hasCycle(head: ListNode | null): boolean {
  let slow = head, fast = head;
  while (fast?.next && slow) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
    tips: [
      'Compare node references. Equal values can appear at distinct positions even in a list without a cycle.',
      'Compare the pointers only after they move. They start together even on an acyclic list.',
      'To measure the cycle length, keep one pointer at the meeting node. Count the links until the other pointer returns there.',
    ],
  },
  'cycle-entry': {
    intuition:
      'Choose this method when you need the exact node where repetition begins. At the meeting, the slow pointer has taken a whole multiple of the cycle length in steps. Advancing it by the length of the initial prefix therefore brings it to the entry, just as a pointer starting at the head reaches that node.',
    analysis:
      'For n distinct nodes, the meeting phase uses at most the prefix length plus one cycle length in iterations. The second phase traverses the prefix once more, still O(n) total time. Only a fixed number of pointers are live, using O(1) space.',
    challenge:
      'Link the last node directly to the head. Expect the head as the entry. Then remove that link and confirm that the result becomes null.',
    sample: `(() => {
  const entry: ListNode = { value: 2, next: null };
  entry.next = { value: 3, next: { value: 4, next: entry } };
  const head = { value: 1, next: entry };
  return cycleEntry(head)?.value ?? null;
})()`,
    benchmark: `(n: number) => {
  const nodes: ListNode[] = Array.from({ length: n },
    (_, value) => ({ value, next: null }));
  for (let i = 1; i < n; i++) nodes[i - 1].next = nodes[i];
  nodes[n - 1].next = nodes[n / 2];
  return () => cycleEntry(nodes[0])?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'With n distinct nodes, the last points to index n/2. Both the meeting and entry phases scale with n.',
    steps: [
      'Run slow and fast pointers until they meet or the fast pointer runs out of links.',
      'If they meet, place one pointer back at the head and keep the other at the meeting node.',
      'Move both one link per step. Their first common node is the cycle entry.',
    ],
    example:
      'For 1 → 2 → 3 → 4 → 2, the first meeting is at 4. Start one pointer at 1 and the other at 4. One move brings both to 2.',
    code: `type ListNode = { value: number; next: ListNode | null };

function cycleEntry(head: ListNode | null): ListNode | null {
  let slow = head, fast = head;
  while (fast?.next && slow) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let start = head;
      while (start && slow && start !== slow) {
        start = start.next;
        slow = slow.next;
      }
      return start;
    }
  }
  return null;
}`,
    tips: [
      'At the first meeting, fast has traveled twice as far as slow. Their distance difference equals slow’s distance and spans a whole number of laps.',
      'Once the pointers meet, move both at the same speed during the entry search. Keeping the two-step jump can make them meet elsewhere in the loop.',
      'To remove the loop, walk from the entry until a node points back to it. Set that link to null to preserve every reachable node.',
    ],
  },
  'merge-sorted-lists': {
    intuition:
      'Use this merge when you can reuse two disjoint sorted lists. At every step the smallest remaining value must be one of the two current heads. Choosing it extends a sorted prefix and leaves both remaining lists sorted.',
    analysis:
      'For lengths n and m, every comparison advances one input. At most n + m − 1 comparisons are needed when both are nonempty, giving O(n + m) time. Attaching the leftover chain takes one assignment. A sentinel and pointers use O(1) space.',
    challenge:
      'Merge [1, 3] and [1, 2]. The values should be [1, 1, 2, 3]. Check that the first node is the left input head when the values tie.',
    sample: `(() => {
  const a = { value: 1, next: { value: 4, next: null } };
  const b = { value: 2, next: { value: 3, next: null } };
  const result: number[] = [];
  for (let node = mergeLists(a, b); node; node = node.next) {
    result.push(node.value);
  }
  return result;
})()`,
    benchmark: `(n: number) => {
  let a: ListNode | null = null, b: ListNode | null = null;
  for (let i = n; i > 0; i--) {
    a = { value: 2 * i - 1, next: a };
    b = { value: 2 * i, next: b };
  }
  return () => mergeLists(a, b)?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Both lists have n nodes. Odd and even values interleave, forcing 2n − 1 comparisons.',
    steps: [
      'Create a temporary head so the first append follows the same rule as later appends.',
      'Compare the heads of two disjoint sorted lists of lengths n and m.',
      'Append the smaller head, choosing the left one on a tie. Advance its input pointer before detaching the new output tail from the remaining input.',
      'Attach the unconsumed list once one input reaches null.',
    ],
    example: 'Given 1 → 4 and 2 → 3, take 1, then 2, then 3. Attach 4 to get 1 → 2 → 3 → 4.',
    code: `type ListNode = { value: number; next: ListNode | null };

function mergeLists(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy: ListNode = { value: 0, next: null };
  let tail = dummy;
  while (a && b) {
    if (a.value <= b.value) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
    tail.next = null;
  }
  tail.next = a ?? b;
  return dummy.next;
}`,
    tips: [
      'Reusing input nodes saves space and changes their links. Confirm that the caller permits mutation.',
      'Ask whether the inputs can share a tail. Reusing the same node twice can form a cycle, so this version requires disjoint lists.',
      'For k sorted lists, keep one head from each nonempty list in a min-heap. Replace each extracted node with its successor if it has one.',
    ],
  },
  'remove-nth-from-end': {
    intuition:
      'Use a fixed gap to locate a node by its rank from the tail in one forward traversal. The leader stays k links ahead of the trailer. When the leader reaches the last node, the trailer is exactly one link before the node to remove.',
    analysis:
      'For n nodes and a valid rank k, the leader advances k links first and n − k more in tandem, so time is O(n). A dummy head and two moving pointers use O(1) space. Invalid ranks fail before any link is changed.',
    challenge:
      'Remove rank 3 from [1, 2, 3] and expect [2, 3]. Try rank 4 on the original list and check that a RangeError is thrown.',
    sample: `(() => {
  const head = [1, 2, 3, 4].reduceRight<ListNode | null>(
    (next, value) => ({ value, next }), null,
  );
  const result: number[] = [];
  for (let node = removeFromEnd(head, 2); node; node = node.next) {
    result.push(node.value);
  }
  return result;
})()`,
    benchmark: `(n: number) => {
  let head: ListNode | null = null;
  for (let i = n; i > 0; i--) head = { value: i, next: head };
  return () => removeFromEnd(head, n / 2)?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Use a fresh list of n nodes and a removal rank of n/2 so the two phases advance equally far.',
    steps: [
      'Add a temporary node before the head so removing the head needs no special branch.',
      'Move a leading pointer k links from the temporary node, validating the requested rank.',
      'Advance both pointers until the leader reaches the last node.',
      'The trailing pointer now precedes the target. Bypass it and return the updated head.',
    ],
    example:
      'To remove the second node from the end of 1 → 2 → 3 → 4, stop the leader at 4. The trailer is at 2, so connect it to 4.',
    code: `type ListNode = { value: number; next: ListNode | null };

function removeFromEnd(head: ListNode | null, k: number): ListNode | null {
  if (!Number.isInteger(k) || k < 1) throw new RangeError('Invalid rank');
  const dummy: ListNode = { value: 0, next: head };
  let lead = dummy, trail = dummy;
  for (let i = 0; i < k; i++) {
    if (!lead.next) throw new RangeError('Rank exceeds length');
    lead = lead.next;
  }
  while (lead.next && trail.next) {
    lead = lead.next;
    trail = trail.next;
  }
  if (trail.next) trail.next = trail.next.next;
  return dummy.next;
}`,
    tips: [
      'Test k = 1 and k equal to the list length. These cases reveal most off-by-one errors.',
      'With this k-link gap, stop when the leader is on the tail. Moving it to null would put the trailer on the node you meant to bypass.',
      'If the caller needs the removed node, save it before the bypass and clear its next link afterward so it no longer retains the suffix.',
    ],
  },
  'list-intersection': {
    intuition:
      'Use head switching to locate a shared suffix of two acyclic lists with unknown lengths. Taking both routes in opposite order cancels the difference in prefix lengths. The pointers eventually enter the same shared node together, or reach null together if the tails are disjoint.',
    analysis:
      'For list lengths n and m, each pointer follows at most n + m links and switches heads at most once before termination. This gives O(n + m) time and O(1) extra space for two pointers.',
    challenge:
      'Build two independent copies of [1, 2, 3]. Their intersection should be null. Now reuse one final node in both lists and check that its reference is returned.',
    sample: `(() => {
  const shared = { value: 3, next: { value: 4, next: null } };
  const a = { value: 1, next: { value: 2, next: shared } };
  const b = { value: 5, next: shared };
  return intersection(a, b) === shared;
})()`,
    benchmark: `(n: number) => {
  let a: ListNode = { value: 0, next: null };
  let b: ListNode = a;
  for (let i = 1; i <= n; i++) {
    a = { value: i, next: a };
    if (i <= n / 2) b = { value: i, next: b };
  }
  return () => intersection(a, b)?.value;
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'The two prefixes have lengths n and n/2 and share one final node. The unequal lengths force head switching.',
    steps: [
      'Start one pointer at each acyclic list head.',
      'Advance both one link per step. On reaching null, switch that pointer to the other list’s head.',
      'After traversing both prefixes the pointers align. Return their first common node, or null if both lists end together.',
    ],
    example:
      'Lists A → B → X → Y and C → X → Y share the same X and Y nodes. After switching heads, both pointers reach X together. The sample uses 1 → 2 → 3 → 4 and 5 → 3 → 4 and checks that the result is the shared node with value 3.',
    code: `type ListNode = { value: number; next: ListNode | null };

function intersection(a: ListNode | null, b: ListNode | null): ListNode | null {
  let p = a, q = b;
  while (p !== q) {
    p = p ? p.next : b;
    q = q ? q.next : a;
  }
  return p;
}`,
    tips: [
      'Disjoint lists of equal length reach null together on the first pass. Compare node references to distinguish a shared tail from identical values.',
      'If two nonempty acyclic lists end at different nodes, they are disjoint. After a shared node, every next link is shared too.',
      'Switch heads only on the step after reaching null. Skipping the null state removes the stopping point for disjoint lists.',
    ],
  },
  'reorder-list': {
    intuition:
      'Use this technique to alternate the first and last remaining elements without repeated scans to the tail. Reversing the second half puts the desired back elements in forward traversal order. Each splice then places the next required pair, leaving a single middle node at the end for odd lengths.',
    analysis:
      'For n nodes, finding the split, reversing the tail and weaving the halves each take O(n) time, still O(n) in total. The implementation uses O(1) auxiliary space because all three phases reuse existing nodes and a fixed set of pointers.',
    challenge:
      'Reorder [1, 2, 3, 4]. Verify the result is [1, 4, 2, 3] and that node 3 ends in null. Test a two-node list as well.',
    sample: `(() => {
  const head = [1, 2, 3, 4, 5].reduceRight<ListNode | null>(
    (next, value) => ({ value, next }), null,
  );
  reorder(head);
  const result: number[] = [];
  for (let node = head; node; node = node.next) {
    result.push(node.value);
  }
  return result;
})()`,
    benchmark: `(n: number) => {
  let head: ListNode | null = null;
  for (let i = n; i > 0; i--) head = { value: i, next: head };
  return () => reorder(head);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Use a fresh list of n nodes with equal front and back halves. Include splitting, reversing and weaving.',
    steps: [
      'Use slow and fast pointers to find the end of the first half, keeping the middle node there for odd lengths.',
      'Detach the second half and reverse its links.',
      'Alternate nodes from the first and reversed halves, saving both next pointers before each splice.',
    ],
    example:
      'Split 1 → 2 → 3 → 4 → 5 after 3. Reverse the tail to 5 → 4 and weave it into the first half to get 1 → 5 → 2 → 4 → 3.',
    code: `type ListNode = { value: number; next: ListNode | null };

function reorder(head: ListNode | null): void {
  if (!head) return;
  let mid = head;
  let fast: ListNode | null = head;
  while (fast?.next?.next && mid.next) {
    mid = mid.next;
    fast = fast.next.next;
  }
  let current = mid.next;
  mid.next = null;
  let back: ListNode | null = null;
  while (current) {
    const next: ListNode | null = current.next;
    current.next = back;
    back = current;
    current = next;
  }
  let front: ListNode | null = head;
  while (front && back) {
    const nextFront: ListNode | null = front.next;
    const nextBack: ListNode | null = back.next;
    front.next = back;
    back.next = nextFront;
    front = nextFront;
    back = nextBack;
  }
}`,
    tips: [
      'Detach the halves before weaving them. A leftover link between them can create a cycle in the final list.',
      'In a nonempty list of length n, the node originally at zero-based index floor(n / 2) becomes the tail. Check that its next link is null.',
      'For a version that must preserve the input, collect the values once and read alternately from the two ends into a new list.',
    ],
  },
  'lru-cache': {
    intuition:
      'Use a least-recently-used cache when future requests are likely to revisit recent keys. The map identifies each node directly, while the doubly linked list orders entries from newest to oldest. Promoting every hit or write to the front makes the final node the correct eviction choice.',
    analysis:
      'At capacity k, at most k entries remain after each operation, using O(k) space plus a sentinel. A read or write touches a fixed number of links and performs a few map operations, giving O(1) average time under the usual hash-table assumption.',
    challenge:
      'Set capacity to 1, write key 7 twice with different values, and read it. You should get the newer value. Writing key 8 should then evict key 7.',
    sample: `(() => {
  const cache = new LruCache(2);
  cache.put(1, 10);
  cache.put(2, 20);
  const first = cache.get(1);
  cache.put(3, 30);
  return { first, evicted: cache.get(2) === undefined };
})()`,
    benchmark: `(n: number) => {
  const cache = new LruCache(n);
  for (let i = 0; i < n; i++) cache.put(i, i);
  return () => cache.get(0);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: () => 1,
    scenario:
      'Time one successful read of the oldest entry in a full cache of capacity n. Filling the cache is setup.',
    steps: [
      'Index each key by its node in a hash map. Keep nodes in a circular doubly linked list with one permanent sentinel.',
      'In a nonempty cache, the sentinel’s next node is the most recently used entry. Its previous node is the least recently used entry. The diagram shows the same sentinel at both ends, marked H and T.',
      'On a successful read, unlink the node and move it to the front. Return undefined for a missing key.',
      'On a write, update or create the node and move it to the front. If the size exceeds capacity k, remove the last node from both structures.',
    ],
    example:
      'With capacity 2, put(1, 10) and put(2, 20) leave the keys in order [2, 1]. Calling get(1) returns 10 and changes the order to [1, 2]. Now put(3, 30) evicts key 2.',
    code: `class CacheNode {
  prev: CacheNode = this;
  next: CacheNode = this;
  constructor(readonly key: number, public value: number) {}

  unlink(): void {
    this.prev.next = this.next;
    this.next.prev = this.prev;
  }
}

class LruCache {
  private readonly root = new CacheNode(0, 0);
  private readonly nodes = new Map<number, CacheNode>();

  constructor(private readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 0) {
      throw new RangeError('Invalid capacity');
    }
  }

  private promote(node: CacheNode): void {
    node.unlink();
    node.prev = this.root;
    node.next = this.root.next;
    node.next.prev = node;
    this.root.next = node;
  }

  get(key: number): number | undefined {
    const node = this.nodes.get(key);
    if (!node) return undefined;
    this.promote(node);
    return node.value;
  }

  put(key: number, value: number): void {
    const node = this.nodes.get(key) ?? new CacheNode(key, value);
    node.value = value;
    this.nodes.set(key, node);
    this.promote(node);
    if (this.nodes.size > this.capacity) {
      const oldest = this.root.prev;
      oldest.unlink();
      this.nodes.delete(oldest.key);
    }
  }
}`,
    tips: [
      'Each get or put changes a fixed number of links. The map provides average constant-time lookup, and the previous link lets you remove a known node without a scan.',
      'Capacity zero is valid here. Every put immediately evicts its own entry, and the sentinel should link back to itself in both directions.',
      'Clarify which reads refresh recency. A separate peek operation can inspect the map without promoting a key.',
    ],
  },
} satisfies Record<(typeof linkedLists)[number]['id'], LessonDetails>;
