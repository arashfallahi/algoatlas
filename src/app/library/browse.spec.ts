import { describe, expect, it } from 'vitest';
import { entries, findLesson } from '../catalog/catalog';
import { browse } from './browse';

describe('Library search', () => {
  it('matches topic, title and abbreviations with mixed case and spacing', () => {
    expect(browse(entries, ' Graphs  bFs  ', '', 'Recommended').map((e) => e.id)).toEqual([
      'breadth-first-search',
    ]);
    expect(browse(entries, '   binary search ', '', 'Recommended')[0].id).toBe('binary-search');
    expect(browse(entries, 'not-a-lesson', '', 'Recommended')).toHaveLength(0);
  });

  it('requires every search term and honors the selected difficulty', () => {
    expect(browse(entries, 'graphs bfs', 'Medium', 'Recommended')).toHaveLength(0);
    expect(browse(entries, 'sorting bfs', '', 'Recommended')).toHaveLength(0);
    expect(browse(entries, 'hops bfs', 'Easy', 'Recommended').map((e) => e.id)).toEqual([
      'breadth-first-search',
    ]);
  });

  it.each([
    ['Easiest first', ['selection-sort', 'binary-search', 'merge-sort', 'floyd-warshall']],
    ['Hardest first', ['floyd-warshall', 'merge-sort', 'selection-sort', 'binary-search']],
    ['Recommended', ['merge-sort', 'binary-search', 'selection-sort', 'floyd-warshall']],
  ] as const)('sorts by %s and preserves input order for ties', (order, expected) => {
    const subset = ['selection-sort', 'merge-sort', 'floyd-warshall', 'binary-search'].map((id) =>
      findLesson(id)!,
    );
    expect(browse(subset, '', '', order).map((e) => e.id)).toEqual(expected);
  });

  it('combines difficulty and sort order without changing catalog order', () => {
    const original = [...entries];
    const results = browse(entries, 'sorting', 'Easy', 'Name A–Z');
    expect(results.length).toBeGreaterThan(1);
    expect(results.every((e) => e.difficulty === 'Easy')).toBe(true);
    const names = results.map((e) => e.title);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(entries).toEqual(original);
  });
});
