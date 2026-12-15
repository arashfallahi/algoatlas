import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import {
  LucideBookmark,
  LucideChartColumn,
  LucideDynamicIcon,
  LucideLibrary,
  LucideMenu,
  LucideMoon,
  LucidePanelLeft,
  LucideSearch,
  LucideSquareTerminal,
  LucideSun,
  LucideX,
} from '@lucide/angular';
import { map } from 'rxjs';
import { entries, topics } from './catalog/catalog';
import { Feedback } from './feedback/feedback';
import { StudyState } from './study/study-state';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    Feedback,
    RouterLink,
    RouterLinkActive,
    NgTemplateOutlet,
    LucideDynamicIcon,
    LucideMenu,
    LucidePanelLeft,
    LucideSearch,
    LucideMoon,
    LucideSun,
    LucideX,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '(document:keydown)': 'focusSearch($event)', '[class.collapsed]': 'collapsed()' },
})
export class App {
  private readonly router = inject(Router);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('search');
  protected readonly study = inject(StudyState);
  protected readonly topics = topics;
  protected readonly count = entries.length;
  protected readonly collapsed = signal(false);
  protected readonly links = [
    { path: '/', name: 'Library', icon: LucideLibrary },
    { path: '/playground', name: 'Playground', icon: LucideSquareTerminal },
    { path: '/bookmarks', name: 'Bookmarks', icon: LucideBookmark },
    { path: '/progress', name: 'My Progress', icon: LucideChartColumn },
  ];
  protected readonly query = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('q') ?? '')),
    { initialValue: '' },
  );

  protected find(value: string) {
    void this.router.navigate(['/'], {
      queryParams: { q: value || null },
      replaceUrl: !!this.query(),
    });
  }

  protected focusSearch(event: KeyboardEvent) {
    if (
      event.key !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest('input,textarea,select,dialog')))
    )
      return;
    event.preventDefault();
    this.field().nativeElement.focus();
  }
}
