import type { LessonDetails } from '../lesson';
import type { strings } from './strings';

export const details = {
  palindrome: {
    intuition:
      'Use an inward scan to check whether a sequence has mirror symmetry. All pairs outside the current boundaries have already matched. The remaining middle segment determines the result, and a center of zero or one character is automatically symmetric.',
    analysis:
      'For n Unicode code points, the scan makes at most floor(n / 2) pair comparisons, giving O(n) worst-case time. An immediate mismatch costs O(1). Each code point occupies one or two UTF-16 units, so tracking the two offsets takes O(1) space.',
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
      'Start with the entire string between left (inclusive) and right (exclusive). Read one code point at a time from the left.',
      'Stop when only the center remains. Otherwise move right back by the width of the current code point. Its mirror must have the same width.',
      'Reject a mismatch. After a match, advance left by the same width and continue.',
    ],
    example:
      'In “radar”, the two r characters match, then the two a characters match. The center d needs no partner.',
    code: `function isPalindrome(s: string): boolean {
  let left = 0, right = s.length;
  for (const char of s) {
    if (left + char.length >= right) break;
    right -= char.length;
    if (s.codePointAt(right) !== char.codePointAt(0)) return false;
    left += char.length;
  }
  return true;
}`,
    tips: [
      'This scan compares code points in well-formed Unicode text. A visible symbol such as a letter with a combining accent can contain several code points. Agree on normalization, case and punctuation first.',
      'Test “😀a😀” to catch code that advances by a single UTF-16 unit. Each matching emoji occupies two units, leaving just the center a.',
      'If one deletion is allowed, branch at the first mismatch. Check the remaining range once without its left character and once without its right character.',
    ],
  },
  'anagram-check': {
    intuition:
      'Use character counts when two strings must contain the same characters with the same multiplicities. Each counter records the supply left after consuming a prefix of the second string. If no demand exceeds its supply and the lengths agree, all counts balance.',
    analysis:
      'Scanning two strings of length n takes O(n) average time with expected constant-time map operations. The counters need O(k) space for k distinct code points in the first string. The initial length check measures UTF-16 units, while the loops iterate over code points.',
    challenge:
      'Compare “aab” with “abb”. A set of letters would match, but the first b exhausts its supply. The second b makes the result false.',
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
    tips: [
      'A fixed array of 26 counters is enough for lowercase English letters. This map can also count Unicode code points.',
      'If the comparison ignores spaces or accents, apply the agreed text transformations to both inputs before checking their lengths.',
      'A count of zero means the last copy was already used. Replacing the count check with counts.has(c) works only if you delete each exhausted key.',
    ],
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
    tips: [
      'Using Math.max keeps the left edge from moving backward. Storage grows with k distinct code points.',
      'Test “aa” to catch a truthiness check on prev. The first a sits at index zero and still forces the left boundary to move.',
      'To return the actual substring, save its start and length when the best improves. Slice a code point array using those positions. String slicing uses UTF-16 offsets.',
    ],
  },
  'longest-common-prefix': {
    intuition:
      'Use a column scan to find the shared beginning of several strings, especially when they may diverge early. After column i matches, every word shares the reference word through that position. The first missing or differing character rules out every longer prefix.',
    analysis:
      'For n words of maximum length m in Unicode code points, checking all columns can require O(n × m) time when all words agree. A mismatch can end the scan in the first column. The loop indices and reference use O(1) space beyond the returned prefix.',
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
      'Take the first word as a reference. Compare the next Unicode code point at the same offset in every word.',
      'Stop at a mismatch or shorter word and return the shared prefix. After each match, advance by the full width of the code point.',
    ],
    example:
      'For “flower”, “flow” and “flight”, the first two columns agree. The third contains o and i, so the common prefix is “fl”.',
    code: `function commonPrefix(words: string[]): string {
  if (!words.length) return '';
  const first = words[0];
  let offset = 0;
  for (const char of first) {
    for (let j = 1; j < words.length; j++) {
      if (words[j].codePointAt(offset) !== char.codePointAt(0)) {
        return first.slice(0, offset);
      }
    }
    offset += char.length;
  }
  return first;
}`,
    tips: [
      'Different emoji can share the first half of a UTF-16 pair. Comparing whole code points keeps the result from ending halfway through a pair.',
      'For words arriving one at a time, compare each new word with the prefix found so far. Once the prefix is empty, no later word can lengthen it.',
      'If the words are already sorted lexicographically by code point, compare just the first and last. Every word between them must share their common prefix.',
    ],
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
    for (const c of word) {
      const index = c.charCodeAt(0) - 97;
      if (index < 0 || index >= 26) throw new RangeError('Expected a–z');
      counts[index]++;
    }
    const key = counts.join(',');
    const group = groups.get(key) ?? [];
    group.push(word);
    groups.set(key, group);
  }
  return [...groups.values()];
}`,
    tips: [
      'Separate counts to distinguish signatures like [1, 11] and [11, 1]. The space estimate treats each count as one word and stores references to input strings.',
      'Use a string key for the counts. JavaScript maps treat two separately allocated arrays as distinct keys even when every entry matches.',
      'Check the order with [“tea”, “tan”, “eat”]. The first group stays first when “eat” joins “tea”, and its members keep their input order.',
    ],
  },
  'expand-around-center': {
    intuition:
      'Use center expansion to find an exact palindromic substring while keeping working memory small. Every palindrome has one middle character or a gap at its center. For each center, the first mismatched pair prevents every larger palindrome there, so checking the maximal expansion at each center is sufficient.',
    analysis:
      'For n Unicode code points, there are O(n) centers and each can grow by O(n) pairs. Identical characters give O(n²) total time. The scan tracks lengths in code points and boundaries in UTF-16 units, using O(1) auxiliary space beyond the returned substring.',
    challenge:
      'Try “babad”. Both “bab” and “aba” have length 3. This implementation keeps “bab” because it updates only on a strictly longer match. Change length > best to length >= best and check which tie wins.',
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
      'Keep the palindrome between left (inclusive) and right (exclusive). Read the next code point on the right. A matching code point on the left must have the same width of one or two UTF-16 units.',
      'Expand by that width on each side while pairs match. Compare candidates by their number of code points.',
      'Slice out the best match once, after all centers have been tested.',
    ],
    example:
      'In “cbbd”, expand around the gap between the two b characters. The next pair c and d differs, leaving “bb” as the longest palindrome.',
    code: `function longestPalindrome(s: string): string {
  let start = 0, end = 0, best = 0;
  function expand(left: number, right: number, length: number) {
    while (left > 0 && right < s.length) {
      const next = s.codePointAt(right)!;
      const width = next > 0xffff ? 2 : 1;
      if (s.codePointAt(left - width) !== next) break;
      left -= width;
      right += width;
      length += 2;
    }
    if (length > best) {
      start = left;
      end = right;
      best = length;
    }
  }
  let offset = 0;
  for (const char of s) {
    expand(offset, offset + char.length, 1);
    offset += char.length;
    expand(offset, offset, 0);
  }
  return s.slice(start, end);
}`,
    tips: [
      'Trying only character centers misses even-length palindromes such as “abba”. This scan assumes well-formed Unicode text. In “😀😀aba”, the three code points of “aba” beat the two emoji.',
      'To count palindromic substrings by position, count every single character once and add one for every successful pair expansion. “aaa” gives 3 + 2 + 1 = 6.',
      'Save the winning boundaries and slice once. Copying every successful expansion on a long run of identical letters can push the total copying cost to O(n³).',
    ],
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
      'At each pattern position i, consider the substring from 0 through i. Store the length of its longest proper prefix that is also a suffix. A proper prefix excludes the full substring.',
      'Scan the text while tracking how much of the pattern matches. Both lengths and the returned index count UTF-16 code units.',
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
    tips: [
      'Each fallback reduces j. Since j grows at most once per text position, the nested loop still takes linear time.',
      'For overlapping matches, record each start and resume with j = prefix[j − 1]. Searching “aaaa” for “aa” then finds starts 0, 1 and 2.',
      'To search text in chunks, carry the matched length and total processed length across chunk boundaries. A match can begin in one chunk and finish in the next.',
    ],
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
    model: (n) => {
      const m = n / 2;
      return m + (n - m + 1) * (m - 1);
    },
    scenario:
      'Use n identical characters and a pattern of length m = n / 2. The final two codes force a hash collision in every window. After m initialization steps, each of the n − m + 1 windows needs m − 1 character comparisons to reject it.',
    steps: [
      'Measure n and m in UTF-16 code units. Hash the pattern of length m and the first m units of the text of length n.',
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
    if (hash === target) {
      let j = 0;
      while (j < m && text[i + j] === pattern[j]) j++;
      if (j === m) return i;
    }
    if (i + m === n) break;
    const out = (text.charCodeAt(i) * power) % mod;
    hash = ((hash - out + mod) * base + text.charCodeAt(i + m)) % mod;
  }
  return -1;
}`,
    tips: [
      'With few collisions the scan takes O(n + m) time. Frequent collisions force repeated character checks, giving the worst-case bound.',
      'For a pattern of length m, the outgoing character has weight base raised to m − 1. Check m = 1 first, where the weight must be one.',
      'To search for many patterns of the same length, group them by hash. Each window needs just one hash lookup, then an exact check against the matching group.',
    ],
  },
} satisfies Record<(typeof strings)[number]['id'], LessonDetails>;
