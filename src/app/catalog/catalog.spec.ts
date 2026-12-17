import { describe, it, expect } from 'vitest';
import { entries, topics, findLesson, loadDetails } from './catalog';

describe('Catalog', () => {
  it('uses unique URL slugs for lessons and topics', () => {
    for (const collection of [entries, topics]) {
      const ids = collection.map((entry) => entry.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
    for (const entry of entries) expect(findLesson(entry.id)).toBe(entry);
  });

  it.each(topics)('keeps the lazy details and demos in sync with $name', async (topic) => {
    const [{ details }, { traces }] = await Promise.all([topic.load(), topic.loadTraces()]);
    const ids = topic.lessons.map(({ id }) => id).sort();
    expect(Object.keys(details).sort()).toEqual(ids);
    expect(Object.keys(traces).sort()).toEqual(ids);
  });

  it.each(topics)('provides complete lessons for $name', async (topic) => {
    expect(topic.lessons.length).toBeGreaterThan(0);
    for (const lesson of topic.lessons) {
      const body = await loadDetails(lesson.id);
      expect(body.steps.length).toBeGreaterThanOrEqual(2);
      expect(body.tips.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(new Set(body.tips.map((tip) => tip.trim())).size, lesson.id).toBe(body.tips.length);
      for (const text of [
        lesson.summary,
        lesson.title,
        lesson.time,
        lesson.space,
        body.intuition,
        body.analysis,
        body.challenge,
        body.sample,
        body.benchmark,
        body.scenario,
        ...body.tips,
        body.code,
        body.example,
        ...body.steps,
      ]) {
        expect(text.trim().length, lesson.id).toBeGreaterThan(0);
      }
    }
  });

  it.each(entries)(
    'provides six increasing benchmark sizes and a valid model for $id',
    async ({ id }) => {
      const { sizes, model } = await loadDetails(id);
      expect(sizes).toHaveLength(6);
      let previousSize = 0;
      let previousCost = 0;
      for (const n of sizes) {
        expect(Number.isSafeInteger(n)).toBe(true);
        expect(n).toBeGreaterThan(previousSize);
        const cost = model(n);
        expect(Number.isFinite(cost)).toBe(true);
        expect(cost).toBeGreaterThan(0);
        expect(cost).toBeGreaterThanOrEqual(previousCost);
        previousSize = n;
        previousCost = cost;
      }
    },
  );
});
