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
      for (const [step, { message, views }] of frames.entries()) {
        expect(message.trim()).toBeTruthy();
        expect(views.length).toBeGreaterThan(0);
        for (const [position, view] of views.entries()) {
          const size = view.kind === 'graph' ? view.nodes.length : view.values.flat().length;
          const marks = [...view.active, ...view.done];
          if (view.kind === 'graph') {
            for (const [from, to] of view.highlight) {
              const exists = view.edges.some(
                ([u, v]) => (u === from && v === to) || (!view.directed && u === to && v === from),
              );
              expect(exists, message).toBe(true);
            }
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
            expect(view.values.every((n) => Number.isFinite(n) && n >= 0)).toBe(true);
            if (view.swap) {
              const [from, to] = view.swap;
              marks.push(from, to);
              expect(view.active).toEqual(expect.arrayContaining([from, to]));
              const expected = [...view.values];
              [expected[from], expected[to]] = [expected[to], expected[from]];
              expect(frames[step + 1]?.views[position], message).toMatchObject({
                kind: 'bars',
                values: expected,
              });
            }
            if (view.gap !== undefined) marks.push(view.gap);
          }
          expect(marks.every((i) => Number.isInteger(i) && i >= 0 && i < size)).toBe(true);
        }
      }
    },
  );
});
