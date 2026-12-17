import { Component, input, model, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { loadDetails } from '../catalog/catalog';
import { CodeEditor } from './code-editor';
import { Playground } from './playground';
import { Runner } from './runner';

// Keep Angular's model input/output contract while leaving CodeMirror layout to the browser.
@Component({
  selector: 'app-code-editor',
  template: `
    <textarea
      #editor
      [attr.aria-label]="label()"
      [value]="text()"
      (input)="text.set(editor.value)"
    ></textarea>
  `,
})
class EditorStub {
  readonly label = input.required<string>();
  readonly text = model.required<string>();
  readonly run = output<void>();
}

async function setup() {
  const runner = new Runner();
  const schedule = vi.spyOn(runner, 'schedule').mockImplementation(() => {});
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  }).overrideComponent(Playground, {
    // Runner is scoped to the component. A root provider would be shadowed.
    remove: { imports: [CodeEditor], providers: [Runner] },
    add: { imports: [EditorStub], providers: [{ provide: Runner, useValue: runner }] },
  });
  const harness = await RouterTestingHarness.create('/playground');
  const page = within(harness.fixture.nativeElement);
  const user = userEvent.setup();
  const button = (name: string) => page.getByRole<HTMLButtonElement>('button', { name });
  const editor = () => page.getByRole<HTMLTextAreaElement>('textbox');

  async function click(control: HTMLElement) {
    await user.click(control);
    await harness.fixture.whenStable();
  }

  async function edit(value: string) {
    await user.clear(editor());
    await user.paste(value);
    await harness.fixture.whenStable();
  }

  return { harness, page, user, runner, schedule, button, editor, click, edit };
}

describe('Playground', () => {
  afterEach(() => vi.restoreAllMocks());

  it('runs the resolved lesson immediately, debounces edits and respects manual mode', async () => {
    const { click, button, page, schedule, edit } = await setup();
    const { code, sample, benchmark, sizes } = await loadDetails('bubble-sort');
    const original = { code, sample, benchmark, sizes };
    expect(TestBed.inject(Router).url).toBe('/playground/bubble-sort');
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', original, 0);

    await click(button('Example'));
    await edit('bubbleSort([2, 1])');
    const changed = { ...original, sample: 'bubbleSort([2, 1])' };
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', changed, 550);

    const live = page.getByRole('switch', { name: 'Live updates' });
    await click(live);
    expect(live.getAttribute('aria-checked')).toBe('false');
    await edit('bubbleSort([])');
    const manual = { ...original, sample: 'bubbleSort([])' };
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', manual, null);
    await click(button('Run code'));
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', manual, 0);
    await click(live);
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', manual, 550);
  });

  it('isolates drafts across lessons and returns to Code when the route changes', async () => {
    const { user, page, button, editor, click, edit, harness } = await setup();
    await click(button('Example'));
    await edit('bubbleSort([3, 1])');
    await user.selectOptions(
      page.getByRole('combobox', { name: 'Select algorithm' }),
      'binary-search',
    );
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/playground/binary-search');
    expect(editor().value).toBe((await loadDetails('binary-search')).code);
    expect(button('Reset all').disabled).toBe(true);

    await edit('const draft = 1');
    await harness.navigateByUrl('/playground/bubble-sort');
    await click(button('Example'));
    expect(editor().value).toBe('bubbleSort([3, 1])');
    await click(button('Reset all'));
    await harness.navigateByUrl('/playground/binary-search');
    expect(editor().value).toBe('const draft = 1');
  });

  it('restores all three editors from a draft after leaving and clears the saved draft on reset', async () => {
    const { click, page, button, edit, schedule, harness } = await setup();
    const { code, sample, benchmark, sizes } = await loadDetails('bubble-sort');
    const draft = { code: 'const x = 1', sample: 'x', benchmark: '() => () => x', sizes };
    await edit(draft.code);
    await click(button('Example'));
    await edit(draft.sample);
    await click(button('Benchmark'));
    await edit(draft.benchmark);
    expect(page.getByText(/Using your custom benchmark/)).toBeTruthy();

    await harness.navigateByUrl('/privacy');
    schedule.mockClear();
    await harness.navigateByUrl('/playground');
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', draft, 550);
    await click(button('Reset all'));
    expect(button('Reset all').disabled).toBe(true);
    expect(page.queryByText(/Using your custom benchmark/)).toBeNull();
    await harness.navigateByUrl('/privacy');
    schedule.mockClear();
    await harness.navigateByUrl('/playground');
    expect(schedule).toHaveBeenLastCalledWith('bubble-sort', { code, sample, benchmark, sizes }, 0);
  });

  it('keeps a successful example visible alongside a benchmark error', async () => {
    const { runner, page, harness } = await setup();
    runner.output.set('[1,2]');
    runner.benchmarkError.set('Expected a function');
    runner.status.set('Error');
    await harness.fixture.whenStable();
    expect(page.getByLabelText('Example output').textContent).toBe('[1,2]');
    expect(page.getByRole('alert').textContent).toContain('Benchmark · Expected a function');
  });

  it('lets the reader inspect the previous chart during a run and clears it on Stop', async () => {
    const { click, button, runner, page, schedule, harness } = await setup();
    const { sizes } = await loadDetails('bubble-sort');
    runner.measurements.set(sizes.map((n) => ({ n, steps: 10, ms: 0.025 })));
    runner.status.set('Running');
    await harness.fixture.whenStable();
    const slider = page.getByRole('slider', { name: /Input size/ });
    expect(page.getByText(/Last run · updating/)).toBeTruthy();
    expect(slider.getAttribute('aria-valuetext')).toContain('10 steps');

    schedule.mockClear();
    await click(button('Runtime'));
    expect(slider.getAttribute('aria-valuetext')).toContain('25 µs');
    expect(schedule).not.toHaveBeenCalled();

    await click(button('Stop'));
    expect(page.getByText('Stopped')).toBeTruthy();
    expect(page.queryByText(/Last run · updating/)).toBeNull();
    expect(slider.getAttribute('aria-valuetext')).toContain('model units');
    expect(button('Run code').disabled).toBe(false);
  });

  it('copies the active editor, reports failure and clears the message when edited', async () => {
    const { click, button, edit } = await setup();
    const write = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockRejectedValueOnce(new Error('Denied'));
    await click(button('Example'));
    await click(button('Copy code'));
    expect(write).toHaveBeenCalledWith((await loadDetails('bubble-sort')).sample);
    await click(button('Copy unavailable'));
    expect(button('Copied')).toBeTruthy();
    await edit('42');
    expect(button('Copy code')).toBeTruthy();
  });

  it.each(['switching tabs', 'editing text'])(
    'ignores a clipboard result that arrives after %s',
    async (change) => {
      const { click, button, edit, harness } = await setup();
      let finish!: () => void;
      const pending = new Promise<void>((resolve) => (finish = resolve));
      const write = vi.spyOn(navigator.clipboard, 'writeText').mockReturnValueOnce(pending);
      await click(button('Copy code'));
      expect(write).toHaveBeenCalledOnce();
      if (change === 'switching tabs') await click(button('Benchmark'));
      else await edit('const x = 1');
      finish();
      await pending;
      await harness.fixture.whenStable();
      expect(button('Copy code')).toBeTruthy();
    },
  );
});
