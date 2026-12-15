import type { sorting } from '../../catalog/lessons/sorting';
import { bubbleTrace } from '../bubble-sort/trace';
import { bars, frame, graph, range, row, type Frame } from '../trace';

function bubble() {
  const values = [4, 7, 2, 9, 5, 3, 8, 1, 6];
  const frames = [
    frame(
      'Compare neighboring values and swap them when they’re out of order.',
      bars('Values', values, [0, 1]),
    ),
  ];
  for (const step of bubbleTrace(values)) {
    const { values, pair, sortedFrom } = step;
    const active = pair === null ? [] : [pair, pair + 1];
    frames.push(
      frame(
        step.message,
        bars(
          'Values',
          values,
          active,
          range(sortedFrom, values.length),
          pair !== null && values[pair] > values[pair + 1] ? [pair, pair + 1] : undefined,
        ),
      ),
    );
  }
  return frames;
}

function sorted(values: number[]) {
  return frame(
    `Sorted! The values are ${values.join(', ')}.`,
    bars('Values', values, [], range(0, values.length)),
  );
}

function selection() {
  const a = [7, 3, 5, 2];
  const frames = [frame('Find the smallest remaining value for each position.', bars('Values', a))];
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    const done = range(0, i);
    for (let j = i + 1; j < a.length; j++) {
      const before = min;
      if (a[j] < a[min]) min = j;
      frames.push(
        frame(
          `Compare ${a[before]} and ${a[j]}. The minimum so far is ${a[min]}.`,
          bars('Values', a, [before, j], done),
        ),
      );
    }
    if (i !== min) {
      frames.push(
        frame(
          `Swap ${a[i]} with ${a[min]} to place the minimum at index ${i}.`,
          bars('Values', a, [i, min], done, [i, min]),
        ),
      );
      [a[i], a[min]] = [a[min], a[i]];
    } else {
      frames.push(
        frame(
          `${a[i]} is already the smallest remaining value. Leave it in place.`,
          bars('Values', a, [i], done),
        ),
      );
    }
  }
  return [...frames, sorted(a)];
}

function insertion() {
  const a = [2, 5, 8, 4];
  const frames = [
    frame(
      'Grow a sorted prefix. Make room for each new key by shifting larger values right.',
      bars('Values', a, [], [0]),
      row('Key', []),
    ),
  ];
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i;
    frames.push(
      frame(
        `Pick up ${key}. Compare it with the prefix on its left.`,
        { ...bars('Values', a, [i - 1], range(0, i - 1)), gap: i },
        row('Key', [key], [0]),
      ),
    );
    while (j > 0 && a[j - 1] > key) {
      const large = a[j - 1];
      a[j] = large;
      j--;
      // Keep the gap visible while the key is held outside the array.
      frames.push(
        frame(
          `${large} is larger than ${key}. Shift ${large} right and move the gap left.`,
          { ...bars('Values', a, [j + 1]), gap: j },
          row('Key', [key]),
        ),
      );
    }
    a[j] = key;
    frames.push(
      frame(
        `Insert ${key} at index ${j}. The first ${i + 1} values are in order.`,
        bars('Values', a, [], range(0, i + 1)),
        row('Key', []),
      ),
    );
  }
  return [...frames, sorted(a)];
}

function merge() {
  const values = [4, 1, 3, 2];
  const frames = [
    frame(
      'Split the array down to single values, then merge the sorted pieces.',
      bars('Values', values),
    ),
  ];
  function sort(a: number[]): number[] {
    if (a.length < 2) return a;
    const mid = Math.floor(a.length / 2);
    const first = a.slice(0, mid),
      second = a.slice(mid);
    frames.push(
      frame(
        `Split [${a.join(', ')}] at index ${mid}.`,
        row('Left', first),
        row('Right', second),
        row('Merged', []),
      ),
    );
    const left = sort(first),
      right = sort(second),
      result: number[] = [];
    let i = 0,
      j = 0;
    while (i < left.length || j < right.length) {
      const takeLeft = j === right.length || (i < left.length && left[i] <= right[j]);
      const next = takeLeft ? left[i] : right[j];
      const message =
        i === left.length || j === right.length
          ? `Only the ${takeLeft ? 'left' : 'right'} side has values left. Append ${next}.`
          : `Compare ${left[i]} and ${right[j]}. Take ${next} from the ${takeLeft ? 'left' : 'right'}.`;
      result.push(next);
      frames.push(
        frame(
          message,
          row('Left', left, takeLeft ? [i] : [], range(0, i)),
          row('Right', right, takeLeft ? [] : [j], range(0, j)),
          row('Merged', result, [result.length - 1]),
        ),
      );
      if (takeLeft) i++;
      else j++;
    }
    return result;
  }
  const result = sort(values);
  return [...frames, sorted(result)];
}

function quick() {
  const a = [4, 1, 3, 2];
  const done: number[] = [];
  const frames = [
    frame(
      'Partition around the last value, then sort the two sides independently.',
      bars('Values', a),
    ),
  ];
  function sort(lo: number, hi: number) {
    if (lo >= hi) {
      if (lo === hi) done.push(lo);
      return;
    }
    const pivot = a[hi];
    let p = lo;
    frames.push(
      frame(
        `Sort indices ${lo} through ${hi}. Choose ${pivot} as the pivot.`,
        bars('Values', a, [hi], done),
      ),
    );
    for (let j = lo; j < hi; j++) {
      if (a[j] < pivot) {
        frames.push(
          frame(
            j === p
              ? `${a[j]} is smaller than ${pivot}. Keep it on the left at index ${p}.`
              : `${a[j]} is smaller than ${pivot}. Swap it with ${a[p]} at index ${p}.`,
            bars('Values', a, [j, p], done, j === p ? undefined : [j, p]),
          ),
        );
        [a[p], a[j]] = [a[j], a[p]];
        p++;
      } else {
        frames.push(
          frame(
            `${a[j]} is at least ${pivot}. Leave it on the larger side.`,
            bars('Values', a, [j, hi], done),
          ),
        );
      }
    }
    if (p !== hi)
      frames.push(
        frame(
          `Swap the pivot ${pivot} with ${a[p]} at the partition boundary.`,
          bars('Values', a, [p, hi], done, [p, hi]),
        ),
      );
    [a[p], a[hi]] = [a[hi], a[p]];
    done.push(p);
    frames.push(
      frame(`The pivot ${pivot} is now fixed at index ${p}.`, bars('Values', a, [], done)),
    );
    sort(lo, p - 1);
    sort(p + 1, hi);
  }
  sort(0, a.length - 1);
  return [...frames, sorted(a)];
}

function heap() {
  const a = [3, 1, 4, 2];
  const positions = [
    [50, 0],
    [22, 50],
    [78, 50],
    [0, 100],
  ];
  let size = a.length;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      graph(
        a.map((value, i) => [value, positions[i][0], positions[i][1]]),
        range(1, size).map((i) => [Math.floor((i - 1) / 2), i]),
        active,
        range(size, a.length),
      ),
      row('Heap and sorted suffix', a, active, range(size, a.length)),
    );
  const frames = [show('Build a max heap. Each parent must be at least as large as its children.')];
  function sift(i: number) {
    while (2 * i + 1 < size) {
      let child = 2 * i + 1;
      if (child + 1 < size && a[child + 1] > a[child]) child++;
      if (a[i] >= a[child]) {
        frames.push(
          show(`${a[i]} is already at least as large as ${a[child]}. Stop here.`, [i, child]),
        );
        break;
      }
      frames.push(show(`Swap parent ${a[i]} with its largest child, ${a[child]}.`, [i, child]));
      [a[i], a[child]] = [a[child], a[i]];
      i = child;
    }
  }
  for (let i = Math.floor(size / 2) - 1; i >= 0; i--) sift(i);
  while (size > 1) {
    const end = size - 1;
    frames.push(
      show(`The root ${a[0]} is the maximum. Swap it with ${a[end]} at the end of the heap.`, [
        0,
        end,
      ]),
    );
    [a[0], a[end]] = [a[end], a[0]];
    size--;
    frames.push(
      show(
        `${a[end]} is in its final position. The heap now has ${size} ${size === 1 ? 'value' : 'values'}.`,
        [0],
      ),
    );
    sift(0);
  }
  size = 0;
  frames.push(
    show(`The last remaining value is the smallest. The sorted array is [${a.join(', ')}].`),
  );
  return frames;
}

function counting() {
  const a = [2, -1, 2, 0];
  const min = Math.min(...a),
    keys = range(min, Math.max(...a) + 1);
  const counts = keys.map(() => 0);
  let written = 0;
  const show = (message: string, active: number[] = [], bucket: number[] = []) =>
    frame(
      message,
      row('Values', a, active, range(0, written)),
      row('Keys', keys, bucket),
      row('Counts', counts, bucket),
    );
  const frames = [
    show(
      `Count each integer from ${min} to ${keys.at(-1)}. Offset the keys so ${min} goes in slot 0.`,
    ),
  ];
  a.forEach((value, i) => {
    const slot = value - min;
    counts[slot]++;
    frames.push(show(`Read ${value}. Its count increases to ${counts[slot]}.`, [i], [slot]));
  });
  counts.forEach((count, k) => {
    if (!count) frames.push(show(`Skip ${keys[k]} because its count is zero.`, [], [k]));
    for (let j = 0; j < count; j++) {
      a[written] = keys[k];
      frames.push(
        show(
          `Write ${keys[k]} to index ${written}. This is copy ${j + 1} of ${count}.`,
          [written],
          [k],
        ),
      );
      written++;
    }
  });
  frames.push(show(`Every count is accounted for. The sorted array is [${a.join(', ')}].`));
  return frames;
}

function radix() {
  let a = [21, 12, 11];
  const max = Math.max(...a);
  const buckets = Array.from({ length: 10 }, (): number[] => []);
  // Only digits 1 and 2 occur in this example. Keep both buckets in view.
  function show(
    message: string,
    { index, digit, finished }: { index?: number; digit?: number; finished?: boolean } = {},
  ) {
    return frame(
      message,
      bars('Values', a, index === undefined ? [] : [index], finished ? range(0, a.length) : []),
      ...[1, 2].map((k) =>
        row(`Bucket ${k}`, buckets[k], k === digit ? [buckets[k].length - 1] : []),
      ),
    );
  }
  const frames = [show('Sort by the ones digit first. Keep equal digits in their original order.')];
  for (let place = 1; place <= max; place *= 10) {
    for (const [i, n] of a.entries()) {
      const digit = Math.floor(n / place) % 10;
      buckets[digit].push(n);
      frames.push(
        show(
          `The ${place === 1 ? 'ones' : 'tens'} digit of ${n} is ${digit}. Append it to bucket ${digit}.`,
          { index: i, digit },
        ),
      );
    }
    a = buckets.flat();
    frames.push(show('Read the buckets from lowest to highest, preserving the order inside each.'));
    for (const bucket of buckets) bucket.length = 0;
  }
  frames.push(
    show(`Both digit passes are complete. The sorted array is [${a.join(', ')}].`, {
      finished: true,
    }),
  );
  return frames;
}

export const traces = {
  'bubble-sort': bubble,
  'selection-sort': selection,
  'insertion-sort': insertion,
  'merge-sort': merge,
  'quick-sort': quick,
  'heap-sort': heap,
  'counting-sort': counting,
  'radix-sort': radix,
} satisfies Record<(typeof sorting)[number]['id'], () => Frame[]>;
