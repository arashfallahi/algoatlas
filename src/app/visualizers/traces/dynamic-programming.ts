import type { dynamicProgramming } from '../../catalog/lessons/dynamic-programming';
import { frame, grid, range, row, type Frame } from '../trace';

function fibonacci() {
  const indices = range(0, 6);
  const values = [0, 1];
  const show = (message: string, active: number[]) =>
    frame(
      message,
      row('Index', indices, active),
      row(
        'Fibonacci number',
        indices.map((i) => values[i] ?? '·'),
        active,
      ),
    );
  const frames = [show('Find F(4). Start with F(0) = 0 and F(1) = 1.', [0, 1])];
  for (let i = 0; i < 4; i++) {
    const a = values[i],
      b = values[i + 1];
    values.push(a + b);
    frames.push(
      show(`Add ${a} + ${b} = ${a + b}. Shift the pair to (${b}, ${a + b}).`, [i + 1, i + 2]),
    );
  }
  frames.push(show(`After four shifts the first number is F(4) = ${values[4]}.`, [4]));
  return frames;
}

function climb() {
  const stairs = range(0, 5);
  const ways = [1, 1];
  const show = (message: string, i: number) =>
    frame(
      message,
      row('Stair', stairs, [i]),
      row(
        'Ways to arrive',
        stairs.map((j) => ways[j] ?? '·'),
        [i],
        range(Math.max(0, i - 2), i),
      ),
    );
  const frames = [
    show('Climb four stairs in jumps of one or two. Start with one way each to reach 0 and 1.', 1),
  ];
  for (let i = 2; i < stairs.length; i++) {
    ways[i] = ways[i - 1] + ways[i - 2];
    frames.push(
      show(
        `Reach stair ${i} from ${i - 1} or ${i - 2}. That gives ${ways[i - 1]} + ${ways[i - 2]} = ${ways[i]} routes.`,
        i,
      ),
    );
  }
  return frames;
}

function rob() {
  const houses = [2, 7, 9, 3, 1];
  const best: number[] = [];
  const show = (message: string, active: number[]) =>
    frame(
      message,
      row('House value', houses, active),
      row(
        'Best total so far',
        houses.map((_, i) => best[i] ?? '·'),
        active,
      ),
    );
  const frames = [show('Collect the largest total without taking neighboring houses.', [])];
  houses.forEach((value, i) => {
    const skip = best[i - 1] ?? 0;
    const older = best[i - 2] ?? 0;
    const take = older + value;
    best[i] = Math.max(skip, take);
    frames.push(
      show(
        `Skip for ${skip} or take ${value} with the earlier ${older} for ${take}. Keep ${best[i]}.`,
        [i],
      ),
    );
  });
  frames.push(
    frame(
      `Taking 2, 9 and 1 earns the maximum of ${best.at(-1)}.`,
      row('Selected houses', houses, [0, 2, 4]),
      row('Best total so far', best, [best.length - 1]),
    ),
  );
  return frames;
}

function coinChange() {
  const amounts = range(0, 7);
  const coins = [1, 3, 4];
  const best = amounts.map((a) => (a === 0 ? 0 : Infinity));
  const show = (
    message: string,
    active: number[] = [],
    source: number[] = [],
    coin: number[] = [],
  ) =>
    frame(
      message,
      row('Coin values', coins, coin),
      row('Amount', amounts, active),
      row(
        'Fewest coins',
        best.map((n) => (n === Infinity ? '∞' : n)),
        active,
        source,
      ),
    );
  const frames = [show('Make 6 with as few coins as possible. Amount zero needs no coins.', [0])];
  for (const a of amounts.slice(1)) {
    coins.forEach((coin, i) => {
      if (coin > a) return;
      const count = best[a - coin] + 1;
      const improved = count < best[a];
      best[a] = Math.min(best[a], count);
      frames.push(
        show(
          `Try coin ${coin} for ${a}. The rest needs ${best[a - coin]}, giving ${count}. ${improved ? 'Update to' : 'Keep'} ${best[a]}.`,
          [a],
          [a - coin],
          [i],
        ),
      );
    });
  }
  frames.push(show(`The minimum is ${best[6]} coins. Use 3 twice to make 6.`, [6], [3], [1]));
  return frames;
}

function knapsack() {
  const items = [
    [2, 3],
    [3, 4],
    [4, 5],
  ];
  const capacities = range(0, 6);
  const best = capacities.map(() => 0);
  const show = (
    message: string,
    selected: number[],
    active: number[] = [],
    source: number[] = [],
  ) =>
    frame(
      message,
      row(
        'Weight / value',
        items.map((pair) => pair.join('/')),
        selected,
      ),
      row('Capacity', capacities, active),
      row('Best value', best, active, source),
    );
  const frames = [
    show('Fill a bag of capacity 5. Scan backward so each item can be used only once.', []),
  ];
  items.forEach(([weight, value], i) => {
    for (let w = 5; w >= weight; w--) {
      const skip = best[w],
        take = best[w - weight] + value;
      best[w] = Math.max(skip, take);
      frames.push(
        show(
          `At capacity ${w}, compare ${skip} with ${best[w - weight]} + ${value} for taking this item. Keep ${best[w]}.`,
          [i],
          [w],
          [w - weight],
        ),
      );
    }
  });
  frames.push(
    show(`Weights 2 and 3 fit exactly and give the highest value, ${best[5]}.`, [0, 1], [5]),
  );
  return frames;
}

function increasingSubsequence() {
  const values = [4, 1, 5, 2, 3];
  const tails: number[] = [];
  const show = (message: string, active: number[] = [], tail: number[] = []) =>
    frame(message, row('Sequence', values, active), row('Smallest tail by length', tails, tail));
  const frames = [
    show(
      'Find the longest increasing subsequence. Keep the smallest ending value for each length.',
    ),
  ];
  values.forEach((value, i) => {
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (tails[mid] < value) lo = mid + 1;
      else hi = mid;
      frames.push(
        show(
          `Compare ${value} with tail ${tails[mid]}. ${tails[mid] < value ? 'Search to the right.' : 'Keep this slot or look earlier.'}`,
          [i],
          [mid],
        ),
      );
    }
    const action = lo === tails.length ? `Append ${value}` : `Replace ${tails[lo]} with ${value}`;
    tails[lo] = value;
    frames.push(show(`${action} as the best tail for length ${lo + 1}.`, [i], [lo]));
  });
  frames.push(
    show(
      `The longest increasing subsequence has length ${tails.length}. One example is 1, 2, 3.`,
      [1, 3, 4],
    ),
  );
  return frames;
}

// Keep the full history visible even though each recurrence only reads two rows.
function prefixTable(task: 'lcs' | 'edits') {
  const edits = task === 'edits';
  const [a, b] = edits ? ['cat', 'cuts'] : ['abcde', 'ace'];
  const table = range(0, a.length + 1).map((i) =>
    range(0, b.length + 1).map((j) => (i && j ? NaN : edits ? i + j : 0)),
  );
  const cell = (i: number, j: number) => (i + 1) * (b.length + 2) + j + 1;
  const show = (message: string, active: number[] = [], sources: number[] = []) =>
    frame(
      message,
      grid(
        edits ? 'Edits between prefixes' : 'Shared length by prefix',
        [
          ['↘', 'ε', ...b],
          ...table.map((line, i) => [
            a[i - 1] ?? 'ε',
            ...line.map((n) => (Number.isNaN(n) ? '·' : n)),
          ]),
        ],
        active,
        sources,
      ),
    );
  const frames = [
    show(
      edits
        ? `Change “${a}” to “${b}”. From the empty string ε, insert each letter. To reach ε, delete each letter.`
        : `Compare “${a}” with “${b}”. The empty string ε shares zero letters with every prefix.`,
    ),
  ];
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const diagonal = table[i - 1][j - 1],
        up = table[i - 1][j],
        left = table[i][j - 1];
      const match = a[i - 1] === b[j - 1];
      const sources = [];
      let action: string;
      if (match) {
        table[i][j] = edits ? diagonal : diagonal + 1;
        action = edits ? 'Keep the diagonal cost' : 'Add 1 to the diagonal';
        sources.push(cell(i - 1, j - 1));
      } else {
        table[i][j] = edits ? 1 + Math.min(diagonal, up, left) : Math.max(up, left);
        action = edits
          ? 'Add 1 to the minimum of left, top and diagonal'
          : 'Keep the larger of top and left';
        sources.push(cell(i - 1, j), cell(i, j - 1));
        if (edits) sources.push(cell(i - 1, j - 1));
      }
      frames.push(
        show(
          `${a[i - 1]} ${match ? '=' : '≠'} ${b[j - 1]}. ${action} to get ${table[i][j]}.`,
          [cell(i, j)],
          sources,
        ),
      );
    }
  }
  const answer = table[a.length][b.length];
  frames.push(
    show(
      edits
        ? `The minimum is ${answer} edits. Replace “a” with “u” and append “s”.`
        : `Skip “b” and “d” to keep “ace”. Its length ${answer} is optimal.`,
      [cell(a.length, b.length)],
    ),
  );
  return frames;
}

export const traces = {
  fibonacci,
  'climbing-stairs': climb,
  'house-robber': rob,
  'coin-change': coinChange,
  knapsack,
  'longest-increasing-subsequence': increasingSubsequence,
  'longest-common-subsequence': () => prefixTable('lcs'),
  'edit-distance': () => prefixTable('edits'),
} satisfies Record<(typeof dynamicProgramming)[number]['id'], () => Frame[]>;
