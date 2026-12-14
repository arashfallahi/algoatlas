import { Component, computed, effect, input, linkedSignal, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideActivity,
  LucideArrowRight,
  LucideChevronDown,
  LucidePause,
  LucidePlay,
  LucideRotateCcw,
  LucideStepBack,
  LucideStepForward,
} from '@lucide/angular';
import { findLesson, topics, type Entry } from '../catalog/catalog';
import { TraceScene } from './trace-scene';

@Component({
  selector: 'app-algorithm-demo',
  templateUrl: './algorithm-demo.html',
  styleUrl: './algorithm-demo.scss',
  imports: [
    RouterLink,
    TraceScene,
    LucideActivity,
    LucideArrowRight,
    LucideChevronDown,
    LucidePause,
    LucidePlay,
    LucideRotateCcw,
    LucideStepBack,
    LucideStepForward,
  ],
})
export class AlgorithmDemo {
  readonly lesson = input<Entry>();
  protected readonly topics = topics;
  protected readonly selection = signal('bubble-sort');
  protected readonly entry = computed(() => this.lesson() ?? findLesson(this.selection())!);
  protected readonly demo = resource({
    params: this.entry,
    loader: async ({ params }) => {
      const { traces } = await params.topic.loadTraces();
      return traces[params.id]();
    },
  });
  protected readonly speed = signal(1);
  protected readonly cursor = linkedSignal({ source: this.entry, computation: () => 0 });
  protected readonly playing = linkedSignal({ source: this.entry, computation: () => false });
  protected readonly done = computed(
    () => this.demo.hasValue() && this.cursor() === this.demo.value().length - 1,
  );

  constructor() {
    effect((cleanup) => {
      if (!this.playing()) return;
      const timer = setInterval(() => {
        if (!this.playing()) return;
        this.cursor.update((i) => i + 1);
        if (this.done()) this.playing.set(false);
      }, 1200 / this.speed());
      cleanup(() => clearInterval(timer));
    });
  }

  protected play() {
    if (this.done()) this.cursor.set(0);
    this.playing.update((on) => !on);
  }

  protected move(index: number) {
    this.playing.set(false);
    this.cursor.set(index);
  }
}
