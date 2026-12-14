import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { StudyState } from './study-state';

describe('StudyState', () => {
  afterEach(() => localStorage.clear());
  it('restores valid saved lessons and deduplicates stale progress', () => {
    localStorage.setItem(
      'algo-atlas.study.v1',
      JSON.stringify({ completed: ['gone', 'merge-sort', 'merge-sort'] }),
    );
    const state = TestBed.inject(StudyState);
    expect([...state.completed()]).toEqual(['merge-sort']);
    state.toggle('bookmarks', 'binary-search');
    state.toggle('completed', 'merge-sort');
    TestBed.tick();
    const saved = JSON.parse(localStorage.getItem('algo-atlas.study.v1')!);
    expect(saved.completed).toEqual([]);
    expect(saved.bookmarks).toEqual(['binary-search']);
  });
  it('recovers from invalid storage and ignores unknown ids', () => {
    localStorage.setItem('algo-atlas.study.v1', '{');
    const state = TestBed.inject(StudyState);
    state.toggle('completed', 'unknown');
    expect(state.percent()).toBe(0);
  });
});
