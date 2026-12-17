import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { entries } from '../catalog/catalog';
import { StudyState } from './study-state';

describe('StudyState', () => {
  const key = 'algo-atlas.study.v1';

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(key);
    delete document.documentElement.dataset['theme'];
  });

  it('publishes a new bookmark set on each toggle without changing earlier snapshots', () => {
    const state = TestBed.inject(StudyState);
    const empty = state.bookmarks();
    state.toggle('bookmarks', 'merge-sort');
    const saved = state.bookmarks();
    state.toggle('bookmarks', 'merge-sort');

    expect([...empty]).toEqual([]);
    expect([...saved]).toEqual(['merge-sort']);
    expect([...state.bookmarks()]).toEqual([]);
  });

  it('restores valid saved lessons and deduplicates stale progress', () => {
    localStorage.setItem(key, JSON.stringify({ completed: ['gone', 'merge-sort', 'merge-sort'] }));
    const state = TestBed.inject(StudyState);
    expect([...state.completed()]).toEqual(['merge-sort']);
    state.toggle('bookmarks', 'binary-search');
    state.toggle('completed', 'merge-sort');
    TestBed.tick();
    const saved = JSON.parse(localStorage.getItem(key)!);
    expect(saved.completed).toEqual([]);
    expect(saved.bookmarks).toEqual(['binary-search']);
  });

  it.each(['{', 'null', '{"bookmarks":{},"completed":"all","dark":"true","list":1}'])(
    'repairs invalid stored state %s on the next write',
    (raw) => {
      localStorage.setItem(key, raw);
      const state = TestBed.inject(StudyState);
      state.toggle('completed', 'unknown');
      state.toggle('bookmarks', 'bubble-sort');
      TestBed.tick();
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
        bookmarks: ['bubble-sort'],
        completed: [],
        dark: false,
        list: false,
      });
    },
  );

  it('restores preferences and synchronizes the theme and storage on change', () => {
    localStorage.setItem(key, JSON.stringify({ dark: true, list: true }));
    const state = TestBed.inject(StudyState);
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(state.list()).toBe(true);

    state.dark.set(false);
    state.list.set(false);
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({ dark: false, list: false });
  });

  it('keeps progress in memory when the browser blocks storage', () => {
    const blocked = () => {
      throw new DOMException('Storage disabled', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    const state = TestBed.inject(StudyState);
    expect(state.percent()).toBe(0);
    state.toggle('completed', 'merge-sort');
    TestBed.tick();
    expect(state.temporary()).toBe(true);
    expect(state.completed().has('merge-sort')).toBe(true);
    expect(state.percent()).toBe(Math.round(100 / entries.length));
    state.toggle('completed', 'merge-sort');
    expect(state.percent()).toBe(0);
  });

  it('saves earlier progress and clears the warning when storage recovers', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    const state = TestBed.inject(StudyState);
    state.toggle('completed', 'merge-sort');
    TestBed.tick();
    expect(state.temporary()).toBe(true);
    expect(localStorage.getItem(key)).toBeNull();

    // The next change should write the entire session, including the failed save.
    state.toggle('bookmarks', 'binary-search');
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({
      completed: ['merge-sort'],
      bookmarks: ['binary-search'],
    });
    expect(state.temporary()).toBe(false);
  });
});
