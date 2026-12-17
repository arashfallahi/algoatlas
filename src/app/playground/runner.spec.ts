import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Program, RunResult } from './program';
import { Runner } from './runner';

const program: Program = {
  code: 'const twice = (n: number) => n * 2',
  sample: 'twice(3)',
  benchmark: '(n: number) => () => twice(n)',
  sizes: [2],
};
const values = [{ n: 2, steps: 1, ms: 0.01 }];

// Keep callbacks callable after termination to simulate messages already in the event queue.
const WorkerStub = vi.fn(
  class {
    readonly postMessage = vi.fn<(program: Program) => void>();
    readonly terminate = vi.fn();
    onmessage!: (event: MessageEvent<RunResult>) => void;
    onerror!: (event: ErrorEvent) => void;

    send(data: RunResult) {
      this.onmessage(new MessageEvent('message', { data }));
    }
  },
);

describe('Runner', () => {
  let runner: Runner;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.stubGlobal('Worker', WorkerStub.mockClear());
    runner = new Runner();
  });

  afterEach(() => {
    runner.ngOnDestroy();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function start() {
    runner.schedule('twice', program, 0);
    vi.advanceTimersByTime(0);
    return WorkerStub.mock.instances.at(-1)!;
  }

  it('debounces edits and posts only the latest source after the full delay', () => {
    const changed = { ...program, sample: 'twice(4)' };
    runner.schedule('twice', program, 550);
    vi.advanceTimersByTime(500);
    runner.schedule('twice', changed, 550);

    vi.advanceTimersByTime(549);
    expect(runner.status()).toBe('Waiting');
    expect(WorkerStub).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(runner.status()).toBe('Running');
    expect(WorkerStub).toHaveBeenCalledOnce();
    expect(WorkerStub.mock.instances[0].postMessage).toHaveBeenCalledExactlyOnceWith(changed);
  });

  it('streams the example before the chart and releases the worker and deadline on completion', () => {
    const worker = start();
    worker.send({ kind: 'output', text: '6' });
    expect(runner.output()).toBe('6');
    expect(runner.status()).toBe('Running');
    expect(worker.terminate).not.toHaveBeenCalled();

    worker.send({ kind: 'measurements', values });
    expect(runner.status()).toBe('Finished');
    expect(runner.measurements()).toEqual(values);
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the previous chart only while updating the same lesson', () => {
    start().send({ kind: 'measurements', values });
    runner.schedule('twice', program, 550);
    expect(runner.measurements()).toEqual(values);
    runner.schedule('another-lesson', program, 550);
    expect(runner.measurements()).toEqual([]);
  });

  it('cancels a pending update and clears its previous chart when Live is switched off', () => {
    start().send({ kind: 'measurements', values });
    runner.schedule('twice', program, 550);
    runner.schedule('twice', program, null);
    vi.advanceTimersByTime(550);
    expect(WorkerStub).toHaveBeenCalledOnce();
    expect(runner.status()).toBe('Ready');
    expect(runner.measurements()).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('ignores late messages and errors from a superseded run, including after stop', () => {
    const old = start();
    const current = start();
    expect(old.terminate).toHaveBeenCalledOnce();
    old.send({ kind: 'output', text: 'stale' });
    old.onerror(new ErrorEvent('error'));
    expect(runner.output()).toBe('');
    expect(runner.status()).toBe('Running');

    runner.stop();
    current.send({ kind: 'measurements', values });
    expect(current.terminate).toHaveBeenCalledOnce();
    expect(runner.status()).toBe('Stopped');
    expect(runner.measurements()).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('allows a valid benchmark to finish after an example error', () => {
    const worker = start();
    worker.send({ kind: 'error', section: 'Example', text: 'Unknown variable' });
    expect(runner.status()).toBe('Running');
    worker.send({ kind: 'measurements', values });
    expect(runner.error()).toBe('Example · Unknown variable');
    expect(runner.measurements()).toEqual(values);
    expect(runner.status()).toBe('Error');
  });

  it('keeps valid output when the benchmark fails and clears both on retry', () => {
    start().send({ kind: 'measurements', values });
    const worker = start();
    worker.send({ kind: 'output', text: '6' });
    worker.send({ kind: 'error', section: 'Benchmark', text: 'Invalid factory' });
    expect(runner.status()).toBe('Error');
    expect(runner.benchmarkError()).toBe('Invalid factory');
    expect(runner.error()).toBe('');
    expect(runner.output()).toBe('6');
    expect(runner.measurements()).toEqual([]);

    start();
    expect(runner.benchmarkError()).toBe('');
    expect(runner.output()).toBe('');
  });

  it('ends a run immediately on an implementation error', () => {
    const worker = start();
    worker.send({ kind: 'error', section: 'Implementation', text: 'Invalid syntax' });
    expect(runner.status()).toBe('Error');
    expect(runner.error()).toBe('Implementation · Invalid syntax');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('recovers from a missing worker API and handles asynchronous startup errors', () => {
    vi.stubGlobal('Worker', undefined);
    runner.schedule('twice', program, 0);
    vi.advanceTimersByTime(0);
    expect(runner.status()).toBe('Error');
    expect(runner.error()).toContain('could not start a local worker');

    vi.stubGlobal('Worker', WorkerStub);
    const worker = start();
    expect(runner.error()).toBe('');
    const event = new ErrorEvent('error', { cancelable: true });
    worker.onerror(event);
    expect(event.defaultPrevented).toBe(true);
    expect(runner.error()).toContain('failed to start');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('times out a stalled benchmark even if the example already returned', () => {
    const worker = start();
    worker.send({ kind: 'output', text: '6' });
    vi.advanceTimersByTime(7999);
    expect(runner.status()).toBe('Running');
    vi.advanceTimersByTime(1);
    expect(runner.status()).toBe('Error');
    expect(runner.error()).toContain('timed out');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('cancels a pending edit on destruction before it can create a worker', () => {
    runner.schedule('twice', program, 550);
    runner.ngOnDestroy();
    vi.advanceTimersByTime(550);
    expect(WorkerStub).not.toHaveBeenCalled();
  });

  it('terminates an active worker and removes its deadline when the playground is destroyed', () => {
    const worker = start();
    runner.ngOnDestroy();
    worker.send({ kind: 'output', text: 'late result' });
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
    expect(runner.output()).toBe('');
  });
});
