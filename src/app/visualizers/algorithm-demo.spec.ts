import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { within } from '@testing-library/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findLesson, type Topic } from '../catalog/catalog';
import { AlgorithmDemo } from './algorithm-demo';

async function setup(id?: string) {
  const fixture = TestBed.createComponent(AlgorithmDemo);
  const el: HTMLElement = fixture.nativeElement;
  if (id) fixture.componentRef.setInput('lesson', findLesson(id));
  fixture.detectChanges();
  await fixture.whenStable();
  const view = within(el);
  function click(name: string) {
    view.getByRole('button', { name }).click();
    fixture.detectChanges();
  }
  function change(name: string, value: string) {
    const control = view.getByLabelText<HTMLInputElement | HTMLSelectElement>(name);
    control.value = value;
    control.dispatchEvent(new Event(control instanceof HTMLInputElement ? 'input' : 'change'));
    fixture.detectChanges();
  }
  const position = () => view.getByLabelText<HTMLInputElement>('Demo step').valueAsNumber;
  const caption = () => el.querySelector('p')!.textContent;
  return { el, view, fixture, click, change, position, caption };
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
    change('Choose demo', 'sudoku');
    await fixture.whenStable();
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/lessons/sudoku');
    expect(el.querySelectorAll('.matrix span')).toHaveLength(81);
    const board = el.querySelector('.matrix')?.parentElement?.getAttribute('aria-label');
    expect(board).toContain('Row 1.');
    expect(board).toContain('Row 9.');
    expect(position()).toBe(0);
  });

  it('lets the reader retry a failed lazy import and starts the recovered demo paused', async () => {
    const entry = findLesson('binary-search')!;
    const loadTraces = vi
      .fn<Topic['loadTraces']>()
      .mockRejectedValueOnce(new Error('Chunk unavailable'))
      .mockImplementation(entry.topic.loadTraces);
    // Override just this input. Other tests share the catalog and its real dynamic imports.
    const fixture = TestBed.createComponent(AlgorithmDemo);
    fixture.componentRef.setInput('lesson', {
      ...entry,
      topic: { ...entry.topic, loadTraces },
    });
    const view = within(fixture.nativeElement);
    fixture.detectChanges();
    expect(view.getByRole('status').textContent).toContain('Loading demo');
    await fixture.whenStable();
    expect(view.getByRole('alert').textContent).toContain('couldn’t load');
    expect(view.queryByRole('slider')).toBeNull();

    view.getByRole('button', { name: 'Try again' }).click();
    await fixture.whenStable();
    expect(loadTraces).toHaveBeenCalledTimes(2);
    expect(view.queryByRole('alert')).toBeNull();
    expect(view.getByRole('slider', { name: 'Demo step' }).getAttribute('aria-valuetext')).toMatch(
      /^Step 1 of /,
    );
    expect(view.getByRole('button', { name: 'Play demo' })).toBeTruthy();
  });

  it('keeps the selected walkthrough when an earlier topic finishes loading late', async () => {
    const first = findLesson('binary-search')!;
    let release!: () => void;
    const waiting = new Promise<void>((resolve) => (release = resolve));
    const lateTopic = waiting.then(() => first.topic.loadTraces());
    const loadTraces = vi.fn(() => lateTopic);
    const fixture = TestBed.createComponent(AlgorithmDemo);
    fixture.componentRef.setInput('lesson', {
      ...first,
      topic: { ...first.topic, loadTraces },
    });
    fixture.detectChanges();
    expect(loadTraces).toHaveBeenCalledOnce();

    // Changing the resource params must let the new demo render independently.
    fixture.componentRef.setInput('lesson', findLesson('dijkstra'));
    await fixture.whenStable();
    const view = within(fixture.nativeElement);
    view.getByRole('button', { name: 'Next step' }).click();
    await fixture.whenStable();
    expect(view.getByText(/^Settle A\./)).toBeTruthy();

    release();
    await lateTopic;
    await fixture.whenStable();
    expect(view.getByRole('img', { name: /^Nodes .*Directed links/ })).toBeTruthy();
    expect(view.getByLabelText<HTMLInputElement>('Demo step').valueAsNumber).toBe(1);
    expect(view.getByText(/^Settle A\./)).toBeTruthy();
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
    change('Demo step', '2');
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
    change('Playback speed', '2');
    click('Play demo');
    tick(600);
    expect(position()).toBe(1);
    expect(caption()).not.toBe(start);
    click('Pause');
    tick(3000);
    expect(position()).toBe(1);
    click('Previous step');
    expect(caption()).toBe(start);
    click('Next step');
    expect(position()).toBe(1);
    click('Resume');
    change('Demo step', '2');
    tick(3000);
    expect(position()).toBe(2);
    click('Reset demo');
    expect(position()).toBe(0);
  });

  it('stops at the end, replays, and cancels playback when switching lessons or leaving', async () => {
    const { click, fixture, view, position } = await setup('middle-node');
    click('Play demo');
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(view.getByRole<HTMLButtonElement>('button', { name: 'Next step' }).disabled).toBe(true);
    click('Replay');
    expect(position()).toBe(0);
    fixture.componentRef.setInput('lesson', findLesson('breadth-first-search'));
    fixture.detectChanges();
    await fixture.whenStable();
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(position()).toBe(0);
    expect(view.getByRole('img', { name: /^Nodes / })).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
    click('Play demo');
    expect(vi.getTimerCount()).toBe(1);
    fixture.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('replaces the running interval when the reader changes playback speed', async () => {
    const { click, change, fixture, position } = await setup('bubble-sort');
    click('Play demo');
    vi.advanceTimersByTime(600);
    change('Playback speed', '0.5');
    // Cross the old deadline but stop just short of the new 2400 ms interval.
    vi.advanceTimersByTime(2399);
    fixture.detectChanges();
    expect(position()).toBe(0);
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(position()).toBe(1);
    click('Pause');
    expect(vi.getTimerCount()).toBe(0);
  });
});
