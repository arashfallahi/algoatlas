import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  LucideChevronDown,
  LucideDynamicIcon,
  LucideLayoutGrid,
  LucideList,
  LucideShuffle,
  LucideSlidersHorizontal,
} from '@lucide/angular';
import { entries, findTopic, topics } from '../catalog/catalog';
import { difficulties, type Difficulty } from '../catalog/lesson';
import { StudyState } from '../study/study-state';
import { BubbleDemo } from '../visualizers/bubble-sort/bubble-demo';
import { LessonCard } from './lesson-card';
import { browse, orders, type Order } from './browse';

@Component({
  selector: 'app-library',
  imports: [
    RouterLink,
    BubbleDemo,
    LessonCard,
    LucideChevronDown,
    LucideDynamicIcon,
    LucideLayoutGrid,
    LucideList,
    LucideShuffle,
    LucideSlidersHorizontal,
  ],
  templateUrl: './library.html',
  styleUrl: './library.scss',
})
export class Library {
  readonly view = input.required<'library' | 'bookmarks' | 'topic' | 'progress'>();
  readonly q = input('', {
    transform: (value: string | string[] | undefined) =>
      (Array.isArray(value) ? value[0] : value) ?? '',
  });
  readonly topic = input<string>();
  private readonly router = inject(Router);
  protected readonly study = inject(StudyState);
  protected readonly levels = difficulties;
  protected readonly orders = orders;
  protected readonly level = linkedSignal<string | undefined, Difficulty | ''>({
    source: this.topic,
    computation: () => '',
  });
  protected readonly order = signal<Order>('Recommended');
  protected readonly title = computed(() => {
    switch (this.view()) {
      case 'bookmarks':
        return 'Bookmarks';
      case 'progress':
        return 'My Progress';
      case 'topic':
        return findTopic(this.topic() ?? '')?.name;
      case 'library':
        return this.q() ? 'Search results' : 'Algorithm Library';
    }
  });
  protected readonly breakdown = computed(() =>
    topics.map((topic) => ({
      topic,
      count: topic.lessons.filter((item) => this.study.completed().has(item.id)).length,
    })),
  );
  protected readonly scope = computed(() => {
    switch (this.view()) {
      case 'bookmarks':
        return entries.filter((item) => this.study.bookmarks().has(item.id));
      case 'progress':
        return entries.filter((item) => this.study.completed().has(item.id));
      case 'topic':
        return entries.filter((item) => item.topic.id === this.topic());
      case 'library':
        return entries;
    }
  });
  protected readonly results = computed(() =>
    browse(this.scope(), this.q(), this.level(), this.order()),
  );
  protected readonly limit = linkedSignal({
    source: () => [this.topic(), this.q(), this.level(), this.order()],
    computation: () => 12,
  });
  protected readonly visible = computed(() => this.results().slice(0, this.limit()));

  protected randomLesson() {
    const items = this.results();
    if (items.length)
      void this.router.navigate(['/lessons', items[Math.floor(Math.random() * items.length)].id]);
  }
}
