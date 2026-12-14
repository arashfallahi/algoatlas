import { Component, inject, input } from '@angular/core';
import { LucideBookmark } from '@lucide/angular';
import type { Lesson } from '../catalog/lesson';
import { StudyState } from '../study/study-state';

@Component({
  selector: 'app-bookmark',
  imports: [LucideBookmark],
  template: `
    @let saved = study.bookmarks().has(lesson().id);
    <button
      class="icon-btn"
      [attr.aria-label]="'Bookmark ' + lesson().title"
      [attr.aria-pressed]="saved"
      (click)="study.toggle('bookmarks', lesson().id)"
    >
      <svg lucideBookmark size="17" [attr.fill]="saved ? 'currentColor' : 'none'"></svg>
    </button>
  `,
  styles: `
    :host {
      display: flex;
    }
    button {
      border-radius: 50%;
      min-height: 32px;
      width: 32px;
      background: var(--surface);
      box-shadow: 0 1px 5px #171a3010;
      color: var(--text);
    }
    [aria-pressed='true'] {
      color: var(--brand);
    }
  `,
})
export class Bookmark {
  readonly lesson = input.required<Lesson>();
  protected readonly study = inject(StudyState);
}
