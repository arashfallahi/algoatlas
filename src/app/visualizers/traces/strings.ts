import type { strings } from '../../catalog/lessons/strings';
import { frame, grid, range, row, type Frame } from '../trace';

export const traces = {
  palindrome() {
    const letters = [...'radar'];
    let left = 0,
      right = letters.length - 1;
    const matched: number[] = [];
    const frames = [
      frame(
        'Does “radar” read the same in both directions? Compare mirrored pairs.',
        row('Word', letters),
      ),
    ];
    while (left < right) {
      const pair = row('Word', letters, [left, right], matched);
      if (letters[left] !== letters[right]) {
        frames.push(frame('The letters differ. Return false.', pair));
        return frames;
      }
      frames.push(
        frame(`Both ends read “${letters[left]}”. Move one place inward on each side.`, pair),
      );
      matched.push(left, right);
      left++;
      right--;
    }
    frames.push(
      frame(
        'Only the middle letter remains. All pairs match, so return true.',
        row('Palindrome', letters, [left], matched),
      ),
    );
    return frames;
  },

  'anagram-check'() {
    const source = [...'listen'],
      target = [...'silent'];
    const counts = new Map<string, number>();
    const show = (message: string, first: number[] = [], second: number[] = []) => {
      const current = source[first[0]] ?? target[second[0]];
      const keys = [...counts.keys()];
      return frame(
        message,
        row('First word', source, first),
        row('Second word', target, second),
        row(
          'Available letters',
          keys.map((c) => `${c}×${counts.get(c)}`),
          current ? [keys.indexOf(current)] : [],
        ),
      );
    };
    const frames = [show('Check for anagrams. Both words have six letters, so compare counts.')];
    for (const [i, letter] of source.entries()) {
      counts.set(letter, (counts.get(letter) ?? 0) + 1);
      frames.push(show(`Add one “${letter}” from the first word.`, [i]));
    }
    for (const [i, letter] of target.entries()) {
      counts.set(letter, counts.get(letter)! - 1);
      frames.push(
        show(`Use one “${letter}” for the second word. ${counts.get(letter)} left.`, [], [i]),
      );
    }
    frames.push(show('Every count is zero. “listen” and “silent” are anagrams, so return true.'));
    return frames;
  },

  'longest-unique-substring'() {
    const letters = [...'abba'];
    const last = new Map<string, number>();
    let left = 0,
      best = 0;
    const show = (message: string, window: number[]) =>
      frame(
        message,
        row('Window', letters, window),
        row(
          'Last index',
          [...last].map(([letter, i]) => `${letter}→${i}`),
        ),
        row('Best length', [best]),
      );
    const frames = [show('Find the longest stretch of letters with no repeats.', [])];
    for (const [right, letter] of letters.entries()) {
      const previous = last.get(letter);
      const message =
        previous === undefined
          ? `Add “${letter}” to the right edge.`
          : previous < left
            ? `The old “${letter}” is outside the window. Keep the left edge at ${left}.`
            : `“${letter}” repeats. Move the left edge past index ${previous}.`;
      if (previous !== undefined) left = Math.max(left, previous + 1);
      last.set(letter, right);
      best = Math.max(best, right - left + 1);
      frames.push(show(message, range(left, right + 1)));
    }
    frames.push(
      show(
        `“ab” and “ba” tie for the longest window. Return ${best}.`,
        range(left, letters.length),
      ),
    );
    return frames;
  },

  'longest-common-prefix'() {
    const words = ['flower', 'flow', 'flight'];
    const width = words[0].length;
    const letters = words.map((word) => [...word.padEnd(width, '·')]);
    const matched: number[] = [];
    const show = (message: string, active: number[] = []) =>
      frame(message, grid('Compare each column', letters, active, matched));
    const frames = [show('How many starting letters do all three words share?')];
    for (let i = 0; i < width; i++) {
      const column = words.map((_, j) => j * width + i);
      const reference = words[0][i];
      const other = words.find((word) => word[i] !== reference);
      if (other) {
        frames.push(show(`“${reference}” and “${other[i]}” differ. Stop at this column.`, column));
        frames.push(
          show(`Keep the first ${i} columns. The common prefix is “${words[0].slice(0, i)}”.`),
        );
        break;
      }
      frames.push(
        show(`Every word has “${reference}” in column ${i + 1}. Keep this letter.`, column),
      );
      matched.push(...column);
    }
    return frames;
  },

  'group-anagrams'() {
    const words = ['eat', 'tea', 'tan'];
    const groups = new Map<string, string[]>();
    const show = (message: string, active: number[] = []) =>
      frame(
        message,
        row('Words', words, active),
        ...[...groups.values()].map((bucket, i) =>
          row(
            `Group ${i + 1}`,
            bucket,
            bucket.at(-1) === words[active[0]] ? [bucket.length - 1] : [],
          ),
        ),
      );
    const frames = [show('Put words with the same letter counts in one group.')];
    for (const [i, word] of words.entries()) {
      const counts = Array<number>(26).fill(0);
      for (const c of word) counts[c.charCodeAt(0) - 97]++;
      const key = counts.join(',');
      const known = groups.has(key);
      const bucket = groups.get(key) ?? [];
      bucket.push(word);
      groups.set(key, bucket);
      const letters = counts.flatMap((n, j) => (n ? [`${String.fromCharCode(97 + j)}×${n}`] : []));
      frames.push(
        show(
          `“${word}” has ${letters.join(', ')}. ${known ? 'Join the matching group' : 'Start a group'}.`,
          [i],
        ),
      );
    }
    frames.push(show('Two groups remain. “eat” pairs with “tea” and “tan” stands alone.'));
    return frames;
  },

  'expand-around-center'() {
    const text = [...'cbbd'];
    let best = 0,
      bestStart = 0;
    const show = (message: string, active: number[]) =>
      frame(
        message,
        row('Text', text, active),
        row('Longest palindrome', text.slice(bestStart, bestStart + best)),
      );
    const frames = [
      show('Find the longest palindrome. Try each letter and each gap as a center.', []),
    ];
    function expand(left: number, right: number) {
      if (right > left) {
        frames.push(show(`Try “${text[left]}” as a single-letter center.`, [left]));
      }
      while (left > 0 && right < text.length) {
        if (text[left - 1] !== text[right]) {
          frames.push(
            show(`“${text[left - 1]}” differs from “${text[right]}”. Stop expanding here.`, [
              left - 1,
              right,
            ]),
          );
          break;
        }
        left--;
        right++;
        frames.push(
          show(
            `The letters match. Expand beyond “${text.slice(left, right).join('')}”.`,
            range(left, right),
          ),
        );
      }
      if (right - left > best) {
        bestStart = left;
        best = right - left;
        frames.push(
          show(
            `Save the longer palindrome “${text.slice(left, right).join('')}”.`,
            range(left, right),
          ),
        );
      }
    }
    for (let i = 0; i < text.length; i++) {
      expand(i, i + 1);
      expand(i + 1, i + 1);
    }
    const match = text.slice(bestStart, bestStart + best).join('');
    frames.push(
      show(
        `The longest palindrome is “${match}”, centered on the gap between the two b’s.`,
        range(bestStart, bestStart + best),
      ),
    );
    return frames;
  },

  kmp() {
    const text = 'ababac',
      pattern = 'abac';
    const prefix = [0];
    const show = (
      message: string,
      textIndices: number[] = [],
      patternIndices: number[] = [],
      lookup: number[] = [],
    ) =>
      frame(
        message,
        row('Text', [...text], textIndices),
        row('Pattern', [...pattern], patternIndices),
        row(
          'Prefix lengths',
          Array.from(pattern, (_, i) => prefix[i] ?? '·'),
          lookup,
        ),
      );
    const frames = [
      show(
        'Find “abac” in “ababac”. First compute which pattern prefixes can be reused.',
        [],
        [0],
        [0],
      ),
    ];
    for (let i = 1, j = 0; i < pattern.length; i++) {
      while (j > 0 && pattern[i] !== pattern[j]) {
        const lookup = j - 1;
        frames.push(
          show(
            `“${pattern[i]}” differs from “${pattern[j]}”. Fall back to prefix[${lookup}] = ${prefix[lookup]} and retry.`,
            [],
            [j, i],
            [lookup],
          ),
        );
        j = prefix[lookup];
      }
      if (pattern[i] === pattern[j]) j++;
      prefix[i] = j;
      const partial = pattern.slice(0, i + 1);
      frames.push(
        show(
          j
            ? `“${partial}” starts and ends with “${pattern.slice(0, j)}”. Save length ${j}.`
            : `“${partial}” has no nonempty proper prefix that is also a suffix. Save 0.`,
          [],
          range(0, i + 1),
          [i],
        ),
      );
    }
    for (let i = 0, j = 0; i < text.length; i++) {
      while (j > 0 && text[i] !== pattern[j]) {
        const lookup = j - 1;
        j = prefix[lookup];
        frames.push(
          frame(
            `“${text[i]}” differs from “${pattern[lookup + 1]}”. Keep the suffix “${pattern.slice(0, j)}” and retry the same text letter.`,
            row('Text', [...text], [i], range(i - j, i)),
            row('Pattern', [...pattern], [lookup + 1], range(0, j)),
            row('Prefix lengths', prefix, [lookup]),
          ),
        );
      }
      if (pattern[j] === text[i]) j++;
      const start = i + 1 - j;
      const message =
        j === pattern.length
          ? `All ${j} letters match. Return index ${i + 1} − ${j} = ${start}.`
          : `Match “${text[i]}”. The matching prefix is now “${pattern.slice(0, j)}”.`;
      frames.push(show(message, range(start, i + 1), range(0, j)));
      if (j === pattern.length) break;
    }
    return frames;
  },

  'rabin-karp'() {
    const text = 'catnap',
      pattern = 'nap',
      m = pattern.length;
    const base = 257,
      mod = 1_000_000_007;
    let power = 1,
      target = 0,
      hash = 0;
    for (let i = 0; i < m; i++) {
      if (i > 0) power = (power * base) % mod;
      target = (target * base + pattern.charCodeAt(i)) % mod;
      hash = (hash * base + text.charCodeAt(i)) % mod;
    }
    const show = (message: string, i: number) =>
      frame(
        message,
        row(`Window hash · ${hash}`, [...text], range(i, i + m)),
        row(`Pattern hash · ${target}`, [...pattern], hash === target ? range(0, m) : []),
      );
    const frames = [
      show('Search for “nap”. Hash the pattern and the first three text letters.', 0),
    ];
    for (let i = 0; i <= text.length - m; i++) {
      if (hash === target) {
        frames.push(show('The hashes agree. Compare the letters to rule out a collision.', i));
        let j = 0;
        while (j < m && text[i + j] === pattern[j]) {
          frames.push(
            frame(
              `Text index ${i + j} matches pattern index ${j}. Both read “${text[i + j]}”.`,
              row('Text', [...text], [i + j], range(i, i + j)),
              row('Pattern', [...pattern], [j], range(0, j)),
            ),
          );
          j++;
        }
        if (j === m) {
          frames.push(show(`All three letters match “${pattern}”. Return index ${i}.`, i));
          break;
        }
        frames.push(show('The letters differ despite equal hashes. Reject this window.', i));
      }
      if (i + m === text.length) break;
      const out = (text.charCodeAt(i) * power) % mod;
      hash = ((hash - out + mod) * base + text.charCodeAt(i + m)) % mod;
      frames.push(
        show(
          `Remove “${text[i]}”, shift by one place and add “${text[i + m]}”. Compare the new hash.`,
          i + 1,
        ),
      );
    }
    return frames;
  },
} satisfies Record<(typeof strings)[number]['id'], () => Frame[]>;
