import type { math } from '../../catalog/lessons/math';
import { frame, grid, range, row, type Frame } from '../trace';

function gcd() {
  let a = 48,
    b = 18;
  const dividends = [a],
    divisors = [b];
  const show = (message: string) => {
    const current = [dividends.length - 1];
    return frame(message, row('Dividend', dividends, current), row('Divisor', divisors, current));
  };
  const frames = [
    show('Find the greatest common divisor of 48 and 18. Each column holds a new pair.'),
  ];
  while (b !== 0) {
    const remainder = a % b;
    const message = `${a} = ${Math.floor(a / b)} × ${b} + ${remainder}. Move ${b} and the remainder ${remainder} into the next column.`;
    [a, b] = [b, remainder];
    dividends.push(a);
    divisors.push(b);
    frames.push(show(message));
  }
  frames.push(
    frame(
      `The divisor reached zero. The greatest common divisor of 48 and 18 is ${a}.`,
      row('Dividend', dividends, [dividends.length - 1]),
      row('Divisor', divisors, [divisors.length - 1]),
    ),
  );
  return frames;
}

function sieve() {
  const limit = 15;
  const composite = new Set<number>();
  const primes: number[] = [];
  const show = (message: string, active: number[] = []) =>
    frame(
      message,
      grid(
        'Candidates through 15',
        range(0, 4).map((r) =>
          range(4 * r, 4 * r + 4).map((n) => (n < 2 ? '·' : composite.has(n) ? '×' : n)),
        ),
        active,
        primes,
      ),
      row('Primes found', primes),
    );
  const frames = [
    show('Find every prime through 15. Start with all integers from 2 to 15 as candidates.'),
  ];
  let p = 2;
  for (; p * p <= limit; p++) {
    if (composite.has(p)) continue;
    primes.push(p);
    frames.push(show(`${p} survived. Mark its multiples starting at ${p}² = ${p * p}.`, [p]));
    for (let n = p * p; n <= limit; n += p) {
      const wasMarked = composite.has(n);
      composite.add(n);
      frames.push(
        show(
          `${n} = ${p} × ${n / p}. ${wasMarked ? 'It was already crossed out.' : 'Cross it out.'}`,
          [p, n],
        ),
      );
    }
  }
  for (let n = p; n <= limit; n++) {
    if (!composite.has(n)) primes.push(n);
  }
  frames.push(show(`${p}² exceeds ${limit}. All ${primes.length} surviving values are prime.`));
  return frames;
}

function exponentiation() {
  let base = 3,
    exponent = 5,
    product = 1;
  const bases = [base],
    powers = [exponent],
    products = [product];
  const show = (message: string) => {
    const current = [powers.length - 1];
    return frame(
      message,
      row('Base', bases, current),
      row('Exponent', powers, current),
      row('Product', products, current),
    );
  };
  const frames = [
    show('Compute 3⁵. Each column shows the base, remaining exponent and product so far.'),
  ];
  while (exponent > 0) {
    const odd = exponent % 2 === 1;
    const rule = odd
      ? `${exponent} is odd. Multiply ${product} by ${base}.`
      : `${exponent} is even. Keep ${product}.`;
    if (odd) product *= base;
    base *= base;
    exponent = Math.floor(exponent / 2);
    bases.push(base);
    powers.push(exponent);
    products.push(product);
    frames.push(show(`${rule} Square the base and halve the exponent, rounding down.`));
  }
  frames.push(
    frame(
      `The exponent reached zero. The product gives 3⁵ = ${product}.`,
      row('Base', bases),
      row('Exponent', powers),
      row('Product', products, [products.length - 1]),
    ),
  );
  return frames;
}

function factorization() {
  let remaining = 84;
  const factors: number[] = [];
  const show = (message: string, divisor: number) =>
    frame(
      message,
      row('Trial divisor / remaining', [divisor, remaining]),
      row('Prime factors', factors, factors.length ? [factors.length - 1] : []),
    );
  const frames = [
    show('Factor 84. Start at 2 and repeat each divisor until it no longer fits.', 2),
  ];
  let d = 2;
  for (; d * d <= remaining; d++) {
    while (remaining % d === 0) {
      const previous = remaining;
      factors.push(d);
      remaining /= d;
      frames.push(show(`${previous} ÷ ${d} = ${remaining}. Record ${d} and try it again.`, d));
    }
    frames.push(show(`${d} no longer divides ${remaining}. Move on to ${d + 1}.`, d + 1));
  }
  if (remaining > 1) factors.push(remaining);
  frames.push(
    frame(
      `${d}² exceeds ${remaining}, so ${remaining} is prime. We get ${factors.join(' × ')} = 84.`,
      row('Original value', [84]),
      row('Prime factors', factors, [factors.length - 1]),
    ),
  );
  return frames;
}

function bits(value: number, width = 4) {
  return [...(value >>> 0).toString(2).padStart(width, '0')].map(Number);
}

// Both lessons clear the lowest one. Reveal the input pair before showing the AND.
function bitRows(value: number, result?: number) {
  const digits = bits(value);
  const position = [digits.lastIndexOf(1)];
  return [
    row(`Value ${value}`, digits, position),
    row(`Value − 1 = ${value - 1}`, bits(value - 1), position),
    row(
      'Bitwise AND',
      result === undefined ? digits.map(() => '·') : bits(result),
      result === undefined ? [] : position,
    ),
  ];
}

function countBits() {
  let word = 12;
  let count = 0;
  const frames = [
    frame(
      'Count the ones in 12. Its four low bits are 1100 and all higher bits are zero.',
      row('Binary value', bits(word)),
      row('Ones cleared', [count]),
    ),
  ];
  while (word !== 0) {
    const before = word;
    frames.push(
      frame(
        `Subtract one from ${word}. The rightmost 1 becomes 0 and trailing zeros become ones.`,
        ...bitRows(word),
      ),
    );
    word &= word - 1;
    count++;
    frames.push(
      frame(
        `${before} AND ${before - 1} gives ${word}. That clears one bit and raises the count to ${count}.`,
        ...bitRows(before, word),
      ),
    );
  }
  frames.push(
    frame(
      `No ones remain. We cleared ${count} bits, so 12 contains ${count} ones.`,
      row('Original bits', bits(12), [0, 1]),
      row('Ones cleared', [count]),
    ),
  );
  return frames;
}

function powerOfTwo() {
  const frames = [
    frame(
      'Which of 8 and 10 is a power of two? Both are positive and fit in 32 bits.',
      row('Binary 8', bits(8)),
      row('Binary 10', bits(10)),
    ),
  ];
  for (const n of [8, 10]) {
    frames.push(
      frame(`Pair ${n} with ${n - 1}. Their AND clears the lowest 1 in ${n}.`, ...bitRows(n)),
    );
    const remaining = n & (n - 1);
    const reason =
      remaining === 0
        ? 'No ones remain. The original had exactly one.'
        : 'A second 1 remains. The original had more than one.';
    frames.push(frame(`${n} AND ${n - 1} gives ${remaining}. ${reason}`, ...bitRows(n, remaining)));
  }
  frames.push(
    frame(
      'Only 8 passes. Its single 1 represents 2³, while 10 includes both 8 and 2.',
      row('Binary 8', bits(8), [0]),
      row('Binary 10', bits(10), [0, 2]),
    ),
  );
  return frames;
}

function singleNumber() {
  const values = [4, 1, 2, 1, 2];
  let result = 0;
  const show = (message: string, active: number[] = [], changed: number[] = []) =>
    frame(
      message,
      row('Input', values, active),
      row(`Running XOR = ${result}`, bits(result), changed),
    );
  const frames = [
    show('Find the unpaired number. XOR toggles a bit wherever the next input has a 1.'),
  ];
  values.forEach((value, i) => {
    const before = result;
    result ^= value;
    const changed = bits(value).flatMap((bit, j) => (bit ? [j] : []));
    frames.push(
      show(
        `${before} XOR ${value} = ${result}. Toggle the column for the 1 in ${bits(value).join('')}.`,
        [i],
        changed,
      ),
    );
  });
  frames.push(
    show(`The two 1s cancel and the two 2s cancel. Only ${result} remains.`, [
      values.indexOf(result),
    ]),
  );
  return frames;
}

function missingNumber() {
  const values = [3, 0, 1];
  let result = values.length;
  const show = (message: string, expected: number[], actual: number[] = []) =>
    frame(
      message,
      row('Expected range', range(0, values.length + 1), expected),
      row('Input', values, actual),
      row(`Running XOR = ${result}`, bits(result)),
    );
  const frames = [
    show(
      'Find the missing value from 0 through 3. Start with 3, the only value beyond the indices.',
      [values.length],
    ),
  ];
  values.forEach((value, i) => {
    const before = result;
    result ^= i ^ value;
    frames.push(
      show(
        `Include index ${i} and its value ${value}. Compute ${before} XOR ${i} XOR ${value} = ${result}.`,
        [i],
        [i],
      ),
    );
  });
  frames.push(
    show(`Each present number cancels its match. The missing value is ${result}.`, [result]),
  );
  return frames;
}

function reverseBits() {
  let input = 3,
    output = 0;
  const show = (message: string, copying = false) => {
    const digits = bits(output, 32);
    return frame(
      message,
      row('Input · low byte', bits(input, 8), input ? [7] : []),
      grid(
        'Result · high byte first',
        range(0, 4).map((i) => digits.slice(i * 8, (i + 1) * 8)),
        copying ? [31] : [],
        digits.flatMap((bit, i) => (bit ? [i] : [])),
      ),
    );
  };
  const frames = [
    show('Reverse all 32 bits of 3. Read the result from left to right, one byte per row.'),
  ];
  for (let i = 0; i < 32; i++) {
    const bit = input & 1;
    output = (output << 1) | bit;
    input >>>= 1;
    const action =
      i < 2
        ? `Shift the result left and append ${bit}. Shift the input right to leave ${input}.`
        : i === 2
          ? 'The input is now zero. Its leading zeros still count, so continue shifting.'
          : `Append 0. The two ones move up to bit positions ${i} and ${i - 1}, counting from zero.`;
    frames.push(show(action, true));
  }
  frames.push(
    show(`The two ones now occupy the highest positions. The unsigned result is ${output >>> 0}.`),
  );
  return frames;
}

export const traces = {
  'euclidean-gcd': gcd,
  'sieve-of-eratosthenes': sieve,
  'fast-exponentiation': exponentiation,
  'prime-factorization': factorization,
  'count-set-bits': countBits,
  'power-of-two': powerOfTwo,
  'single-number': singleNumber,
  'missing-number': missingNumber,
  'reverse-bits': reverseBits,
} satisfies Record<(typeof math)[number]['id'], () => Frame[]>;
