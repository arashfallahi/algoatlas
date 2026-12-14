import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideCheck,
  LucideCopy,
  LucideLightbulb,
  LucideSquareTerminal,
} from '@lucide/angular';
import type { LessonDetails } from '../catalog/lesson';
import { findLesson } from '../catalog/catalog';
import { GrowthChart } from '../playground/growth-chart';
import { StudyState } from '../study/study-state';
import { Bookmark } from '../shared/bookmark';
import { BubbleDemo } from '../visualizers/bubble-sort/bubble-demo';

@Component({
  selector: 'app-lesson-page',
  imports: [
    RouterLink,
    Bookmark,
    BubbleDemo,
    GrowthChart,
    LucideArrowLeft,
    LucideArrowRight,
    LucideCheck,
    LucideCopy,
    LucideLightbulb,
    LucideSquareTerminal,
  ],
  templateUrl: './lesson-page.html',
  styleUrl: './lesson-page.scss',
})
export class LessonPage {
  readonly details = input.required<LessonDetails>();
  readonly id = input.required<string>();
  protected readonly study = inject(StudyState);
  protected readonly entry = computed(() => findLesson(this.id())!);
  protected readonly next = computed(() => {
    const lessons = this.entry().topic.lessons;
    const index = lessons.findIndex((lesson) => lesson.id === this.id());
    return lessons[index + 1];
  });
  protected readonly copyLabel = linkedSignal({ source: this.id, computation: () => 'Copy code' });

  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.details().code);
      this.copyLabel.set('Copied');
    } catch {
      this.copyLabel.set('Select code to copy manually');
    }
  }
}
