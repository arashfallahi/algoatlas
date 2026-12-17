import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { entries, findLesson } from '../catalog/catalog';

const key = 'algo-atlas.study.v1';
type Collection = 'bookmarks' | 'completed';

function validIds(value: unknown): ReadonlySet<string> {
  return new Set(Array.isArray(value) ? value.filter((id) => findLesson(id)) : []);
}

@Injectable({ providedIn: 'root' })
export class StudyState {
  private readonly document = inject(DOCUMENT);
  readonly temporary = signal(false);
  private readonly initial = this.read();
  private readonly saved = signal(validIds(this.initial['bookmarks']));
  private readonly finished = signal(validIds(this.initial['completed']));
  readonly bookmarks = this.saved.asReadonly();
  readonly completed = this.finished.asReadonly();
  readonly percent = computed(() => Math.round((this.completed().size * 100) / entries.length));
  readonly dark = signal(this.initial['dark'] === true);
  readonly list = signal(this.initial['list'] === true);

  constructor() {
    effect(() => {
      this.document.documentElement.dataset['theme'] = this.dark() ? 'dark' : 'light';
      const data = {
        bookmarks: [...this.bookmarks()],
        completed: [...this.completed()],
        dark: this.dark(),
        list: this.list(),
      };
      try {
        localStorage.setItem(key, JSON.stringify(data));
        this.temporary.set(false);
      } catch {
        this.temporary.set(true);
      }
    });
  }

  toggle(collection: Collection, id: string) {
    if (!findLesson(id)) return;
    const items = collection === 'bookmarks' ? this.saved : this.finished;
    items.update((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  private read(): Record<string, unknown> {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '{}') ?? {};
    } catch {
      return {};
    }
  }
}
