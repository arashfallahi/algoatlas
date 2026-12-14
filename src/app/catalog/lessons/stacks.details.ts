import type { LessonDetails } from '../lesson';
import type { stacks } from './stacks';

export const details = {
  'valid-parentheses': {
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
    tip: 'Counting brackets loses nesting order. Try ([)] and ([]) to explain why the stack matters.',
  },
  'min-stack': {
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
    tip: 'If you keep a separate stack of minima, record equal minima too. Otherwise one pop can discard a minimum that still exists.',
  },
  'queue-via-stacks': {
    steps: [
      'Push new arrivals onto an incoming stack.',
      'When a dequeue finds the outgoing stack empty, pop every incoming item onto the outgoing stack. This reverses their order.',
      'Pop the outgoing stack to return the oldest item. Keep serving this stack until it empties.',
    ],
    example:
      'Enqueue 1 and 2. The first dequeue transfers both items and returns 1. Enqueue 3. The next dequeue still returns 2 from the outgoing stack.',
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
    tip: 'A single dequeue can move n items. Across the whole operation sequence, each item moves between stacks at most once.',
  },
  'postfix-evaluation': {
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
    tip: 'Confirm the input is valid and division by zero is excluded. Test negative division because rounding down and truncation differ.',
  },
  'next-greater-element': {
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
    tip: 'Clarify whether an equal value counts. For the next greater or equal value, pop only strictly smaller candidates.',
  },
  'daily-temperatures': {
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
    tip: 'Store indices so you can calculate distances. Each index enters and leaves the stack at most once, even with the inner loop.',
  },
  'sliding-window-maximum': {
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
    tip: 'A circular array makes front removal constant time. Calling Array.shift() can move all remaining elements on each removal.',
  },
  'largest-histogram-rectangle': {
    steps: [
      'Keep indices of bars in nondecreasing height order.',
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
    stack.push(i);
  }
  return best;
}`,
    tip: 'Try equal adjacent heights. With a strict pop condition, the leftmost equal bar eventually covers the whole run.',
  },
  'simplify-path': {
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
    tip: 'This is lexical normalization for absolute paths. Resolving symbolic links requires filesystem information.',
  },
} satisfies Record<(typeof stacks)[number]['id'], LessonDetails>;
