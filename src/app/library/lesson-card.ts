import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideCircleCheck, LucideClock, LucideDynamicIcon } from '@lucide/angular';
import type { Entry } from '../catalog/catalog';
import { Bookmark } from '../shared/bookmark';
import { StudyState } from '../study/study-state';
import { Diagram } from './diagram';

@Component({
  selector: 'app-lesson-card',
  imports: [RouterLink, LucideCircleCheck, LucideClock, LucideDynamicIcon, Diagram, Bookmark],
  templateUrl: './lesson-card.html',
  styleUrl: './lesson-card.scss',
})
export class LessonCard {
  readonly entry = input.required<Entry>();
  readonly compact = input(false);
  protected readonly study = inject(StudyState);
}
