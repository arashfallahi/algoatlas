import { Component, computed, input } from '@angular/core';
import type { Entry } from '../catalog/catalog';

// Keep card illustrations independent of the lazy walkthroughs.
const searchRows: Partial<Record<string, { values: number[]; focus: number }>> = {
  'linear-search': { values: [8, 2, 6, 2], focus: 1 },
  'binary-search': { values: [1, 4, 6, 8, 9], focus: 2 },
  'lower-bound': { values: [1, 3, 3, 8], focus: 1 },
  'upper-bound': { values: [1, 3, 3, 8], focus: 3 },
  'rotated-search': { values: [5, 6, 7, 1, 2, 3, 4], focus: 3 },
  'peak-finding': { values: [2, 5, 7, 4], focus: 2 },
  'binary-search-on-answer': { values: [1, 2, 3, 4, 5, 6, 7, 8], focus: 4 },
  quickselect: { values: [6, 1, 4, 3], focus: 2 },
};

@Component({
  selector: 'app-diagram',
  templateUrl: './diagram.html',
  styleUrl: './diagram.scss',
  host: { 'aria-hidden': 'true', '[attr.data-topic]': 'entry().topic.id' },
})
export class Diagram {
  readonly entry = input.required<Entry>();
  protected readonly searchRow = computed(() => searchRows[this.entry().id]);
  protected readonly values = computed(() => {
    const item = this.entry();
    if (item.topic.id === 'strings') return ['A', 'B', 'A', 'C', 'A', 'B', 'A'];
    if (item.topic.id === 'math') return [1, 0, 1, 1, 0, 0, 1];
    if (item.id === 'dutch-national-flag') return [0, 0, 1, 2, 0, 2, 2];
    if (item.id === 'majority-vote') return [2, 1, 3, 2, 3, 3, 3];
    return [1, 3, 5, 7, 9, 12, 16];
  });
  protected readonly tree = computed(() => {
    switch (this.entry().id) {
      case 'heap-sort':
        return [4, 2, 3, 1];
      case 'heap-insertion':
        return [1, 2, 6, 5];
      case 'tree-depth':
      case 'lowest-common-ancestor':
        return [1, 2, 3, 4, 5];
      case 'bst-lookup':
        return [10, 5, 15, 2, 7];
      case 'validate-bst':
        return [10, 5, 15, 2, 8, 7, 20];
      default:
        return [4, 2, 6, 1, 3, 5, 7];
    }
  });
}
