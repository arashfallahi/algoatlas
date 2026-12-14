import type { LessonDetails } from '../lesson';
import type { strings } from './strings';

export const details = {
  palindrome: {
    intuition:
      'Use an inward scan to check whether a sequence has mirror symmetry. All pairs outside the current boundaries have already matched. The remaining middle segment determines the result, and a center of zero or one character is automatically symmetric.',
    analysis:
      'For n UTF-16 code units, the scan makes at most floor(n / 2) pair comparisons, giving O(n) worst-case time. An immediate mismatch costs O(1). The two indices use O(1) space without a reversed copy.',
    challenge:
      'Try “abba”, “Abba” and the empty string. Expect true, false and true. To ignore case, convert both sides to the same case before comparing.',
    sample: "isPalindrome('radar')",
    benchmark: `(n: number) => {
  const s = 'a'.repeat(n);
  return () => isPalindrome(s);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario: 'Check a palindrome of n identical letters. All mirrored pairs must be compared.',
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
    intuition:
      'Use character counts when two strings must contain the same characters with the same multiplicities. Each counter records the supply left after consuming a prefix of the second string. If no demand exceeds its supply and the lengths agree, all counts balance.',
    analysis:
      'Scanning two strings of length n takes O(n) average time with expected constant-time map operations. The counters need O(k) space for k distinct code points in the first string. The initial length check measures UTF-16 units, while the loops iterate over code points.',
    challenge:
      'Compare “aab” with “abb”. A set of letters would match, but the second b exhausts its supply and the result should be false.',
    sample: "areAnagrams('listen', 'silent')",
    benchmark: `(n: number) => {
  const a = 'ab'.repeat(n / 2);
  const b = 'ba'.repeat(n / 2);
  return () => areAnagrams(a, b);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Compare two anagrams of n letters each. Two distinct letters keep the map small, and both scans run to completion.',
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
    intuition:
      'Use a moving window when a valid substring cannot repeat any character. After processing the current character, the window is the longest unique suffix of the text scanned so far. A repeat inside it forces the left boundary beyond the earlier occurrence, and no other character can create a new conflict.',
    analysis:
      'For n code points, a single pass with expected constant-time map operations takes O(n) average time. Looking up the last occurrence avoids rescanning skipped characters. The map stores one index for each of k distinct code points, requiring O(k) space.',
    challenge:
      'Try “dvdf”. The second d should move the window past the first d while preserving v. The best substring is “vdf”, with length 3.',
    sample: "longestUnique('abba')",
    benchmark: `(n: number) => {
  const s = 'abcd'.repeat(n / 4);
  return () => longestUnique(s);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Read n letters cycling through four distinct characters. After the first four, each new letter advances the window.',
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
    intuition:
      'Use a column scan to find the shared beginning of several strings, especially when they may diverge early. After column i matches, every word shares the reference word through that position. The first missing or differing character rules out every longer prefix.',
    analysis:
      'For n words of maximum length m, checking all columns can require O(n × m) time when all words agree. A mismatch can end the scan in the first column. The loop indices and reference use O(1) space beyond the returned prefix.',
    challenge:
      'Try [“code”, “co”, “coder”]. The answer is “co”. Add an empty word and verify that the common prefix becomes empty.',
    sample: "commonPrefix(['flower', 'flow', 'flight'])",
    benchmark: `(n: number) => {
  const words = Array<string>(n).fill('algorithm');
  return () => commonPrefix(words);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => 9 * n,
    scenario:
      'Compare n copies of the nine-letter word “algorithm”. All nine columns are visited, so the model grows linearly with word count.',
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
    intuition:
      'Choose frequency signatures to group many words drawn from a small alphabet. Two lowercase English words belong together exactly when every letter count matches. Using the full count vector as a map key sends each word directly to its unique group.',
    analysis:
      'For n words of maximum length m, counting letters and joining 26 counters per word cost O(n × (m + 26)) average time with hash lookup, usually written O(n × m) for nonempty words. With fixed alphabet and bounded counter widths, signatures and word references occupy O(n) space.',
    challenge:
      'Group [“ab”, “ba”, “aab”, “aba”, “ab”]. Look for two groups of sizes three and two. Repeated input words must remain in their group.',
    sample: "groupAnagrams(['eat', 'tea', 'tan'])",
    benchmark: `(n: number) => {
  const words = Array.from({ length: n }, (_, i) => ['eat', 'tea', 'tan', 'nat'][i % 4]);
  return () => groupAnagrams(words);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n,
    scenario:
      'Group n three-letter words cycling through four spellings. Word length stays fixed, and two signatures collect every word.',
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
    intuition:
      'Use center expansion to find an exact palindromic substring while keeping working memory small. Every palindrome has one middle character or a gap at its center. For each center, the first mismatched pair prevents every larger palindrome there, so checking the maximal expansion at each center is sufficient.',
    analysis:
      'For n UTF-16 code units, there are O(n) centers and each can grow by O(n) pairs. Identical characters give O(n²) total time. The scan stores only boundaries and the best interval, using O(1) auxiliary space beyond the returned substring.',
    challenge:
      'Try “babad”. Both “bab” and “aba” have length 3. This implementation keeps “bab” because it updates only on a strictly longer match. Change > to >= and check which tie wins.',
    sample: "longestPalindrome('cbbd')",
    benchmark: `(n: number) => {
  const s = 'a'.repeat(n);
  return () => longestPalindrome(s);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    model: (n) => n * n,
    scenario:
      'Expand around every center in n identical letters. Each expansion continues until a boundary, producing quadratic work.',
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
    intuition:
      'Choose Knuth–Morris–Pratt when many potential pattern matches overlap and you want a guaranteed linear scan. The matched length records the longest prefix of the pattern that is also a suffix of the text processed so far. On a mismatch, the prefix table supplies the next shorter viable overlap without revisiting earlier text positions.',
    analysis:
      'For a pattern of length m and text of length n, the prefix table takes O(m) time and space. During each scan, a fallback reduces the matched length and can happen only as often as that length has increased. The search therefore takes O(n) time, giving O(n + m) overall and O(m) auxiliary space.',
    challenge:
      'Search “aaaaab” for “aaab”. The match starts at index 2. At each extra a, trace how the fallback keeps two matching a characters before trying the current one again.',
    sample: "kmp('ababac', 'abac')",
    benchmark: `(n: number) => {
  const text = 'a'.repeat(n);
  const pattern = 'a'.repeat(n / 2 - 1) + 'b';
  return () => kmp(text, pattern);
}`,
    sizes: [8, 16, 32, 64, 128, 256],
    model: (n) => n + n / 2,
    scenario:
      'Search n copies of a for a pattern of length n / 2 ending in b. Repeated near matches exercise the fallback table.',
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
    intuition:
      'Use rolling hashes to filter candidate substrings before checking characters. Removing the outgoing term and appending the next character preserves the same polynomial hash as recomputing the new window. Equal text has equal hashes, and direct verification rejects any collision.',
    analysis:
      'With n text characters and a pattern of length m, initialization costs O(m) and each hash update costs O(1). Few collisions give O(n + m) time, while verifying up to m characters in every window can cost O(n × m). Numeric hashes, a power and indices use O(1) auxiliary space.',
    challenge:
      'Compare the two-character sequences formed by character codes [300, 300] and [301, 43]. Their base-257 hashes agree because 301 × 257 + 43 equals 300 × 257 + 300. Search the first for the second and verify that the result is −1.',
    sample: "rabinKarp('catnap', 'nap')",
    benchmark: `(n: number) => {
  const c = String.fromCharCode(300);
  const text = c.repeat(n);
  const pattern = c.repeat(n / 2 - 2) + String.fromCharCode(301, 43);
  return () => rabinKarp(text, pattern);
}`,
    sizes: [8, 16, 24, 32, 40, 48],
    model: (n) => n * (n / 2),
    scenario:
      'Use n identical characters and a pattern of length n / 2. Its final two character codes force a hash collision and a late mismatch in every window.',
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
