import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { findLesson, findTopic } from '../catalog/catalog';
import { Diagram } from './diagram';

function labels(id: string) {
  const fixture = TestBed.createComponent(Diagram);
  fixture.componentRef.setInput('entry', findLesson(id));
  fixture.detectChanges();
  const card: HTMLElement = fixture.nativeElement;
  return [...card.querySelectorAll('svg text')].map((node) => node.textContent.trim());
}

describe('Lesson card diagrams', () => {
  it.each(findTopic('searching')!.lessons)(
    'shows the walkthrough input for $id',
    async ({ id }) => {
      const { traces } = await findTopic('searching')!.loadTraces();
      const first = traces[id]()[0].views[0];
      if (first.kind !== 'row' && first.kind !== 'bars') throw new Error('Expected a sequence');
      expect(labels(id)).toEqual(first.values.filter((value) => value !== 'end').map(String));
    },
  );

  it.each([...findTopic('trees')!.lessons, findLesson('heap-sort')!])(
    'matches a real tree state in $id',
    async ({ id }) => {
      const { traces } = await findLesson(id)!.topic.loadTraces();
      const levels = traces[id]().flatMap(({ views }) =>
        views.flatMap((view) =>
          view.kind === 'graph' ? [view.nodes.map(([value]) => String(value))] : [],
        ),
      );
      expect(levels).toContainEqual(labels(id));
    },
  );

  it('shows the offset counts and the stable ones pass', () => {
    expect(labels('counting-sort')).toEqual([
      'Key',
      '-1',
      '0',
      '1',
      '2',
      'Count',
      '1',
      '1',
      '0',
      '2',
    ]);
    expect(labels('radix-sort')).toEqual([
      'Input',
      '21',
      '12',
      '11',
      'Ones pass',
      '21',
      '11',
      '12',
    ]);
  });
});
