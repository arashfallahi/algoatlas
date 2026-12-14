import type { LessonDetails } from '../lesson';
import type { math } from './math';

export const details = {
  'euclidean-gcd': {
    steps: [
      'Take absolute values so both inputs are nonnegative.',
      'Replace (a, b) with (b, a mod b). This preserves the common divisors because the remainder differs from a by a multiple of b.',
      'Stop when b is zero. The remaining a is the greatest common divisor.',
    ],
    example:
      'Start with (48, 18). The pairs become (18, 12), (12, 6), and (6, 0). The answer is 6.',
    code: `function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}`,
    tip: 'For safe integer inputs, n is the larger magnitude. Agree on a convention for gcd(0, 0). This implementation returns 0.',
  },
  'sieve-of-eratosthenes': {
    steps: [
      'Start with every integer from 2 through n marked as potentially prime.',
      'Visit each remaining prime p up to the square root of n.',
      'Cross out multiples of p starting at p². Each smaller multiple has a smaller prime factor and was already crossed out.',
      'Collect the numbers still marked as prime.',
    ],
    example:
      'Up to 15, cross out 4, 6, 8, 10, 12, 14 for 2, then 9, 12, 15 for 3. The primes are 2, 3, 5, 7, 11, 13.',
    code: `function primesThrough(n: number): number[] {
  if (n < 2) return [];
  const composite = new Uint8Array(n + 1);
  for (let p = 2; p * p <= n; p++) {
    if (composite[p]) continue;
    for (let m = p * p; m <= n; m += p) {
      composite[m] = 1;
    }
  }
  const primes: number[] = [];
  for (let p = 2; p <= n; p++) {
    if (!composite[p]) primes.push(p);
  }
  return primes;
}`,
    tip: 'For repeated primality queries, retain the composite table and handle numbers below 2 separately. Each lookup then takes constant time.',
  },
  'fast-exponentiation': {
    steps: [
      'Start the product at 1. For a negative exponent, invert the base and use the absolute exponent.',
      'When the remaining exponent is odd, multiply the product by the current base.',
      'Square the base and halve the exponent, discarding the remainder.',
      'Return the product when the exponent reaches zero.',
    ],
    example:
      'For 3⁵, take a factor of 3, then square to 9 with exponent 2. Square again to 81 with exponent 1. Multiply 3 by 81 to get 243.',
    code: `function power(base: number, n: number): number {
  if (n < 0) base = 1 / base;
  let exponent = Math.abs(n);
  let product = 1;
  while (exponent > 0) {
    if (exponent % 2 === 1) product *= base;
    base *= base;
    exponent = Math.floor(exponent / 2);
  }
  return product;
}`,
    tip: 'Assume a safe integer exponent and a nonzero base for negative powers. Arithmetic halving avoids narrowing large exponents to 32 bits.',
  },
  'prime-factorization': {
    steps: [
      'Start with the candidate divisor 2.',
      'While the candidate divides the remaining number, record it and divide it out. This preserves repeated factors.',
      'Move to the next candidate until its square exceeds the remaining number.',
      'If the remainder exceeds 1, record it. Any composite remainder would have had a smaller divisor.',
    ],
    example:
      'Divide 84 by 2 twice to get 21. Divide by 3 to get 7. The remaining 7 is prime, so the factors are [2, 2, 3, 7].',
    code: `function primeFactors(n: number): number[] {
  const factors: number[] = [];
  for (let d = 2; d * d <= n; d++) {
    while (n % d === 0) {
      factors.push(d);
      n /= d;
    }
  }
  if (n > 1) factors.push(n);
  return factors;
}`,
    tip: 'The result can contain up to log₂ n factors. The extra working memory stays constant when the output is excluded.',
  },
  'count-set-bits': {
    steps: [
      'Interpret the number as an unsigned 32-bit word and initialize a counter.',
      'Subtracting one flips the lowest set bit to zero and turns the trailing zeros into ones.',
      'AND the original word with that result to remove exactly one set bit. Count each removal until the word becomes zero.',
    ],
    example:
      'The binary word 1100 becomes 1000 after one removal. A second removal gives 0000, so 12 has two set bits.',
    code: `function countSetBits(value: number): number {
  let word = value >>> 0;
  let count = 0;
  while (word !== 0) {
    word &= word - 1;
    count++;
  }
  return count;
}`,
    tip: 'JavaScript bitwise operations on numbers use only 32 bits. This loop takes at most 32 iterations for that fixed width.',
  },
  'power-of-two': {
    steps: [
      'Reject inputs outside the positive unsigned 32-bit integer range.',
      'Compute n AND (n − 1) to clear the least significant set bit.',
      'Return true only when the result is zero. The original number must have had exactly one set bit.',
    ],
    example: 'For 8, 1000 AND 0111 is 0000. For 10, 1010 AND 1001 is 1000. Only 8 passes.',
    code: `function isPowerOfTwo(n: number): boolean {
  if (!Number.isInteger(n) || n <= 0 || n > 0xffffffff) {
    return false;
  }
  return (n & (n - 1)) === 0;
}`,
    tip: 'Zero also gives zero after this bit operation. Test it explicitly, and remember that 1 is 2⁰.',
  },
  'single-number': {
    steps: [
      'Start with an accumulator of zero, the identity for exclusive OR (XOR).',
      'XOR every number into the accumulator. Equal numbers cancel because x XOR x is zero.',
      'Since XOR is associative and commutative, the order of the pairs does not matter. Return the surviving number.',
    ],
    example: 'For [4, 1, 2, 1, 2], the two 1s cancel and the two 2s cancel. The result is 4.',
    code: `function singleNumber(values: number[]): number {
  let result = 0;
  for (const value of values) result ^= value;
  return result;
}`,
    tip: 'This version expects signed 32-bit integers. If several values appear an odd number of times, their XOR survives together.',
  },
  'missing-number': {
    steps: [
      'Assume n distinct array values from 0 through n. Initialize the accumulator to n, the only expected value outside the index range.',
      'At each index i, XOR both i and the value stored at i into the accumulator.',
      'Each present value appears once in the expected range and once in the array. These pairs cancel, leaving the missing value.',
    ],
    example:
      'For [3, 0, 1], the expected range is [0, 1, 2, 3]. Pairing equal values leaves only 2.',
    code: `function missingNumber(values: number[]): number {
  let result = values.length;
  for (let i = 0; i < values.length; i++) {
    result ^= i ^ values[i];
  }
  return result >>> 0;
}`,
    tip: 'Duplicates violate the cancellation argument. Ask whether uniqueness is guaranteed before choosing this approach.',
  },
  'reverse-bits': {
    steps: [
      'Initialize an empty result word.',
      'Shift the result left to make space, then copy in the lowest bit of the input.',
      'Shift the input right with zero fill. Repeat exactly 32 times to include leading zeros.',
      'Convert the result to an unsigned number.',
    ],
    example:
      'In a four-bit version, 0011 contributes 1, 1, 0, 0 in that order, producing 1100. With 32 bits, the value 3 becomes 3221225472.',
    code: `function reverseBits(value: number): number {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (value & 1);
    value >>>= 1;
  }
  return result >>> 0;
}`,
    tip: 'A loop that stops when the input reaches zero skips the leading zeros. Those zeros still need to move to the end of the reversed word.',
  },
} satisfies Record<(typeof math)[number]['id'], LessonDetails>;
