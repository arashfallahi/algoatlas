import { describe, expect, it } from 'vitest';
import { runExample } from '../../playground/example-testing';
import type { Frame } from '../trace';
import { traces } from './math';

function cells(step: Frame, index: number) {
  const view = step.views[index];
  if (view.kind === 'graph') throw new Error('Expected cells');
  return view.values.flat();
}

describe('Math demos', () => {
  it('handles signed operands, a prime square, and negative and zero exponents', async () => {
    expect(await runExample('euclidean-gcd', '[gcd(0,-18), gcd(-18,0), gcd(0,0)]')).toBe(
      '[18,18,0]',
    );
    expect(await runExample('sieve-of-eratosthenes', 'primesThrough(49).at(-1)')).toBe('47');
    expect(await runExample('prime-factorization', 'primeFactors(49)')).toBe('[7,7]');
    expect(await runExample('fast-exponentiation', '[power(2,-5), power(2,0)]')).toBe(
      '[0.03125,1]',
    );
  });

  it('passes the divisor and remainder into each new Euclidean pair', () => {
    const end = traces['euclidean-gcd']().at(-1)!;
    expect(cells(end, 0)).toEqual([48, 18, 12, 6]);
    expect(cells(end, 1)).toEqual([18, 12, 6, 0]);
  });

  it('starts each sieve pass at the prime squared and removes all composites', () => {
    const steps = traces['sieve-of-eratosthenes']();
    const pairs = steps.map((step) => step.views[0].active).filter((active) => active.length === 2);
    expect(pairs).toEqual([
      [2, 4],
      [2, 6],
      [2, 8],
      [2, 10],
      [2, 12],
      [2, 14],
      [3, 9],
      [3, 12],
      [3, 15],
    ]);
    expect(cells(steps.at(-1)!, 1)).toEqual([2, 3, 5, 7, 11, 13]);
  });

  it('preserves product times base to the remaining power', () => {
    const end = traces['fast-exponentiation']().at(-1)!;
    const [bases, powers, products] = [0, 1, 2].map((i) => cells(end, i).map(Number));
    expect(powers).toEqual([5, 2, 1, 0]);
    powers.forEach((power, i) => expect(products[i] * bases[i] ** power).toBe(243));
  });

  it('keeps repeated prime factors and the final prime remainder', () => {
    expect(cells(traces['prime-factorization']().at(-1)!, 1)).toEqual([2, 2, 3, 7]);
  });
});

describe('Binary demos', () => {
  it('handles the high bit and the unsigned word boundary in the displayed code', async () => {
    expect(
      await runExample('count-set-bits', '[0, 0x80000000, 0xffffffff].map(countSetBits)'),
    ).toBe('[0,1,32]');
    expect(await runExample('power-of-two', '[0, 1, 2 ** 31, 2 ** 32].map(isPowerOfTwo)')).toBe(
      '[false,true,true,false]',
    );
    expect(await runExample('reverse-bits', '[reverseBits(1), reverseBits(2 ** 31)]')).toBe(
      '[2147483648,1]',
    );
  });

  it('clears exactly the rightmost one on each pass', () => {
    const steps = traces['count-set-bits']();
    expect(cells(steps[2], 2)).toEqual([1, 0, 0, 0]);
    expect(cells(steps[4], 2)).toEqual([0, 0, 0, 0]);
    expect(cells(steps.at(-1)!, 1)).toEqual([2]);
  });

  it('shows why 8 passes the power of two test and 10 fails', () => {
    const steps = traces['power-of-two']();
    expect(cells(steps[2], 2)).toEqual([0, 0, 0, 0]);
    expect(cells(steps[4], 2)).toEqual([1, 0, 0, 0]);
  });

  it('shows the changed bits for every XOR, including the initial length for a missing number', () => {
    const running = (steps: Frame[], index: number) =>
      steps.map((step) => parseInt(cells(step, index).join(''), 2));
    expect(running(traces['single-number'](), 1)).toEqual([0, 4, 5, 7, 6, 4, 4]);
    expect(running(traces['missing-number'](), 2)).toEqual([3, 0, 1, 2, 2]);
  });

  it('copies all 32 positions and keeps the sign bit unsigned', () => {
    const steps = traces['reverse-bits']();
    expect(steps).toHaveLength(34);
    const outputs = steps.slice(1, -1).map((step) => parseInt(cells(step, 1).join(''), 2));
    expect(outputs[0]).toBe(1);
    expect(outputs.slice(1)).toEqual(Array.from({ length: 31 }, (_, i) => 3 * 2 ** i));
    expect(outputs.at(-1)).toBe(3221225472);
  });
});
