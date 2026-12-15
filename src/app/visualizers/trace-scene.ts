import { Component, computed, input } from '@angular/core';
import type { Frame, View } from './trace';
import { TraceGraph } from './trace-graph';

function layout(view: View) {
  if (view.kind === 'graph') return view;
  const values = view.values.flat();
  const columns = view.kind === 'grid' ? view.values[0].length : values.length;
  const cells = values.map((value, i) => ({
    value,
    active: view.active.includes(i),
    done: view.done.includes(i),
  }));
  const labels = cells.map(
    ({ value, active, done }, i) =>
      (view.kind === 'bars' && i === view.gap ? 'gap' : value) +
      (active ? ' active' : done ? ' marked' : ''),
  );
  const content =
    view.kind === 'grid'
      ? view.values
          .map((_, i) => `Row ${i + 1}. ${labels.slice(i * columns, (i + 1) * columns).join(', ')}`)
          .join('. ')
      : labels.join(', ');
  const description = view.label + '. ' + (content || 'Empty');
  if (view.kind === 'bars') {
    const max = Math.max(1, ...view.values);
    const swap = view.swap;
    const series = cells.map((cell, i) => ({
      ...cell,
      // Preserve element identity during swaps, including duplicate values.
      key: cell.value + '-' + values.slice(0, i).filter((n) => n === cell.value).length,
      height: (Number(cell.value) * 100) / max,
      gap: i === view.gap,
    }));
    return {
      kind: view.kind,
      columns,
      series,
      description: swap ? `${description}. Swap indices ${swap[0]} and ${swap[1]}.` : description,
      label: view.label,
      start: swap && ((Math.min(...swap) + 0.5) * 100) / columns,
      span: swap && (Math.abs(swap[1] - swap[0]) * 100) / columns,
    };
  }
  return { kind: view.kind, columns, cells, label: view.label, description };
}

@Component({
  selector: 'app-trace-scene',
  templateUrl: './trace-scene.html',
  styleUrl: './trace-scene.scss',
  imports: [TraceGraph],
})
export class TraceScene {
  readonly frames = input.required<readonly Frame[]>();
  readonly cursor = input.required<number>();
  // Use one view box throughout a trace, even when a list splits into several rows.
  protected readonly compactGraph = computed(() =>
    this.frames().every((frame) =>
      frame.views.every((view) => view.kind !== 'graph' || view.nodes.every(([, , y]) => y === 50)),
    ),
  );
  protected readonly views = computed(() => this.frames()[this.cursor()].views.map(layout));
}
