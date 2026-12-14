import type { LessonDetails } from '../lesson';
import type { linkedLists } from './linked-lists';

export const details = {
  'reverse-list': {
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
    tip: 'Save the original next pointer first. Once the link is reversed, the rest of the input is reachable only through that saved pointer.',
  },
  'middle-node': {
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
    tip: 'This returns the second middle node for an even length. Start fast at head?.next to favor the first middle instead.',
  },
  'cycle-detection': {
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
    tip: 'Compare node references. Equal values can appear at distinct positions even in a list without a cycle.',
  },
  'cycle-entry': {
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
    tip: 'At the first meeting, fast has traveled twice as far as slow. Their distance difference equals slow’s distance and spans a whole number of laps.',
  },
  'merge-sorted-lists': {
    steps: [
      'Create a temporary head so the first append follows the same rule as later appends.',
      'Compare the heads of two disjoint sorted lists of lengths n and m.',
      'Link the smaller node to the output, advance its input pointer and move the output tail.',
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
  }
  tail.next = a ?? b;
  return dummy.next;
}`,
    tip: 'Reusing input nodes saves space and changes their links. Confirm that the caller permits mutation.',
  },
  'remove-nth-from-end': {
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
    tip: 'Test k = 1 and k equal to the list length. These cases reveal most off-by-one errors.',
  },
  'list-intersection': {
    steps: [
      'Start one pointer at each acyclic list head.',
      'Advance both one link per step. On reaching null, switch that pointer to the other list’s head.',
      'After traversing both prefixes the pointers align. Return their first common node, or null if both lists end together.',
    ],
    example:
      'Lists A → B → X → Y and C → X → Y share the same X and Y nodes. After switching heads, both pointers reach X together.',
    code: `type ListNode = { value: number; next: ListNode | null };

function intersection(a: ListNode | null, b: ListNode | null): ListNode | null {
  let p = a, q = b;
  while (p !== q) {
    p = p ? p.next : b;
    q = q ? q.next : a;
  }
  return p;
}`,
    tip: 'Both pointers cover the same combined length n + m if no shared node exists. Reference equality distinguishes a shared tail from identical values.',
  },
  'reorder-list': {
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
    tip: 'Detach the halves before weaving them. A leftover link between them can create a cycle in the final list.',
  },
  'lru-cache': {
    steps: [
      'Index each key by its node in a hash map. Keep nodes in a circular doubly linked list with one permanent sentinel.',
      'The sentinel’s next node is the most recently used entry. Its previous node is the least recently used entry.',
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
    tip: 'Each get or put changes a fixed number of links. The map provides average constant-time lookup, and the previous link lets you remove a known node without a scan.',
  },
} satisfies Record<(typeof linkedLists)[number]['id'], LessonDetails>;
