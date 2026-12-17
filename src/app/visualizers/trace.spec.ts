import { describe, expect, it } from 'vitest';
import { entries } from '../catalog/catalog';
import { bars, graph, grid, row } from './trace';

describe('Trace snapshots', () => {
  it('keeps earlier values, marks and swap positions when the algorithm reuses its arrays', () => {
    const values = [5, 1, 3];
    const pair: [number, number] = [0, 1];
    const done: number[] = [];
    const comparison = bars('Values', values, pair, done, pair);
    const sequence = row('Queue', values, pair, done);
    const table = grid('Costs', [values], pair, done);

    values.sort((a, b) => a - b);
    pair[0] = 2;
    done.push(2);

    expect(comparison.swap).toEqual([0, 1]);
    expect(comparison.values).toEqual([5, 1, 3]);
    expect(sequence.values).toEqual([5, 1, 3]);
    expect(table.values).toEqual([[5, 1, 3]]);
    for (const snapshot of [comparison, sequence, table]) {
      expect(snapshot.active).toEqual([0, 1]);
      expect(snapshot.done).toEqual([]);
    }
  });

  it('copies the nested graph tuples before the next relaxation', () => {
    const start: [string, number, number] = ['A', 0, 50];
    const edge: [number, number, number] = [0, 1, 9];
    const highlight: [number, number] = [0, 1];
    const before = graph([start, ['B', 100, 50]], [edge], [], [], true, [highlight]);
    start[0] = 'Visited';
    edge[2] = 3;
    highlight.reverse();
    expect(before.nodes[0]).toEqual(['A', 0, 50]);
    expect(before.edges).toEqual([[0, 1, 9]]);
    expect(before.highlight).toEqual([[0, 1]]);
  });
});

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
        const context = `${id}, step ${step + 1}`;
        expect(message.trim(), context).toBeTruthy();
        expect(views.length, context).toBeGreaterThan(0);
        for (const [position, view] of views.entries()) {
          const location = `${context}, ${view.kind} ${position + 1} · ${message}`;
          const size = view.kind === 'graph' ? view.nodes.length : view.values.flat().length;
          const marks = [...view.active, ...view.done];
          if (view.kind === 'graph') {
            for (const [from, to] of view.highlight) {
              const exists = view.edges.some(
                ([u, v]) => (u === from && v === to) || (!view.directed && u === to && v === from),
              );
              expect(exists, `${location}, highlighted edge ${from} to ${to}`).toBe(true);
            }
            for (const [from, to] of view.edges) {
              expect(from, location).not.toBe(to);
              marks.push(from, to);
            }
            // Graph layout divides each direction vector by its length.
            const positions = view.nodes.map(([, x, y]) => [x, y]);
            expect(new Set(positions.map(([x, y]) => `${x},${y}`)).size, location).toBe(size);
            for (const coordinate of positions.flat()) {
              expect(coordinate, location).toBeGreaterThanOrEqual(0);
              expect(coordinate, location).toBeLessThanOrEqual(100);
            }
          } else if (view.kind === 'grid') {
            expect(view.values.length, location).toBeGreaterThan(0);
            for (const line of view.values)
              expect(line, location).toHaveLength(view.values[0].length);
          } else if (view.kind === 'bars') {
            const invalid = view.values.filter((n) => !Number.isFinite(n) || n < 0);
            expect(invalid, location).toEqual([]);
            if (view.swap) {
              const [from, to] = view.swap;
              marks.push(from, to);
              expect(from, location).not.toBe(to);
              expect(view.active, location).toEqual(expect.arrayContaining([from, to]));
              const expected = [...view.values];
              [expected[from], expected[to]] = [expected[to], expected[from]];
              expect(frames[step + 1]?.views[position], location).toMatchObject({
                kind: 'bars',
                values: expected,
              });
            }
            if (view.gap !== undefined) marks.push(view.gap);
          }
          const outOfBounds = marks.filter((i) => !Number.isInteger(i) || i < 0 || i >= size);
          expect(outOfBounds, `${location}, invalid indices for size ${size}`).toEqual([]);
        }
      }
    },
  );
});
