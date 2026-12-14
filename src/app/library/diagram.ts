import { Component, input } from '@angular/core';
import type { Entry } from '../catalog/catalog';

@Component({
  selector: 'app-diagram',
  templateUrl: './diagram.html',
  styleUrl: './diagram.scss',
  host: { 'aria-hidden': 'true', '[attr.data-topic]': 'entry().topic.id' },
})
export class Diagram {
  readonly entry = input.required<Entry>();
}
