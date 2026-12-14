import type { Entry } from '../catalog/catalog';
import { difficulties, type Difficulty } from '../catalog/lesson';

export const orders = ['Recommended', 'Name A–Z', 'Easiest first', 'Hardest first'] as const;
export type Order = (typeof orders)[number];

const aliases: Readonly<Record<string, string>> = {
  'breadth-first-search': 'bfs',
  'depth-first-search': 'dfs',
  'longest-increasing-subsequence': 'lis',
  'longest-common-subsequence': 'lcs',
  'lowest-common-ancestor': 'lca',
  'union-find': 'disjoint set dsu',
  'euclidean-gcd': 'gcd',
  'cycle-detection': 'floyd tortoise hare',
};

const priority = [
  'merge-sort',
  'binary-search',
  'breadth-first-search',
  'two-pointers',
  'quick-sort',
  'fibonacci',
  'reverse-list',
  'valid-parentheses',
  'depth-first-search',
  'sliding-window',
  'inorder-traversal',
  'subsets',
];

export function browse(
  items: readonly Entry[],
  query: string,
  level: Difficulty | '',
  order: Order,
) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = items.filter((item) => {
    if (level && item.difficulty !== level) return false;
    const terms = [item.title, item.topic.name, item.id, item.summary, aliases[item.id]]
      .join(' ')
      .toLowerCase();
    return words.every((word) => terms.includes(word));
  });
  const rank = (entry: Entry) => {
    const index = priority.indexOf(entry.id);
    return index < 0 ? priority.length : index;
  };
  return matches.sort((a, b) => {
    if (order === 'Name A–Z') return a.title.localeCompare(b.title);
    if (order === 'Recommended') return rank(a) - rank(b);
    const difference = difficulties.indexOf(a.difficulty) - difficulties.indexOf(b.difficulty);
    return order === 'Easiest first' ? difference : -difference;
  });
}
