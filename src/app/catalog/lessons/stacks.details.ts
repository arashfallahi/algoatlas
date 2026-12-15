import type { LessonDetails } from '../lesson';
import type { stacks } from './stacks';

export const details = {
  'valid-parentheses': {
    intuition:
      'Use a stack when nested scopes must close from the inside out. The top holds the only closing bracket allowed next. An empty stack means no closing bracket is allowed. A mismatch cannot be repaired by any later character.',
    analysis:
      'For n brackets the scan performs at most n pushes and pops combined, giving O(n) time. A prefix of n opening brackets fills the stack, so worst-case auxiliary space is O(n).',
    challenge:
      'Try "([]){" and then "([]){}". The first leaves a pending brace and returns false. The second empties the stack and returns true.',
    sample: "validParentheses('([)]')",
    benchmark: `(n: number) => {
  const text = '('.repeat(n / 2) + ')'.repeat(n / 2);
  return () => validParentheses(text);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario: 'The string contains n brackets, half opening and half closing, nested to depth n/2.',
    steps: [
      'Read a string of brackets from left to right. Keep a stack of expected closing brackets.',
      'For each opening bracket, push its matching closing bracket.',
      'For each closing bracket, pop the stack. A missing or different bracket means the nesting is invalid.',
      'At the end, accept only an empty stack.',
    ],
    example:
      'For ([)], the first two characters push ) and then ]. The next character is ), but the stack expects ], so the answer is false.',
    code: `function validParentheses(text: string): boolean {
  const closes = new Map([
    ['(', ')'], ['[', ']'], ['{', '}'],
  ]);
  const expected: string[] = [];

  for (const char of text) {
    const close = closes.get(char);
    if (close) expected.push(close);
    else if (expected.pop() !== char) return false;
  }
  return expected.length === 0;
}`,
    tips: [
      'Counting brackets loses nesting order. Try ([)] and ([]) to explain why the stack matters.',
      'For a single bracket type, a counter suffices. Reject any negative prefix immediately and require zero at the end. The string “)(” fails the first check.',
      'To report the location of an unclosed bracket, store its opening index alongside the expected closing character.',
    ],
  },
  'min-stack': {
    intuition:
      'Use a min stack when the smallest value must be available after every push and pop. Each entry remembers the minimum of the prefix ending there. Removing the top exposes the exact answer for the shorter prefix.',
    analysis:
      'Reading the minimum or the top touches one entry. Push and pop use amortized O(1) array operations. With n live values, the stack stores n pairs, using O(n) space.',
    challenge:
      'Push 3, 0, and 4. Check the minimum after each of two pops. The answers should be 0 and then 3, even though 0 is falsy in JavaScript.',
    sample: `(() => {
  const stack = new MinStack();
  for (const value of [5, 2, 2]) stack.push(value);
  stack.pop();
  const first = stack.minimum();
  stack.pop();
  return [first, stack.minimum()];
})()`,
    benchmark: `(n: number) => {
  const stack = new MinStack();
  for (let i = n; i > 0; i--) stack.push(i);
  return () => stack.minimum();
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: () => 1,
    scenario: 'Time one minimum lookup after pushing n descending values during setup.',
    steps: [
      'Store each value alongside the smallest value seen up to that position.',
      'On push, compare the new value with the minimum at the top. For an empty stack, use the new value.',
      'On pop, remove the pair. The previous pair already contains the restored minimum.',
      'Read the top pair for either the current value or the minimum.',
    ],
    example:
      'Pushing 5, 2, 2 gives the pairs (5, 5), (2, 2), (2, 2). One pop leaves the minimum at 2. A second pop restores 5.',
    code: `class MinStack {
  private items: { value: number; min: number }[] = [];

  push(value: number): void {
    const previous = this.minimum() ?? value;
    this.items.push({ value, min: Math.min(value, previous) });
  }

  pop(): number | undefined {
    return this.items.pop()?.value;
  }

  top(): number | undefined {
    return this.items.at(-1)?.value;
  }

  minimum(): number | undefined {
    return this.items.at(-1)?.min;
  }
}`,
    tips: [
      'If you keep a separate stack of minima, record equal minima too. Otherwise one pop can discard a minimum that still exists.',
      'Push 2 and then 7. A pop must return 7 even though the top pair also stores the minimum 2. Check that the next pop returns 2.',
      'The same pattern can support a range query on the whole stack. Store both the minimum and maximum at each depth and subtract them on demand.',
    ],
  },
  'queue-via-stacks': {
    intuition:
      'Use two stacks to process arrivals in order when you only have push and pop. Reversing a batch puts its oldest item on top. Delaying the next reversal until that batch is exhausted keeps newer arrivals behind it.',
    analysis:
      'With n queued items, the first dequeue can transfer all n in O(n) time. Each item pays for at most one transfer over its lifetime, giving O(1) amortized time per operation. The two stacks together hold O(n) items.',
    challenge:
      'Enqueue 1, 2, 3, dequeue once, and enqueue 4. Drain the queue. The remaining items should arrive in order 2, 3, 4.',
    sample: `(() => {
  const queue = new Queue<number>();
  queue.enqueue(1);
  queue.enqueue(2);
  const first = queue.dequeue();
  queue.enqueue(3);
  return [first, queue.dequeue(), queue.dequeue()];
})()`,
    benchmark: `(n: number) => {
  const queue = new Queue<number>();
  for (let i = 0; i < n; i++) queue.enqueue(i);
  return () => queue.dequeue();
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Time the first dequeue after n enqueues. The outgoing stack starts empty, forcing a worst-case transfer.',
    steps: [
      'Push new arrivals onto an incoming stack.',
      'When a dequeue finds the outgoing stack empty, pop every incoming item onto the outgoing stack. This reverses their order.',
      'Pop the outgoing stack to return the oldest item. Keep serving this stack until it empties.',
    ],
    example:
      'Enqueue 1 and 2. The first dequeue transfers both items and returns 1. Enqueue 3. The next dequeue still returns 2 from the outgoing stack. A final transfer returns 3, giving [1, 2, 3].',
    code: `class Queue<T> {
  private incoming: T[] = [];
  private outgoing: T[] = [];

  enqueue(value: T): void {
    this.incoming.push(value);
  }

  dequeue(): T | undefined {
    if (!this.outgoing.length) {
      while (this.incoming.length) {
        this.outgoing.push(this.incoming.pop()!);
      }
    }
    return this.outgoing.pop();
  }
}`,
    tips: [
      'A single dequeue can move n items. Across the whole operation sequence, each item moves between stacks at most once.',
      'To add peek, use the same transfer rule as dequeue and read the top outgoing value without popping it. Repeated peeks should agree.',
      'If undefined is a valid queue item, expose an empty check using both stack lengths. An undefined return alone leaves the caller guessing whether an item was removed.',
    ],
  },
  'postfix-evaluation': {
    intuition:
      'Postfix notation puts every operator after its operands. The stack holds the values of complete subexpressions in left-to-right order, so an operator can always reduce its last two entries to one value. This works even when subexpressions nest deeply.',
    analysis:
      'For n bounded-length tokens and constant-time arithmetic, each token costs O(1) work, for O(n) total time. All operands can precede every operator, requiring O(n) stack space.',
    challenge:
      'Run ["2", "7", "-", "2", "/"]. The result is −2. A positive result suggests reversed operands, while −3 suggests flooring negative division.',
    sample: "evaluatePostfix(['8', '3', '-', '2', '*'])",
    benchmark: `(n: number) => {
  const tokens = Array<string>((n + 1) / 2).fill('1')
    .concat(Array<string>((n - 1) / 2).fill('+'));
  return () => evaluatePostfix(tokens);
}`,
    sizes: [15, 31, 63, 127, 255, 511],
    model: (n) => n,
    scenario:
      'Each valid expression has n tokens. All operands come first, followed by enough additions to reduce the stack to one value.',
    steps: [
      'Read the tokens of a valid integer expression in order. Push each number.',
      'At an operator, pop the right operand first and then the left operand.',
      'Apply the operation and push its result. For integer division, truncate toward zero.',
      'The one remaining value is the result.',
    ],
    example:
      'For 8 3 - 2 *, subtract 3 from 8 to get 5. Push 2 and multiply the two remaining values to get 10.',
    code: `function evaluatePostfix(tokens: string[]): number {
  const stack: number[] = [];
  for (const token of tokens) {
    if (!['+', '-', '*', '/'].includes(token)) {
      stack.push(Number(token));
      continue;
    }
    const right = stack.pop()!;
    const left = stack.pop()!;
    switch (token) {
      case '+': stack.push(left + right); break;
      case '-': stack.push(left - right); break;
      case '*': stack.push(left * right); break;
      case '/': stack.push(Math.trunc(left / right)); break;
    }
  }
  return stack.pop()!;
}`,
    tips: [
      'Confirm the input is valid and division by zero is excluded. Test negative division because rounding down and truncation differ.',
      'For binary operators, check for two values before each operation and exactly one at the end. This catches both “2 +” and “2 3”.',
      'Match operators by the whole token. In “-3 2 -”, the first token is a signed number and only the last token requests subtraction.',
    ],
  },
  'next-greater-element': {
    intuition:
      'Use a monotonic stack for nearest-larger queries along a sequence. A value hidden behind a closer value at least as large can never answer a future query. Removing these dominated values leaves the nearest valid answer on top.',
    analysis:
      'The n values each enter the stack once and leave at most once, so the two loops together take O(n) time. A strictly increasing input retains all n candidates, using O(n) auxiliary space beyond the answer array.',
    challenge:
      'Try [2, 2, 3, 3]. Expect [3, 3, −1, −1]. Change the pop condition to strict inequality and see which equal neighbors now qualify.',
    sample: 'nextGreater([2, 1, 4, 3])',
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => i % 8);
  return () => nextGreater(values);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Use n values repeating 0 through 7 so that the scan both builds and clears groups of candidates.',
    steps: [
      'Scan from right to left with a stack of candidate values.',
      'Remove every candidate less than or equal to the current value. The current value is closer and at least as large for future queries.',
      'Record the top as the nearest greater value, or −1 if none remains.',
      'Push the current value for positions farther left.',
    ],
    example:
      'In [2, 1, 4, 3], the 4 removes the 3. Both 1 and 2 then see 4 as their first greater value. The result is [4, 4, −1, −1].',
    code: `function nextGreater(values: number[]): number[] {
  const stack: number[] = [];
  const result = Array<number>(values.length);
  for (let i = values.length - 1; i >= 0; i--) {
    while (stack.length && stack.at(-1)! <= values[i]) {
      stack.pop();
    }
    result[i] = stack.at(-1) ?? -1;
    stack.push(values[i]);
  }
  return result;
}`,
    tips: [
      'For the next greater or equal value, pop only strictly smaller candidates. If −1 can itself be an answer, use a distinct marker such as null for missing values.',
      'If you need distances, store indices and compare their values. After popping, subtract the current index from the surviving top index.',
      'For a circular array, scan right to left twice and write answers only on the second pass. In [3, 1, 2], the final 2 can then see 3 across the boundary.',
    ],
  },
  'daily-temperatures': {
    intuition:
      'Use this pattern to measure the wait until a higher reading arrives. The stack holds unresolved indices with temperatures in nonincreasing order. A warmer day resolves the colder entries at the top, and each resolution must be the first since those entries were still waiting.',
    analysis:
      'For n days, each index is pushed once and popped at most once. Stack work and result initialization take O(n) time. A cooling sequence keeps every index pending, so auxiliary space reaches O(n).',
    challenge:
      'Try [72, 72, 71, 74]. Both 72s wait for the last reading, so the answer is [3, 2, 1, 0].',
    sample: 'dailyTemperatures([70, 68, 72, 71])',
    benchmark: `(n: number) => {
  const readings = Array<number>(n).fill(70);
  readings[n - 1] = 71;
  return () => dailyTemperatures(readings);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario: 'Across n days, one final warm day resolves every earlier reading in a single burst.',
    steps: [
      'Initialize each answer to zero and keep a stack of indices awaiting a warmer day.',
      'When a reading exceeds the temperature at the top index, pop that index and record the difference in days.',
      'Keep resolving colder days, then push the current index. Any indices left at the end keep zero.',
    ],
    example:
      'For [70, 68, 72, 71], day 2 resolves both day 1 and day 0. Their waits are 1 and 2 days respectively, yielding [2, 1, 0, 0].',
    code: `function dailyTemperatures(temp: number[]): number[] {
  const waiting: number[] = [];
  const days = Array<number>(temp.length).fill(0);

  for (let i = 0; i < temp.length; i++) {
    while (waiting.length && temp[i] > temp[waiting.at(-1)!]) {
      const earlier = waiting.pop()!;
      days[earlier] = i - earlier;
    }
    waiting.push(i);
  }
  return days;
}`,
    tips: [
      'Store indices so you can calculate distances. Each index enters and leaves the stack at most once, even with the inner loop.',
      'If the top day is at least as warm as today, every day below it is also at least as warm. That lets the loop stop immediately.',
      'For irregularly spaced readings, keep the index stack and subtract timestamps when a warmer reading arrives. The index difference counts observations.',
    ],
  },
  'sliding-window-maximum': {
    intuition:
      'Use a monotonic deque when the window moves one step at a time and only its maximum matters. A newer value at least as large as an older one will outlast it, making the older candidate redundant. The front is always the largest unexpired candidate.',
    analysis:
      'Across n inputs each index enters the deque once and leaves at most once, giving O(n) time. The ring stores k indices for a width-k window, so working space is O(k). The output separately holds n − k + 1 maxima.',
    challenge:
      'Run [5, 5, 1, 2] with width 2. Expect [5, 5, 2]. The second 5 must stay available after the first expires.',
    sample: 'windowMax([4, 2, 3, 1], 3)',
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => (i * 13) % 31);
  return () => windowMax(values, 8);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Slide a fixed width of 8 across n readings from a repeating sequence that triggers removals at both ends.',
    steps: [
      'Maintain a double-ended queue of indices in increasing order, with their values in decreasing order.',
      'Remove the front index when it falls outside the window of width k.',
      'Remove smaller or equal values from the back. The new value lasts longer and can replace them.',
      'Append the new index. Once a full window exists, report the value at the front.',
    ],
    example:
      'In [4, 2, 3, 1] with k = 3, the 3 replaces 2 as a candidate. The first maximum is 4. Once 4 expires, 3 becomes the next maximum.',
    code: `function windowMax(a: number[], k: number): number[] {
  if (!Number.isInteger(k) || k < 1 || k > a.length) return [];
  const deque = new Array<number>(k);
  let head = 0, size = 0;
  const result: number[] = [];

  for (let i = 0; i < a.length; i++) {
    if (size && deque[head] <= i - k) {
      head = (head + 1) % k;
      size--;
    }
    while (size && a[deque[(head + size - 1) % k]] <= a[i]) {
      size--;
    }
    deque[(head + size) % k] = i;
    size++;
    if (i >= k - 1) result.push(a[deque[head]]);
  }
  return result;
}`,
    tips: [
      'A circular array makes front removal constant time. Calling Array.shift() can move all remaining elements on each removal.',
      'Try [9, 8, 7, 6] with k = 3. All three slots fill, so the oldest index must expire before the next write wraps around.',
      'To report the earliest index of a tied maximum, keep equal values in the deque. Remove only strictly smaller values from the back.',
    ],
  },
  'largest-histogram-rectangle': {
    intuition:
      'Every maximal rectangle has a shortest bar that determines its height. Keep potential heights on the stack until a shorter bar closes their right boundary. For tied heights the leftmost occurrence eventually gets the full width, so a maximal area is still considered.',
    analysis:
      'The scan examines n bars plus one sentinel. Each index can be pushed and popped only once, giving O(n) total time. Increasing heights keep n indices pending and use O(n) auxiliary space.',
    challenge:
      'Try [3, 3, 3]. The expected area is 9. Trace the three widths computed when the final zero closes the bars.',
    sample: 'largestRectangle([2, 1, 5, 6, 2])',
    benchmark: `(n: number) => {
  const bars = Array.from({ length: n }, (_, i) => i + 1);
  return () => largestRectangle(bars);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Use n increasing heights. The final zero closes every bar and the stack reaches its largest possible depth.',
    steps: [
      'Assume nonnegative heights and unit widths. Keep indices of bars in nondecreasing height order.',
      'When a shorter bar arrives, pop taller bars. Each popped height can extend up to the position before the current bar.',
      'Use the new stack top as the left boundary, or −1 if empty. Multiply the height by the number of bars between the boundaries.',
      'Process an extra zero-height bar at the end to close all remaining positive heights.',
    ],
    example:
      'For [2, 1, 5, 6, 2], the final 2 closes heights 6 and 5. Height 6 spans one bar, while height 5 spans two, giving a maximum area of 10.',
    code: `function largestRectangle(heights: number[]): number {
  const stack: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const current = heights[i] ?? 0;
    while (stack.length && heights[stack.at(-1)!] > current) {
      const height = heights[stack.pop()!];
      const left = stack.at(-1) ?? -1;
      best = Math.max(best, height * (i - left - 1));
    }
    if (i < heights.length) stack.push(i);
  }
  return best;
}`,
    tips: [
      'Try equal adjacent heights. With a strict pop condition, the leftmost equal bar eventually covers the whole run.',
      'With exclusive boundaries left and i, the rectangle spans left + 1 through i − 1. An empty stack gives left = −1 and a width of exactly i.',
      'For a binary matrix, count consecutive ones above and including each cell, resetting to zero at each zero. Run this histogram scan on each row of heights.',
    ],
  },
  'simplify-path': {
    intuition:
      'Use a stack to resolve parent-directory references in an absolute path. After each component, the stack describes the route from the root to the current directory. Moving up cancels exactly the last remaining directory, except at the root where it does nothing.',
    analysis:
      'For n input characters, splitting, processing and joining together take O(n) time. The split components and active directory stack use O(n) auxiliary space, even if the final path is short.',
    challenge:
      'Normalize "/../../a/..././b/..". The result is "/a/...". Three dots are a directory name, while exactly two dots move up.',
    sample: "simplifyPath('/a//b/.././c/')",
    benchmark: `(n: number) => {
  const path = '/a/b/../'.repeat(n / 8);
  return () => simplifyPath(path);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Repeat the eight-character segment /a/b/../ to produce an absolute path of n characters.',
    steps: [
      'Split the absolute path on slashes. Ignore empty names and single dots.',
      'For a double dot, remove the last directory if present. At the root, stay there.',
      'Push every other directory name. Join the names with slashes and restore the leading slash.',
    ],
    example:
      'In /a//b/.././c/, the double dot removes b and the single dot changes nothing. The remaining names form /a/c.',
    code: `function simplifyPath(path: string): string {
  const names: string[] = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') names.pop();
    else names.push(part);
  }
  return '/' + names.join('/');
}`,
    tips: [
      'This is lexical normalization for absolute paths. Resolving symbolic links requires filesystem information.',
      'For relative paths, preserve leading parent steps. Simplifying “../a” to “/a” would change where the path starts.',
      'Check that simplifying an already simplified absolute path leaves it unchanged. For example, “/a//b/..” becomes “/a” and stays “/a” on a second pass.',
    ],
  },
} satisfies Record<(typeof stacks)[number]['id'], LessonDetails>;
