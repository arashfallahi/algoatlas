import { Component, computed, effect, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideActivity,
  LucideArrowRight,
  LucidePause,
  LucidePlay,
  LucideRotateCcw,
  LucideStepBack,
  LucideStepForward,
} from '@lucide/angular';
import { bubbleTrace, type Frame } from './trace';

const initial = [4, 7, 2, 9, 5, 3, 8, 1, 6];
const preview: Frame = {
  values: initial,
  pair: 3,
  sortedFrom: initial.length,
  message: 'Compare neighboring values and swap them when they’re out of order.',
};

@Component({
  selector: 'app-bubble-demo',
  templateUrl: './bubble-demo.html',
  styleUrl: './bubble-demo.scss',
  imports: [
    RouterLink,
    LucideActivity,
    LucideArrowRight,
    LucidePause,
    LucidePlay,
    LucideRotateCcw,
    LucideStepBack,
    LucideStepForward,
  ],
})
export class BubbleDemo {
  readonly lesson = input(false);
  protected readonly frames = bubbleTrace(initial);
  protected readonly cursor = signal(-1);
  protected readonly playing = signal(false);
  protected readonly frame = computed(() => this.frames[this.cursor()] ?? preview);
  protected readonly done = computed(() => this.cursor() === this.frames.length - 1);
  protected readonly pointer = computed(() => {
    const { values, pair } = this.frame();
    if (pair === null || values[pair] <= values[pair + 1]) return null;
    return 'translate(' + (40 + pair * 53) + ' ' + (157 - values[pair] * 13) + ')';
  });

  constructor() {
    effect((cleanup) => {
      if (!this.playing()) return;
      const timer = setInterval(() => {
        this.cursor.update((i) => i + 1);
        if (this.done()) this.playing.set(false);
      }, 1050);
      cleanup(() => clearInterval(timer));
    });
  }

  protected play() {
    if (this.done() || this.cursor() < 0) this.cursor.set(0);
    this.playing.update((on) => !on);
  }

  protected move(index: number) {
    this.playing.set(false);
    this.cursor.set(index);
  }
}
