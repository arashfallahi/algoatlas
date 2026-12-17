import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadDetails } from '../catalog/catalog';
import { GrowthChart } from './growth-chart';

async function setup() {
  const lesson = await loadDetails('quickselect');
  const fixture = TestBed.createComponent(GrowthChart);
  const el: HTMLElement = fixture.nativeElement;
  fixture.componentRef.setInput('lesson', lesson);
  fixture.detectChanges();
  function measure(steps: number) {
    const samples = lesson.sizes.map((n) => ({ n, steps, ms: n / 1000 }));
    fixture.componentRef.setInput('measurements', samples);
    fixture.detectChanges();
  }
  return { el, fixture, measure };
}

describe('Growth chart', () => {
  afterEach(() => vi.restoreAllMocks());

  it('maps pointer coordinates to the nearest sample on a scaled chart', async () => {
    const { el, fixture } = await setup();
    const chart = el.querySelector('svg')!;
    // jsdom has no layout. Place the 420-unit viewBox at x=100 at half scale.
    vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 0, 210, 108));
    const selector = el.querySelector('input')!;
    chart.dispatchEvent(new PointerEvent('pointerdown', { clientX: 100 }));
    await fixture.whenStable();
    expect(selector.getAttribute('aria-valuetext')).toBe('Size 8, 8 model units');
    chart.dispatchEvent(new PointerEvent('pointermove', { clientX: 210 }));
    await fixture.whenStable();
    expect(selector.getAttribute('aria-valuetext')).toBe('Size 128, 128 model units');
  });

  it('falls back to the model when a measurement belongs to a different input size', async () => {
    const { el, fixture } = await setup();
    const sizes = [8, 16, 32, 64, 128, 512];
    fixture.componentRef.setInput(
      'measurements',
      sizes.map((n) => ({ n, steps: 10, ms: 1 })),
    );
    await fixture.whenStable();
    expect(el.querySelector('output')?.textContent).toContain('256 model units');
  });

  it('identifies a loose search bound and resets the selection on a lesson change', async () => {
    const { el, fixture } = await setup();
    const input = el.querySelector('input')!;
    input.value = '1';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.componentRef.setInput('lesson', await loadDetails('sudoku'));
    fixture.detectChanges();
    expect(el.querySelector('.legend')?.textContent).toContain('Upper bound model');
    expect(input.value).toBe('5');
    expect(el.querySelector('strong')?.textContent).toBe('6');
  });

  it('labels the linear Quickselect scenario separately from its quadratic worst case', async () => {
    const { el, fixture } = await setup();
    expect(el.querySelector('.legend')?.textContent).toContain('Scenario model');
    expect(el.textContent).not.toContain('O(n²)');
    const samples = [...el.querySelectorAll('circle[r="4"]')];
    expect(samples).toHaveLength(6);
    const x = samples.map((point) => Number(point.getAttribute('cx')));
    // Doubling the gap in input size also doubles the horizontal gap.
    expect(x[2] - x[1]).toBeCloseTo(2 * (x[1] - x[0]));
    const input = el.querySelector('input')!;
    input.value = '0';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('output')?.textContent).toContain('8 model units');
    input.value = '1';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('output')?.textContent).toContain('16 model units');
  });

  it('scales the reference only to positive peaks and converts milliseconds to microseconds', async () => {
    const { el, fixture, measure } = await setup();
    measure(0);
    expect(el.querySelectorAll('polyline')).toHaveLength(1);
    expect(el.textContent).toContain('All measurements are zero');
    measure(12);
    expect(el.querySelectorAll('polyline')).toHaveLength(2);
    expect(el.querySelector('output')?.textContent).toContain('12 steps');
    fixture.componentRef.setInput('metric', 'ms');
    fixture.detectChanges();
    expect(el.querySelector('output')?.textContent).toContain('256 µs');
    expect(el.querySelector('input')?.getAttribute('aria-valuetext')).toBe('Size 256, 256 µs');
  });
});
