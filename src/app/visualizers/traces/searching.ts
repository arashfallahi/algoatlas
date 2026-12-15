import type { searching } from '../../catalog/lessons/searching';
import { bars, frame, range, row, type Frame } from '../trace';

// Keep each index under its original bar as the candidate interval shrinks.
function inspect(values: number[], message: string, lo: number, hi: number, active: number[] = []) {
  const candidates = values.map((_, i) => (i >= lo && i <= hi ? i : '·'));
  return frame(
    message,
    bars('Values', values, active),
    row('Candidate indices', candidates, active),
  );
}

function linearSearch() {
  const values = [8, 2, 6, 2],
    target = 2;
  const last = values.length - 1;
  const frames = [
    inspect(values, 'Find the first 2 in this unsorted array. Start at index 0.', 0, last),
  ];
  for (const [i, value] of values.entries()) {
    frames.push(inspect(values, `Check index ${i}. Does ${value} equal ${target}?`, i, last, [i]));
    if (value === target) {
      frames.push(
        inspect(
          values,
          `The first ${target} is at index ${i}. Stop before checking later duplicates.`,
          i,
          i,
          [i],
        ),
      );
      break;
    }
    frames.push(
      inspect(
        values,
        `${value} differs from ${target}. Rule out index ${i} and move right.`,
        i + 1,
        last,
      ),
    );
  }
  return frames;
}

function binarySearch() {
  const values = [1, 4, 6, 8, 9],
    target = 8;
  let lo = 0,
    hi = values.length - 1;
  const frames = [
    inspect(values, 'Find 8 in ascending order. Both endpoints are possible matches.', lo, hi),
  ];
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = values[mid];
    frames.push(
      inspect(
        values,
        `The midpoint of indices ${lo} through ${hi} is ${mid}. It holds ${value}.`,
        lo,
        hi,
        [mid],
      ),
    );
    if (value === target) {
      frames.push(
        inspect(values, `${value} matches the target. Return index ${mid}.`, mid, mid, [mid]),
      );
      break;
    }
    if (value < target) {
      lo = mid + 1;
      frames.push(
        inspect(values, `${value} < ${target}. Discard everything through index ${mid}.`, lo, hi),
      );
    } else {
      hi = mid - 1;
      frames.push(
        inspect(
          values,
          `${value} > ${target}. Discard index ${mid} and everything to its right.`,
          lo,
          hi,
        ),
      );
    }
  }
  return frames;
}

function insertionPoint(upper: boolean) {
  const values = [1, 3, 3, 8],
    target = 3;
  const positions = range(0, values.length + 1);
  let lo = 0,
    hi = values.length;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      row('Sorted values and end position', [...values, 'end'], active),
      row(
        'Possible insertion indices',
        positions.map((i) => (i >= lo && i <= hi ? i : '·')),
        active,
      ),
    );
  const frames = [
    show(
      upper
        ? 'Insert 3 after its duplicates. Find the first value greater than 3.'
        : 'Insert 3 before its duplicates. Find the first value at least 3.',
    ),
  ];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = values[mid];
    if (upper ? value <= target : value < target) {
      frames.push(
        show(
          `${value} ${upper ? '≤' : '<'} ${target}. Skip through index ${mid} and search to its right.`,
          [mid],
        ),
      );
      lo = mid + 1;
    } else {
      frames.push(
        show(
          `${value} ${upper ? '>' : '≥'} ${target}. Keep index ${mid} as an option and check for an earlier one.`,
          [mid],
        ),
      );
      hi = mid;
    }
  }
  frames.push(
    show(
      `The bounds meet at index ${lo}. Insert here, ${upper ? 'after' : 'before'} both copies of ${target}.`,
      [lo],
    ),
  );
  return frames;
}

function rotatedSearch() {
  const values = [5, 6, 7, 1, 2, 3, 4],
    target = 6;
  let lo = 0,
    hi = values.length - 1;
  const frames = [
    inspect(
      values,
      'Find 6 in a rotated array of distinct numbers. One half is always sorted.',
      lo,
      hi,
    ),
  ];
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    frames.push(inspect(values, `The middle index ${mid} holds ${values[mid]}.`, lo, hi, [mid]));
    if (values[mid] === target) {
      frames.push(inspect(values, `Found ${target}. Return index ${mid}.`, mid, mid, [mid]));
      break;
    }
    const leftSorted = values[lo] <= values[mid];
    const start = leftSorted ? lo : mid;
    const end = leftSorted ? mid : hi;
    const inside = values[start] <= target && target <= values[end];
    frames.push(
      inspect(
        values,
        `The sorted ${leftSorted ? 'left' : 'right'} half runs from ${values[start]} to ${values[end]}. It ${inside ? 'includes' : 'excludes'} ${target}.`,
        lo,
        hi,
        range(start, end + 1),
      ),
    );
    if (inside === leftSorted) hi = mid - 1;
    else lo = mid + 1;
    frames.push(
      inspect(values, `Keep indices ${lo} through ${hi} and try the new midpoint.`, lo, hi),
    );
  }
  return frames;
}

function peakFinding() {
  const values = [2, 5, 7, 4];
  let lo = 0,
    hi = values.length - 1;
  const frames = [
    inspect(values, 'Find a peak by comparing each midpoint with its right neighbor.', lo, hi),
  ];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const left = values[mid],
      right = values[mid + 1];
    const rising = left < right;
    const message = rising
      ? `${left} < ${right}. The slope rises, so a peak must exist to the right of index ${mid}.`
      : `${left} > ${right}. The slope falls, so keep index ${mid} and the part to its left.`;
    frames.push(inspect(values, message, lo, hi, [mid, mid + 1]));
    if (rising) lo = mid + 1;
    else hi = mid;
  }
  frames.push(
    inspect(values, `${values[lo]} beats both neighbors. The peak is at index ${lo}.`, lo, hi, [
      lo,
    ]),
  );
  return frames;
}

function firstFeasible() {
  const values = range(1, 9);
  const squares = Array<string | number>(values.length).fill('·');
  let lo = 1,
    hi = 8;
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      row(
        'Candidates',
        values.map((n) => (n >= lo && n <= hi ? n : '·')),
        active,
      ),
      row('Tested squares', squares, active),
    );
  const frames = [show('Find the smallest number from 1 to 8 whose square reaches 20.')];
  squares[hi - 1] = hi * hi;
  frames.push(
    show(`${hi}² = ${hi * hi} ≥ 20. The upper bound passes, so a solution exists.`, [hi - 1]),
  );
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const square = mid * mid;
    squares[mid - 1] = square;
    if (square >= 20) {
      frames.push(
        show(`${mid}² = ${square} ≥ 20. Keep ${mid} and try to find a smaller solution.`, [
          mid - 1,
        ]),
      );
      hi = mid;
    } else {
      frames.push(
        show(`${mid}² = ${square} < 20. Discard ${mid} and every smaller number.`, [mid - 1]),
      );
      lo = mid + 1;
    }
  }
  frames.push(
    show(`The bounds meet at ${lo}. Its square is ${lo * lo}, and every smaller candidate fails.`, [
      lo - 1,
    ]),
  );
  return frames;
}

function quickselect() {
  const values = [6, 1, 4, 3],
    rank = 2,
    target = rank - 1;
  let lo = 0,
    hi = values.length - 1;
  const frames = [
    inspect(values, 'Find the second smallest value. Rank 2 corresponds to index 1.', lo, hi),
  ];
  while (lo <= hi) {
    // Replay the same legal pivot choices on each visit.
    const index = Math.ceil((lo + hi) / 2),
      pivot = values[index];
    const show = (message: string, active: number[], swap?: readonly [number, number]) =>
      frame(
        message,
        bars(`Partition around ${pivot}`, values, active, [], swap),
        row(
          'Target index',
          values.map((_, i) => (i >= lo && i <= hi ? i : '·')),
          [target],
        ),
      );
    frames.push(
      show(`This run picks ${pivot} as the pivot. Group smaller, equal and larger values.`, [
        index,
      ]),
    );
    let left = lo,
      i = lo,
      right = hi;
    while (i <= right) {
      const current = values[i];
      if (current === pivot) {
        frames.push(show(`${current} equals the pivot. Leave it in the middle group.`, [i]));
        i++;
        continue;
      }
      const smaller = current < pivot;
      const to = smaller ? left : right;
      const side = smaller ? 'left' : 'right';
      if (i !== to) {
        frames.push(
          show(`${current} belongs on the ${side}. Swap it with ${values[to]}.`, [i, to], [i, to]),
        );
        [values[i], values[to]] = [values[to], values[i]];
      } else {
        frames.push(show(`${current} already belongs on the ${side}. Keep it here.`, [i]));
      }
      if (smaller) {
        left++;
        i++;
      } else right--;
    }
    if (target < left) hi = left - 1;
    else if (target > right) lo = right + 1;
    else {
      frames.push(
        show(`Index ${target} lies in the pivot group. The second smallest value is ${pivot}.`, [
          target,
        ]),
      );
      break;
    }
    frames.push(
      inspect(
        values,
        `Index ${target} is outside the pivot group. Search only the remaining candidates.`,
        lo,
        hi,
        range(lo, hi + 1),
      ),
    );
  }
  return frames;
}

export const traces = {
  'linear-search': linearSearch,
  'binary-search': binarySearch,
  'lower-bound': () => insertionPoint(false),
  'upper-bound': () => insertionPoint(true),
  'rotated-search': rotatedSearch,
  'peak-finding': peakFinding,
  'binary-search-on-answer': firstFeasible,
  quickselect,
} satisfies Record<(typeof searching)[number]['id'], () => Frame[]>;
