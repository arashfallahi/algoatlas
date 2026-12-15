import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findLesson } from '../catalog/catalog';
import { AlgorithmDemo } from './algorithm-demo';

async function setup(id?: string) {
  const fixture = TestBed.createComponent(AlgorithmDemo);
  const el: HTMLElement = fixture.nativeElement;
  if (id) fixture.componentRef.setInput('lesson', findLesson(id));
  fixture.detectChanges();
  await fixture.whenStable();
  function click(selector: string) {
    el.querySelector<HTMLButtonElement>(selector)!.click();
    fixture.detectChanges();
  }
  function change(selector: string, value: string, event = 'change') {
    const control = el.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    control.value = value;
    control.dispatchEvent(new Event(event));
    fixture.detectChanges();
  }
  const position = () => el.querySelector<HTMLInputElement>('input')!.valueAsNumber;
  const caption = () => el.querySelector('p')!.textContent;
  return { el, fixture, click, change, position, caption };
}

describe('Demo player', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows Bubble Sort initially and links to the chosen demo', async () => {
    const { el, fixture, change, position } = await setup();
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/lessons/bubble-sort');
    change('select[aria-label="Choose demo"]', 'sudoku');
    await fixture.whenStable();
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/lessons/sudoku');
    expect(el.querySelectorAll('.matrix span')).toHaveLength(81);
    const board = el.querySelector('.matrix')?.parentElement?.getAttribute('aria-label');
    expect(board).toContain('Row 1.');
    expect(board).toContain('Row 9.');
    expect(position()).toBe(0);
  });

  it('draws proportional histogram bars, including the zero sentinel', async () => {
    const { el } = await setup('largest-histogram-rectangle');
    const heights = [...el.querySelectorAll<HTMLElement>('.bar i')].map((bar) =>
      parseFloat(bar.style.height),
    );
    expect(heights).toHaveLength(6);
    [2, 1, 5, 6, 2, 0].forEach((value, i) => expect(heights[i]).toBeCloseTo((value * 100) / 6));
  });

  it('describes the highlighted directed edge and its weight', async () => {
    const { el, change } = await setup('dijkstra');
    change('input', '2', 'input');
    const graph = el.querySelector('app-trace-graph [role="img"]');
    expect(graph?.getAttribute('aria-label')).toContain(
      'Directed links A to B weight 9 highlighted',
    );
    expect(graph?.querySelectorAll('.edge.active path')).toHaveLength(1);
  });

  it('starts on demand, pauses and supports stepping and scrubbing both ways', async () => {
    const { click, change, fixture, position, caption } = await setup('binary-search');
    const start = caption();
    const tick = (ms: number) => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
    };
    tick(5000);
    expect(position()).toBe(0);
    change('select', '2');
    click('.primary');
    tick(600);
    expect(position()).toBe(1);
    expect(caption()).not.toBe(start);
    click('.primary');
    tick(3000);
    expect(position()).toBe(1);
    click('[aria-label="Previous step"]');
    expect(caption()).toBe(start);
    click('[aria-label="Next step"]');
    expect(position()).toBe(1);
    click('.primary');
    change('input', '2', 'input');
    tick(3000);
    expect(position()).toBe(2);
    click('[aria-label="Reset demo"]');
    expect(position()).toBe(0);
  });

  it('stops at the end, replays, and cancels playback when switching lessons or leaving', async () => {
    const { click, fixture, el, position } = await setup('middle-node');
    click('.primary');
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(el.querySelector('.primary')?.textContent).toContain('Replay');
    click('.primary');
    expect(position()).toBe(0);
    fixture.componentRef.setInput('lesson', findLesson('breadth-first-search'));
    fixture.detectChanges();
    await fixture.whenStable();
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(position()).toBe(0);
    expect(el.querySelector('app-trace-graph')).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
    click('.primary');
    fixture.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});
