import { Component, computed, input } from '@angular/core';
import type { Graph } from './trace';

function layout(graph: Graph) {
  const nodes = graph.nodes.map(([value, x, y], i) => ({
    value,
    x: 30 + x * 3.8,
    y: 30 + y * 1.55,
    active: graph.active.includes(i),
    done: graph.done.includes(i),
  }));
  const edges = graph.edges.map(([from, to, weight]) => {
    const a = nodes[from],
      b = nodes[to];
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const ux = dx / length,
      uy = dy / length;
    // Keep reciprocal links distinct. Offset both to their own right.
    const offset = graph.directed && graph.edges.some(([u, v]) => u === to && v === from) ? 8 : 0;
    const active = graph.highlight.some(
      ([u, v]) => (u === from && v === to) || (!graph.directed && u === to && v === from),
    );
    return {
      x1: a.x - uy * offset,
      y1: a.y + ux * offset,
      x2: b.x - uy * offset - ux * (graph.directed ? 24 : 21),
      y2: b.y + ux * offset - uy * (graph.directed ? 24 : 21),
      angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      weight,
      active,
      label:
        a.value +
        (graph.directed ? ' to ' : ' and ') +
        b.value +
        (weight === undefined ? '' : ' weight ' + weight) +
        (active ? ' highlighted' : ''),
    };
  });
  const labels = nodes.map((n) => n.value + (n.active ? ' active' : n.done ? ' marked' : ''));
  return {
    nodes,
    edges,
    description:
      'Nodes ' +
      labels.join(', ') +
      (graph.directed ? '. Directed links ' : '. Undirected links ') +
      (edges.map((edge) => edge.label).join(', ') || 'none'),
  };
}

@Component({
  selector: 'app-trace-graph',
  templateUrl: './trace-graph.html',
  styleUrl: './trace-graph.scss',
})
export class TraceGraph {
  readonly compact = input.required<boolean>();
  readonly graph = input.required<Graph>();
  protected readonly drawing = computed(() => layout(this.graph()));
}
