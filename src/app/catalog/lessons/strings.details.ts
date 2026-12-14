import type { LessonDetails } from '../lesson';
import type { strings } from './strings';

export const details = {
  palindrome: {
    steps: [
      'Place one index at the beginning and the other at the end.',
      'Reject the string as soon as the two characters differ.',
      'Advance both indices inward until they meet or cross. All pairs now match.',
    ],
    example:
      'In “radar”, the two r characters match, then the two a characters match. The center d needs no partner.',
    code: `function isPalindrome(s: string): boolean {
  let left = 0, right = s.length - 1;
  while (left < right) {
    if (s[left] !== s[right]) return false;
    left++;
    right--;
  }
  return true;
}`,
    tip: 'Agree on case, punctuation and character units first. Indexing JavaScript strings directly compares UTF-16 code units.',
  },
  'anagram-check': {
    steps: [
      'Reject strings with different lengths.',
      'Count the occurrences of each of the k distinct characters in the first string.',
      'Consume matching counts while scanning the second string. Reject a character with no remaining copies.',
    ],
    example:
      '“listen” and “silent” use the same six letters once each. Consuming the letters of “silent” leaves every count at zero.',
    code: `function areAnagrams(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const c of a) counts.set(c, (counts.get(c) ?? 0) + 1);
  for (const c of b) {
    const n = counts.get(c);
    if (!n) return false;
    counts.set(c, n - 1);
  }
  return true;
}`,
    tip: 'A fixed array of 26 counters is enough for lowercase English letters. This map can also count Unicode code points.',
  },
  'longest-unique-substring': {
    steps: [
      'Keep a map of the latest index of every character seen so far.',
      'When a character repeats inside the current window, move the left boundary just past its previous index.',
      'Record the new index and update the best window length.',
      'Continue until the right edge reaches the end.',
    ],
    example:
      'In “abba”, the second b moves the left edge to index 2. The old a at index 0 is outside the window, so “ba” is valid. The maximum length is 2.',
    code: `function longestUnique(s: string): number {
  const last = new Map<string, number>();
  let left = 0, best = 0, right = 0;
  for (const c of s) {
    const prev = last.get(c);
    if (prev !== undefined) left = Math.max(left, prev + 1);
    last.set(c, right);
    best = Math.max(best, right - left + 1);
    right++;
  }
  return best;
}`,
    tip: 'Using Math.max keeps the left edge from moving backward. Storage grows with k distinct code points.',
  },
  'longest-common-prefix': {
    steps: [
      'Handle an empty list by returning an empty string.',
      'Take the first word as a reference and compare its current character across all n words.',
      'Stop at the first mismatch or shorter word. Return the matching portion of the reference.',
    ],
    example:
      'For “flower”, “flow” and “flight”, the first two columns agree. The third contains o and i, so the common prefix is “fl”.',
    code: `function commonPrefix(words: string[]): string {
  if (!words.length) return '';
  const first = words[0];
  for (let i = 0; i < first.length; i++) {
    for (let j = 1; j < words.length; j++) {
      if (words[j][i] !== first[i]) return first.slice(0, i);
    }
  }
  return first;
}`,
    tip: 'Here m is the maximum word length and auxiliary space excludes the returned prefix. The search stops as soon as one word differs.',
  },
  'group-anagrams': {
    steps: [
      'Assume n lowercase English words with maximum length m.',
      'Count each letter in a 26-entry array and join the counts with a separator.',
      'Use the resulting signature as a map key. Append the word to its matching bucket.',
      'Return the collection of buckets.',
    ],
    example:
      '“eat” and “tea” have one a, one e and one t. They share a bucket, while “tan” starts another.',
    code: `function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const counts = Array<number>(26).fill(0);
    for (const c of word) counts[c.charCodeAt(0) - 97]++;
    const key = counts.join(',');
    const group = groups.get(key) ?? [];
    group.push(word);
    groups.set(key, group);
  }
  return [...groups.values()];
}`,
    tip: 'Separate counts to distinguish signatures like [1, 11] and [11, 1]. The space estimate treats each count as one word and stores references to input strings.',
  },
  'expand-around-center': {
    steps: [
      'Try a single character as a center for odd lengths and a gap for even lengths.',
      'Move outward while the two characters match and both indices are valid.',
      'Use the last valid boundaries to update the best palindrome.',
      'Slice out the best match once, after all centers have been tested.',
    ],
    example:
      'In “cbbd”, expand around the gap between the two b characters. The next pair c and d differs, leaving “bb” as the longest palindrome.',
    code: `function longestPalindrome(s: string): string {
  let start = 0, best = 0;
  function expand(left: number, right: number) {
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    const length = right - left - 1;
    if (length > best) {
      start = left + 1;
      best = length;
    }
  }
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.slice(start, start + best);
}`,
    tip: 'Trying only character centers misses even-length palindromes such as “abba”. Space excludes the returned substring.',
  },
  kmp: {
    steps: [
      'For each of the m pattern positions, store the length of the longest proper prefix that also ends at that position.',
      'Scan the n text characters while tracking how many consecutive pattern characters match.',
      'On a mismatch, use the prefix table to keep the longest viable suffix. Retry the current character.',
      'Once all m characters match, subtract m from the next text index to obtain the starting position.',
    ],
    example:
      'For “ababac” and pattern “abac”, the first “aba” matches. On the unexpected b, keep the suffix “a”, match b again, and finish at start index 2.',
    code: `function kmp(text: string, pattern: string): number {
  if (!pattern.length) return 0;
  const prefix = Array<number>(pattern.length).fill(0);
  for (let i = 1, j = 0; i < pattern.length; i++) {
    while (j > 0 && pattern[i] !== pattern[j]) j = prefix[j - 1];
    if (pattern[i] === pattern[j]) j++;
    prefix[i] = j;
  }
  for (let i = 0, j = 0; i < text.length; i++) {
    while (j > 0 && text[i] !== pattern[j]) j = prefix[j - 1];
    if (text[i] === pattern[j]) j++;
    if (j === pattern.length) return i + 1 - j;
  }
  return -1;
}`,
    tip: 'Each fallback reduces j. Since j grows at most once per text position, the nested loop still takes linear time.',
  },
  'rabin-karp': {
    steps: [
      'Hash the pattern of length m and the first m characters of the text of length n.',
      'When hashes match, verify each character to rule out collisions.',
      'Remove the outgoing character’s weighted contribution, shift the hash by one place and add the incoming character.',
      'Repeat until a verified match appears or no windows remain.',
    ],
    example:
      'Searching “catnap” for “nap” checks the windows “cat”, “atn”, “tna” and “nap”. The last hash matches and a direct check confirms index 3.',
    code: `function rabinKarp(text: string, pattern: string): number {
  const m = pattern.length, n = text.length;
  if (m === 0) return 0;
  if (m > n) return -1;
  const base = 257, mod = 1000000007;
  let power = 1, target = 0, hash = 0;
  for (let i = 0; i < m; i++) {
    if (i > 0) power = (power * base) % mod;
    target = (target * base + pattern.charCodeAt(i)) % mod;
    hash = (hash * base + text.charCodeAt(i)) % mod;
  }
  for (let i = 0; i <= n - m; i++) {
    if (hash === target && text.startsWith(pattern, i)) return i;
    if (i + m === n) break;
    const out = (text.charCodeAt(i) * power) % mod;
    hash = ((hash - out + mod) * base + text.charCodeAt(i + m)) % mod;
  }
  return -1;
}`,
    tip: 'With few collisions the scan takes O(n + m) time. Frequent collisions force repeated character checks, giving the worst-case bound.',
  },
} satisfies Record<(typeof strings)[number]['id'], LessonDetails>;
