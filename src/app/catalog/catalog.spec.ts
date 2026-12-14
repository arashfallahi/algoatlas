import { describe, it, expect } from 'vitest';
import { entries, topics, findLesson, loadDetails } from './catalog';

describe('Catalog', () => {
  it('uses unique, stable URLs for lessons and topics', () => {
    for (const collection of [entries, topics]) {
      const ids = collection.map((entry) => entry.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
    for (const entry of entries) expect(findLesson(entry.id)).toBe(entry);
  });

  it.each(topics)('provides complete lessons for $name', async (topic) => {
    expect(topic.lessons.length).toBeGreaterThan(0);
    for (const lesson of topic.lessons) {
      const body = await loadDetails(lesson.id);
      expect(body.steps.length).toBeGreaterThanOrEqual(2);
      for (const text of [
        lesson.summary,
        lesson.title,
        lesson.time,
        lesson.space,
        body.tip,
        body.code,
        body.example,
        ...body.steps,
      ]) {
        expect(text.trim().length, lesson.id).toBeGreaterThan(0);
      }
    }
  });
});
