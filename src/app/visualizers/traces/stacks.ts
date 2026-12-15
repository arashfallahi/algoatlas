import type { stacks } from '../../catalog/lessons/stacks';
import { bars, frame, range, row, type Frame } from '../trace';

function top(items: readonly unknown[]) {
  return items.length ? [items.length - 1] : [];
}

export const traces = {
  'valid-parentheses'() {
    const brackets = [...'([)]'];
    const closes = new Map([
      ['(', ')'],
      ['[', ']'],
      ['{', '}'],
    ]);
    const stack: string[] = [];
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row('Brackets', brackets, active),
        row('Expected closers · top at right', stack, top(stack)),
      );
    const frames = [
      show('Are the brackets nested correctly? The latest open bracket must close first.'),
    ];
    for (const [i, bracket] of brackets.entries()) {
      const close = closes.get(bracket);
      if (close) {
        stack.push(close);
        frames.push(show(`Read “${bracket}”. Push its expected closer “${close}”.`, [i]));
      } else {
        const expected = stack.at(-1);
        frames.push(show(`Compare “${bracket}” with “${expected}” at the top of the stack.`, [i]));
        if (stack.pop() !== bracket) {
          frames.push(
            show(
              `Popped “${expected}” but found “${bracket}”. The nesting is invalid. Return false.`,
              [i],
            ),
          );
          break;
        }
      }
    }
    return frames;
  },

  'min-stack'() {
    const operations = [5, 2, 2, 'pop', 'pop'] as const;
    const values: number[] = [],
      minima: number[] = [];
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row('Push or pop', operations, active),
        row('Stack · top at right', values, top(values)),
        row('Saved minimum', minima, top(minima)),
      );
    const frames = [show('Push 5, 2 and 2. What minimum remains after each of two pops?')];
    for (const [i, operation] of operations.entries()) {
      if (operation === 'pop') {
        const removed = values.pop();
        minima.pop();
        frames.push(
          show(
            `Pop ${removed} with its saved minimum. The new top gives a minimum of ${minima.at(-1)}.`,
            [i],
          ),
        );
      } else {
        const minimum = Math.min(operation, minima.at(-1) ?? operation);
        values.push(operation);
        minima.push(minimum);
        frames.push(
          show(`Push ${operation} and store ${minimum} as the minimum at this depth.`, [i]),
        );
      }
    }
    frames.push(show('The first pop kept the minimum at 2. The second restored it to 5.'));
    return frames;
  },

  'queue-via-stacks'() {
    const incoming = [1],
      outgoing: number[] = [],
      served: number[] = [];
    const show = (message: string) =>
      frame(
        message,
        row('Incoming · top at right', incoming, top(incoming)),
        row('Outgoing · top at right', outgoing, top(outgoing)),
        row('Served', served, top(served)),
      );
    const frames = [show('Queue 1 first. Use two stacks to serve 1, 2 and 3 in arrival order.')];
    for (const operation of [2, 'serve', 3, 'serve', 'serve'] as const) {
      if (operation !== 'serve') {
        incoming.push(operation);
        frames.push(show(`Push ${operation} onto the incoming stack.`));
        continue;
      }
      if (!outgoing.length) {
        frames.push(show('The outgoing stack is empty. Reverse the incoming batch onto it.'));
        while (incoming.length) {
          const value = incoming.pop()!;
          outgoing.push(value);
          frames.push(show(`Pop ${value} from incoming and push it onto outgoing.`));
        }
      }
      const value = outgoing.pop()!;
      served.push(value);
      frames.push(
        show(`Serve ${value} from the top of outgoing. It arrived first among the waiting items.`),
      );
    }
    frames.push(show(`The queue is empty. The serving order was ${served.join(', ')}.`));
    return frames;
  },

  'postfix-evaluation'() {
    const tokens = [8, 3, '−', 2, '×'] as const;
    const stack: number[] = [];
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row('Postfix tokens', tokens, active),
        row('Stack · top at right', stack, top(stack)),
      );
    const frames = [
      show('Evaluate 8 3 − 2 ×. Each operator uses the last two values on the stack.'),
    ];
    for (const [i, token] of tokens.entries()) {
      if (typeof token === 'number') {
        stack.push(token);
        frames.push(show(`Push ${token} onto the stack.`, [i]));
      } else {
        const right = stack.pop()!,
          left = stack.pop()!;
        const result = token === '−' ? left - right : left * right;
        stack.push(result);
        frames.push(
          show(
            `Pop ${right}, then ${left}. Compute ${left} ${token} ${right} = ${result} and push the result.`,
            [i],
          ),
        );
      }
    }
    frames.push(show(`One value remains. The expression evaluates to ${stack[0]}.`));
    return frames;
  },

  'next-greater-element'() {
    const values = [2, 1, 4, 3],
      stack: number[] = [];
    const result = Array<string | number>(values.length).fill('·');
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row('Values', values, active),
        row('Candidates · top at right', stack, top(stack)),
        row('Next greater', result, active),
      );
    const frames = [
      show('Scan right to left. Find the first larger neighbor to the right of each value.'),
    ];
    for (let i = values.length - 1; i >= 0; i--) {
      const value = values[i];
      while (stack.length && stack.at(-1)! <= value) {
        const popped = stack.pop();
        frames.push(show(`Drop ${popped}. The closer ${value} is at least as large.`, [i]));
      }
      const greater = stack.at(-1);
      result[i] = greater ?? -1;
      stack.push(value);
      frames.push(
        show(
          greater === undefined
            ? `No larger candidate. Write −1, then push ${value}.`
            : `The top gives ${greater} as the next greater value. Push ${value}.`,
          [i],
        ),
      );
    }
    frames.push(
      show(`The next greater values are [${result.join(', ')}]. A −1 means none exists.`),
    );
    return frames;
  },

  'daily-temperatures'() {
    const readings = [70, 68, 72, 71],
      waiting: number[] = [];
    const days = Array<number>(readings.length).fill(0);
    const show = (message: string, active: number[] = [], resolved: number[] = []) =>
      frame(
        message,
        row('Temperature', readings, active),
        row('Waiting indices', waiting, top(waiting)),
        row('Days until warmer', days, resolved),
      );
    const frames = [show('How many days until a warmer reading? Start every wait at zero.')];
    for (const [i, temp] of readings.entries()) {
      while (waiting.length && temp > readings[waiting.at(-1)!]) {
        const earlier = waiting.pop()!;
        days[earlier] = i - earlier;
        frames.push(
          show(
            `${temp} beats ${readings[earlier]}. The wait from day ${earlier} is ${i} − ${earlier} = ${days[earlier]}.`,
            [earlier, i],
            [earlier],
          ),
        );
      }
      waiting.push(i);
      frames.push(
        show(`Push index ${i}. Day ${i} now waits for a temperature above ${temp}.`, [i]),
      );
    }
    frames.push(
      show(`The last two days stay at zero. The waits are [${days.join(', ')}].`, waiting),
    );
    return frames;
  },

  'sliding-window-maximum'() {
    const values = [4, 2, 3, 1],
      width = 3;
    const deque = new Array<number>(width),
      result: number[] = [];
    let head = 0,
      size = 0;
    const slot = (offset: number) => (head + offset) % width;
    const show = (message: string, window: number[]) => {
      const indices = range(0, size).map((offset) => deque[slot(offset)]);
      return frame(
        message,
        row('Window of three', values, window),
        row(
          'Deque · index → value',
          indices.map((i) => `${i}→${values[i]}`),
          size ? [0] : [],
        ),
        row('Maxima', result, top(result)),
      );
    };
    const frames = [
      show('Find the largest value in each window of three. Keep the best index at the front.', []),
    ];
    for (const [i, value] of values.entries()) {
      const window = range(Math.max(0, i - width + 1), i + 1);
      if (size && deque[head] <= i - width) {
        const expired = deque[head];
        head = slot(1);
        size--;
        frames.push(
          show(
            `Index ${expired} left the window. Remove ${values[expired]} from the front.`,
            window,
          ),
        );
      }
      while (size && values[deque[slot(size - 1)]] <= value) {
        size--;
        const removed = deque[slot(size)];
        frames.push(
          show(
            `Remove ${values[removed]} from the back. The newer ${value} is at least as large.`,
            window,
          ),
        );
      }
      deque[slot(size)] = i;
      size++;
      if (window.length === width) {
        const maximum = values[deque[head]];
        result.push(maximum);
        frames.push(
          show(`Append index ${i}. The front gives this window’s maximum, ${maximum}.`, window),
        );
      } else {
        frames.push(
          show(
            `Append index ${i} for value ${value}. The window still needs ${width - window.length} more.`,
            window,
          ),
        );
      }
    }
    frames.push(show(`The two windows have maxima [${result.join(', ')}].`, []));
    return frames;
  },

  'largest-histogram-rectangle'() {
    const heights = [2, 1, 5, 6, 2, 0];
    const stack: number[] = [];
    let best = 0,
      winner: number[] = [];
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        bars('Heights · final 0 closes bars', heights, active),
        row('Stack of indices', stack, top(stack)),
        row('Best area', [best]),
      );
    const frames = [
      show('Find the largest rectangle under adjacent bars. A shorter bar closes taller ones.'),
    ];
    for (const [i, current] of heights.entries()) {
      while (stack.length && heights[stack.at(-1)!] > current) {
        const height = heights[stack.pop()!];
        const start = (stack.at(-1) ?? -1) + 1;
        const span = range(start, i);
        const area = height * span.length;
        if (area > best) {
          best = area;
          winner = span;
        }
        frames.push(
          show(
            `Height ${current} closes height ${height}. The rectangle covers ${height} × ${span.length} = ${area}.`,
            span,
          ),
        );
      }
      if (i < heights.length - 1) {
        stack.push(i);
        frames.push(show(`Push index ${i}. Height ${current} can still extend to the right.`, [i]));
      }
    }
    frames.push(
      show(`Two adjacent bars support height 5. The largest rectangle has area ${best}.`, winner),
    );
    return frames;
  },

  'simplify-path'() {
    const path = '/a//b/.././c/';
    const parts = path.split('/');
    const names: string[] = [];
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row(
          'Parts · ∅ means empty',
          parts.map((part) => part || '∅'),
          active,
        ),
        row('Directory stack', names, top(names)),
      );
    const frames = [show(`Simplify ${path} by splitting at each slash. Start at the root.`)];
    for (const [i, part] of parts.entries()) {
      if (!part || part === '.') {
        frames.push(
          show(!part ? 'Skip the empty part.' : 'A single dot means stay in this directory.', [i]),
        );
      } else if (part === '..') {
        const removed = names.pop();
        frames.push(show(`Two dots move up one level. Remove “${removed}”.`, [i]));
      } else {
        names.push(part);
        frames.push(show(`Enter directory “${part}”. Push its name onto the stack.`, [i]));
      }
    }
    frames.push(
      show(`Join the remaining names with slashes. The absolute path is /${names.join('/')}.`),
    );
    return frames;
  },
} satisfies Record<(typeof stacks)[number]['id'], () => Frame[]>;
