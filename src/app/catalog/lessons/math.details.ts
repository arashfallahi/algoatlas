import type { LessonDetails } from '../lesson';
import type { math } from './math';

export const details = {
  'euclidean-gcd': {
    intuition:
      'Use the greatest common divisor to reduce fractions or find the largest equal piece size that divides two lengths. Subtracting a multiple of one input from the other preserves every common divisor in both directions. Each remainder shrinks the second input until zero leaves the answer in the first.',
    analysis:
      'Let n be the larger absolute input. If the remainder r exceeds half the current divisor b, the next remainder is b − r, less than half of b. So within two steps the divisor at least halves or reaches zero. This gives O(log n) time for fixed-width arithmetic and O(1) space for the pair and temporary values.',
    challenge:
      'Run gcd(0, −18) and gcd(−18, 0). Both should return 18. Trace why only the first order enters the loop.',
    sample: 'gcd(48, 18)',
    benchmark: `(n: number) => {
  let a = 0, b = 1;
  while (b < n) [a, b] = [b, a + b];
  return () => gcd(n, a);
}`,
    sizes: [8, 34, 144, 610, 2584, 10946],
    model: (n) => Math.log2(n),
    scenario:
      'Each n is a Fibonacci number. Pair it with its predecessor to force many small remainder steps.',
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
    tips: [
      'For safe integer inputs, n is the larger magnitude. Agree on a convention for gcd(0, 0). This implementation returns 0.',
      'To find the greatest common divisor of a list, combine one value at a time starting from zero. Stop early at 1 because no later value can change that result.',
      'For positive integers a and b, compute their least common multiple as (a / gcd(a, b)) × b. Dividing first keeps the intermediate values smaller.',
    ],
  },
  'sieve-of-eratosthenes': {
    intuition:
      'Use a sieve when you need all primes through a shared limit. Every composite has a prime factor at most its square root, so it must be crossed out by some prime in the scan. A prime survives because its only positive divisors are 1 and itself.',
    analysis:
      'For limit n, each prime p up to √n marks at most n/p positions. The sum of the reciprocal primes grows like log log n, giving O(n log log n) total time including the final scan. The byte table needs O(n) space.',
    challenge:
      'Set the limit to 49. Check that 47 survives but 49 disappears. What happens if the outer loop uses p × p < n instead of ≤ n?',
    sample: 'primesThrough(15)',
    benchmark: '(n: number) => () => primesThrough(n)',
    sizes: [64, 128, 256, 512, 1024, 2048],
    model: (n) => n * Math.log(Math.log(n)),
    scenario:
      'Increase the inclusive upper limit n. Each run builds the sieve and collects every prime through n.',
    steps: [
      'Start with every integer from 2 through n marked as potentially prime.',
      'Visit each remaining prime p up to the square root of n.',
      'Cross out multiples of p starting at p². Every composite multiple below p² has a smaller prime factor and was crossed out earlier.',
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
    tips: [
      'For repeated primality queries, retain the composite table and handle numbers below 2 separately. Each lookup then takes constant time.',
      'After handling 2, test only odd candidates. For an odd prime p, step from p² by 2p to skip even multiples that 2 already crossed out.',
      'If the full table is too large, sieve one block at a time using primes up to √n. For each prime p, start at the first multiple in the block that is at least p².',
    ],
  },
  'fast-exponentiation': {
    intuition:
      'Choose repeated squaring when a large exponent makes one multiplication per power expensive. The product times the current base raised to the remaining exponent always equals the requested power in exact arithmetic. For an odd exponent, move one copy of the base into the product before squaring the base and halving the remaining even exponent.',
    analysis:
      'For a nonzero integer exponent n, each iteration removes one binary digit of |n|, giving O(log |n|) time. Exponent zero takes constant time. The iterative version keeps only the base, exponent and running product in O(1) space.',
    challenge:
      'Compute power(2, −5) and power(2, 0). Expect 0.03125 and 1. Check what happens if the reciprocal step is omitted.',
    sample: 'power(3, 5)',
    benchmark: '(n: number) => () => power(1.00001, n)',
    sizes: [7, 31, 127, 511, 2047, 8191],
    model: (n) => Math.floor(Math.log2(n)) + 1,
    scenario:
      'Use a fixed base close to 1 and grow the exponent n. Each exponent has a binary representation of all ones.',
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
    tips: [
      'Assume a safe integer exponent and a nonzero base for negative powers. Arithmetic halving avoids narrowing large exponents to 32 bits.',
      'Read 13 in binary as 1101. The set bits select powers 1, 4 and 8, so the product uses three factors even though the loop runs four times.',
      'Agree on what to return for 0⁰. This function returns 1 because the zero exponent skips the loop and leaves the initial product untouched.',
    ],
  },
  'prime-factorization': {
    intuition:
      'Use trial division to decompose a modest positive integer when you need all factors and their multiplicities. Once a divisor is exhausted, no larger multiple of it can divide the remainder. The next successful divisor must therefore be prime.',
    analysis:
      'For input n, a prime forces testing divisors through √n. Each successful division at least halves the remainder, so O(log n) successful divisions fit within O(√n) total time. The loop needs O(1) space beyond the returned list.',
    challenge:
      'Factor 49 and 64. Expect [7, 7] and six copies of 2. Compare the number of candidate divisors tried for each.',
    sample: 'primeFactors(84)',
    benchmark: '(n: number) => () => primeFactors(n)',
    sizes: [1009, 4001, 16001, 64007, 256019, 1024021],
    model: (n) => Math.sqrt(n),
    scenario: 'Choose prime inputs n so trial division must search all the way to the square root.',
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
    tips: [
      'The result can contain up to log₂ n factors. The extra working memory stays constant when the output is excluded.',
      'For input 1, the result is an empty list. Start a product check at 1 so multiplying the returned factors reconstructs even this input.',
      'Once you divide out every factor of 2, try only odd divisors. The remaining number stays odd after every successful division.',
    ],
  },
  'count-set-bits': {
    intuition:
      'Use this technique to count active flags in a bit mask, especially when ones are sparse. AND with the preceding integer clears only the rightmost one. The number of bits already cleared plus the number still set stays equal to the original count.',
    analysis:
      'With k set bits, there are exactly k loop iterations and a constant-time check for zero. The work is O(k) for positive k, with at most 32 iterations here. A counter and a working word take O(1) space.',
    challenge:
      'Compare 0x80000000 and 0x7fffffff. The first takes one iteration and the second takes 31, even though the first value is larger.',
    sample: 'countSetBits(12)',
    benchmark: `(n: number) => {
  const word = 2 ** n - 1;
  return () => countSetBits(word);
}`,
    sizes: [1, 4, 8, 16, 24, 32],
    model: (n) => n,
    scenario:
      'Here n counts the set bits k. The input has exactly n low bits set in a fixed 32-bit word.',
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
    tips: [
      'JavaScript bitwise operations on numbers use only 32 bits. This loop takes at most 32 iterations for that fixed width.',
      'Try −1. Its 32-bit representation has all 32 bits set. After the first removal the word is negative, so a loop guarded by word > 0 would stop too soon.',
      'To count the bit positions where two words differ, count the set bits in their XOR. For 5 and 3, 0101 XOR 0011 gives 0110, or two differences.',
    ],
  },
  'power-of-two': {
    intuition:
      'Use this test for positive sizes or masks that must have exactly one set bit. Clearing the lowest set bit of a positive word yields zero precisely when no other one was present. A single set bit at position p represents 2 raised to p.',
    analysis:
      'For any accepted 32-bit input n, the checks, subtraction and bitwise AND take a fixed number of operations. Time and auxiliary space are both O(1) under this fixed-width assumption.',
    challenge:
      'Try 0, 1, 2147483648, and 4294967296. Expect false, true, true, false. The last number is a power of two outside the accepted input range.',
    sample: 'isPowerOfTwo(8)',
    benchmark: '(n: number) => () => isPowerOfTwo(n)',
    sizes: [2, 8, 32, 128, 512, 2048],
    model: () => 1,
    scenario:
      'Increase the positive input n through powers of two. Every call uses the same fixed-width test.',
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
    tips: [
      'Zero also gives zero after this bit operation. Test it explicitly, and remember that 1 is 2⁰.',
      'Keep the integer check before the bitwise operation. An input of 8.5 would be truncated to 8, and 7.5 to 7, making the AND test pass.',
      'For larger integers, use BigInt throughout the test. Require n > 0n and check whether (n & (n − 1n)) equals 0n.',
    ],
  },
  'single-number': {
    intuition:
      'Use XOR when all but one value appear in equal pairs and you can only make one pass. Each bit in the running result records the parity of that bit across the processed values. Every pair toggles the same bits twice, leaving exactly the unpaired value.',
    analysis:
      'For n signed 32-bit integers, the loop uses one XOR per element, taking O(n) time. The running word needs O(1) auxiliary space regardless of the number of distinct values.',
    challenge:
      'Run [−4, 7, 7] and [−4, 7, 7, 9]. The first returns −4. The second returns −11, the XOR of the two unpaired values.',
    sample: 'singleNumber([4, 1, 2, 1, 2])',
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => Math.floor(i / 2));
  return () => singleNumber(values);
}`,
    sizes: [15, 31, 63, 127, 255, 511],
    model: (n) => n,
    scenario:
      'Use an odd array length n. Each adjacent pair matches and the final value occurs once.',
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
    tips: [
      'This version expects signed 32-bit integers. If several values appear an odd number of times, their XOR survives together.',
      'Zero is a valid result. Both [5, 0, 5] and an empty array return 0 here, so check the input contract before interpreting the answer.',
      'If exactly two distinct values occur once and all others occur twice, split the array by any set bit of the combined XOR. Each group now has one unpaired value.',
    ],
  },
  'missing-number': {
    intuition:
      'Choose this method when exactly one value is absent from a known consecutive range and the input cannot be changed. Each index contributes an expected value and each array entry contributes an actual one. The XOR of both groups cancels every match, leaving the gap.',
    analysis:
      'For n entries, the loop performs two XOR operations per index, taking O(n) time. Index and accumulator need O(1) space. The unsigned conversion preserves a missing value with the high bit set in the 32-bit range.',
    challenge:
      'Run [0, 1, 2] and [1, 2, 3]. The expected answers are 3 and 0. Predict both results if the accumulator starts at zero.',
    sample: 'missingNumber([3, 0, 1])',
    benchmark: `(n: number) => {
  const values = Array.from({ length: n }, (_, i) => i < n / 2 ? i : i + 1);
  return () => missingNumber(values);
}`,
    sizes: [16, 32, 64, 128, 256, 512],
    model: (n) => n,
    scenario:
      'Use n entries from 0 through n with the midpoint removed. The loop scans every entry.',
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
    tips: [
      'Duplicates violate the cancellation argument. Ask whether uniqueness is guaranteed before choosing this approach.',
      'The empty array represents the range containing just 0. No iterations run, so the initial length already gives the missing value.',
      'For a range starting at 1 and ending at n + 1, start the accumulator at n + 1 and pair each entry with i + 1. This covers every expected value once.',
    ],
  },
  'reverse-bits': {
    intuition:
      'Use this operation to reverse bit positions in a fixed-width field. After each step the result holds the processed low bits in reverse order. Shifting that partial answer left makes room for the next bit without disturbing its ordering.',
    analysis:
      'Every 32-bit input takes exactly 32 iterations, so time is O(1) for this word width. The input and result each occupy one word, using O(1) space. A version for a variable width w would perform O(w) steps.',
    challenge:
      'Reverse 1 and then reverse the result. Expect 2147483648 and then 1. Try returning the first result without the final unsigned conversion.',
    sample: 'reverseBits(3)',
    benchmark: '(n: number) => () => reverseBits(n)',
    sizes: [3, 15, 63, 255, 1023, 4095],
    model: () => 1,
    scenario:
      'Increase the numeric value n while keeping the word width fixed. Every run reverses all 32 positions.',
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
    tips: [
      'A loop that stops when the input reaches zero skips the leading zeros. Those zeros still need to move to the end of the reversed word.',
      'Check that the number of set bits stays the same. A word with one bit set at position k should move it to position 31 − k, counting from zero.',
      'For many reversals, precompute the reverse of each possible byte in a 256-entry table. Reverse the order of the four bytes and look up each one.',
    ],
  },
} satisfies Record<(typeof math)[number]['id'], LessonDetails>;
