import { TestBed } from '@angular/core/testing';
import { within } from '@testing-library/dom';
import { describe, expect, it } from 'vitest';
import { bars, frame, graph, grid, row, type Frame } from './trace';
import { TraceScene } from './trace-scene';

async function render(frames: Frame[]) {
  const fixture = TestBed.createComponent(TraceScene);
  fixture.componentRef.setInput('frames', frames);
  async function show(index: number) {
    fixture.componentRef.setInput('cursor', index);
    await fixture.whenStable();
  }
  await show(0);
  return { view: within(fixture.nativeElement), show };
}

describe('Trace scene', () => {
  it('keeps duplicate bars distinct and moves the right one during a swap', async () => {
    const { view, show } = await render([
      frame('Compare', bars('Values', [2, 2, 1], [1, 2], [], [1, 2])),
      frame('Swapped', bars('Values', [2, 1, 2], [], [2])),
    ]);
    const chart = view.getByRole('img', {
      name: 'Values. 2, 2 active, 1 active. Swap indices 1 and 2.',
    });
    const [first, second] = within(chart).getAllByText('2');
    const one = within(chart).getByText('1');

    await show(1);
    const updated = view.getByRole('img', { name: 'Values. 2, 1, 2 marked' });
    // @for must move the same elements so the browser can animate the exchange.
    const labels = within(updated).getAllByText(/^[12]$/);
    expect(labels[0]).toBe(first);
    expect(labels[1]).toBe(one);
    expect(labels[2]).toBe(second);
  });

  it('replaces the held key with a visible and announced gap', async () => {
    const { view, show } = await render([
      frame('Start', bars('Values', [2, 1, 2])),
      frame('Hold the key', { ...bars('Values', [2, 1, 2], [1], [2]), gap: 1 }),
    ]);
    expect(view.getByText('1')).toBeTruthy();
    await show(1);
    const updated = view.getByRole('img', { name: 'Values. 2, gap active, 2 marked' });
    expect(within(updated).getByText('–')).toBeTruthy();
    expect(within(updated).queryByText('1')).toBeNull();
  });

  it('reserves the full graph height before a linked list splits into two rows', async () => {
    const { view, show } = await render([
      frame(
        'Start',
        graph(
          [
            ['A', 25, 50],
            ['B', 75, 50],
          ],
          [[0, 1]],
          [],
          [],
          true,
        ),
      ),
      frame(
        'Split',
        graph(
          [
            ['A', 25, 25],
            ['B', 25, 75],
          ],
          [],
          [],
          [],
          true,
        ),
      ),
    ]);
    const graphView = view.getByRole('img', { name: 'Nodes A, B. Directed links A to B' });
    const bounds = graphView.getAttribute('viewBox');
    expect(bounds).toBe('0 0 440 215');
    await show(1);
    const split = view.getByRole('img', { name: 'Nodes A, B. Directed links none' });
    expect(split.getAttribute('viewBox')).toBe(bounds);
    expect(split.querySelector('line')).toBeNull();
  });

  it('announces empty rows and keeps matrix highlights in the correct row', async () => {
    const { view } = await render([
      frame(
        'Start',
        row('Stack', []),
        grid(
          'Costs',
          [
            [0, 1],
            [2, 3],
          ],
          [2],
          [1],
        ),
      ),
    ]);
    const stack = view.getByRole('img', { name: 'Stack. Empty' });
    expect(within(stack).getByText('Empty')).toBeTruthy();
    const matrix = view.getByRole('img', {
      name: 'Costs. Row 1. 0, 1 marked. Row 2. 2 active, 3',
    });
    expect(within(matrix).getByText('2').classList.contains('active')).toBe(true);
    expect(within(matrix).getByText('1').classList.contains('done')).toBe(true);
  });

  it('separates reciprocal arrows and highlights only the requested direction', async () => {
    const nodes = [
      ['A', 10, 50],
      ['B', 90, 50],
    ] as const;
    const { view, show } = await render([
      frame(
        'Follow B to A',
        graph(
          nodes,
          [
            [0, 1],
            [1, 0],
          ],
          [1],
          [0],
          true,
          [[1, 0]],
        ),
      ),
      frame('Either direction', graph(nodes, [[0, 1, 0]], [], [], false, [[1, 0]])),
    ]);
    const directed = view.getByRole('img', {
      name: 'Nodes A marked, B active. Directed links A to B, B to A highlighted',
    });
    const lines = directed.querySelectorAll('line');
    expect(lines).toHaveLength(2);
    expect(lines[0].getAttribute('y1')).not.toBe(lines[1].getAttribute('y1'));
    expect(directed.querySelectorAll('path')).toHaveLength(2);
    expect(directed.querySelectorAll('.active path')).toHaveLength(1);

    await show(1);
    const undirected = view.getByRole('img', {
      name: 'Nodes A, B. Undirected links A and B weight 0 highlighted',
    });
    expect(undirected.querySelector('path')).toBeNull();
    expect(undirected.querySelector('.active text')?.textContent).toBe('0');
  });
});
