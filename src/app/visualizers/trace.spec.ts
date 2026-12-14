import { describe, expect, it } from 'vitest';
import { entries } from '../catalog/catalog';

describe('Interactive lesson coverage', () => {
  it.each(entries)(
    'provides a navigable sequence with valid highlights for $id',
    async ({ id, topic }) => {
      const { traces } = await topic.loadTraces();
      const frames = traces[id]();
      expect(frames.length).toBeGreaterThan(2);
      expect(frames[0].message).not.toEqual(frames.at(-1)!.message);
      expect(new Set(frames.map((f) => JSON.stringify(f.views))).size).toBeGreaterThan(1);
      for (const { message, views } of frames) {
        expect(message.trim()).toBeTruthy();
        expect(views.length).toBeGreaterThan(0);
        for (const view of views) {
          const size = view.kind === 'graph' ? view.nodes.length : view.values.flat().length;
          const marks = [...view.active, ...view.done];
          if (view.kind === 'graph') {
            for (const [from, to] of [...view.edges, ...view.highlight]) {
              expect(from).not.toBe(to);
              marks.push(from, to);
            }
            for (const [, x, y] of view.nodes)
              expect(x >= 0 && x <= 100 && y >= 0 && y <= 100).toBe(true);
          } else if (view.kind === 'grid') {
            expect(view.values.length).toBeGreaterThan(0);
            expect(view.values.every((r) => r.length === view.values[0].length)).toBe(true);
          } else if (view.kind === 'bars') {
            expect(view.values.every((n) => n >= 0)).toBe(true);
            if (view.swap) marks.push(...view.swap);
            if (view.gap !== undefined) marks.push(view.gap);
          }
          expect(marks.every((i) => Number.isInteger(i) && i >= 0 && i < size)).toBe(true);
        }
      }
    },
  );
});
