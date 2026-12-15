import { describe, expect, it } from 'vitest';
import { runExample } from '../../playground/example-testing';

describe('Array, string and stack implementations', () => {
  it.each([
    ['two-pointers', 'pairSum([3], 6)', '[]'],
    ['two-sum', 'twoSum([0, 4, 0], 0)', '[0,2]'],
    ['sliding-window', 'maxWindow([-9, -2, -3, -6], 2)', '-5'],
    ['prefix-sum', 'rangeSums([4, -5, 2])(1, 3)', '-3'],
    ['prefix-sum', 'rangeSums([])(0, 0)', '0'],
    ['kadane', 'maxSubarray([-8, -3, -5])', '-3'],
    ['dutch-national-flag', 'sortColors([1, 2, 0])', '[0,1,2]'],
    ['merge-intervals', 'mergeIntervals([[1, 9], [2, 3], [8, 11]])', '[[1,11]]'],
    ['product-except-self', 'productExceptSelf([2, 0, 4])', '[0,8,0]'],
    ['rotate-array', 'rotateRight([1, 2, 3, 4], -1)', '[2,3,4,1]'],
    ['majority-vote', 'majority([2, 1, 2, 1])', 'null'],
    ['palindrome', "isPalindrome('😀a😀')", 'true'],
    ['palindrome', "isPalindrome('😀a😁')", 'false'],
    ['anagram-check', "areAnagrams('aab', 'abb')", 'false'],
    ['longest-unique-substring', "longestUnique('😀v😀f')", '3'],
    ['longest-common-prefix', "commonPrefix(['😀a😁', '😀a😄'])", '😀a'],
    ['group-anagrams', "groupAnagrams(['ab', 'ba', 'ab'])", '[["ab","ba","ab"]]'],
    ['expand-around-center', "longestPalindrome('😀a😀')", '😀a😀'],
    ['expand-around-center', "longestPalindrome('😀😀aba')", 'aba'],
    ['expand-around-center', "longestPalindrome('x😀😀')", '😀😀'],
    ['kmp', "kmp('aaaaab', 'aaab')", '2'],
    ['rabin-karp', 'rabinKarp(String.fromCharCode(300, 300), String.fromCharCode(301, 43))', '-1'],
    ['valid-parentheses', "validParentheses('([]){')", 'false'],
    [
      'min-stack',
      `(() => {
        const stack = new MinStack();
        for (const n of [3, 0, 4]) stack.push(n);
        stack.pop();
        const first = stack.minimum();
        stack.pop();
        return [first, stack.minimum()];
      })()`,
      '[0,3]',
    ],
    [
      'queue-via-stacks',
      `(() => {
        const queue = new Queue<number>();
        for (const n of [1, 2, 3]) queue.enqueue(n);
        queue.dequeue();
        queue.enqueue(4);
        return [queue.dequeue(), queue.dequeue(), queue.dequeue()];
      })()`,
      '[2,3,4]',
    ],
    ['postfix-evaluation', "evaluatePostfix(['2', '7', '-', '2', '/'])", '-2'],
    ['next-greater-element', 'nextGreater([2, 2, 3, 3])', '[3,3,-1,-1]'],
    ['daily-temperatures', 'dailyTemperatures([72, 72, 71, 74])', '[3,2,1,0]'],
    ['sliding-window-maximum', 'windowMax([5, 5, 1, 2], 2)', '[5,5,2]'],
    ['largest-histogram-rectangle', 'largestRectangle([3, 0, 3, 3])', '6'],
    ['simplify-path', "simplifyPath('/../../a/..././b/..')", '/a/...'],
  ])('checks %s on %s', async (id, expression, expected) => {
    expect(await runExample(id, expression)).toBe(expected);
  });

  it.each([
    ['prefix-sum', 'rangeSums([4, 2])(1, 0)', 'Invalid range'],
    ['prefix-sum', 'rangeSums([4, 2])(0, 3)', 'Invalid range'],
    ['rotate-array', 'rotateRight([1, 2, 3], 0.5)', 'Invalid shift'],
    ['group-anagrams', "groupAnagrams(['A', 'B'])", 'Expected a–z'],
  ])('rejects invalid input to %s in %s', async (id, expression, message) => {
    await expect(runExample(id, expression)).rejects.toThrow(message);
  });
});
