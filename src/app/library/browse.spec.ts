import { describe, expect, it } from 'vitest';
import { entries } from '../catalog/catalog';
import { browse } from './browse';

describe('Library search', () => {
  it('matches topic, title and abbreviations with mixed case and spacing', () => {
    expect(browse(entries, ' Graphs  bFs  ', '', 'Recommended').map((e) => e.id)).toContain(
      'breadth-first-search',
    );
    expect(browse(entries, '   binary search ', '', 'Recommended')[0].id).toBe('binary-search');
    expect(browse(entries, 'not-a-lesson', '', 'Recommended')).toHaveLength(0);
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
