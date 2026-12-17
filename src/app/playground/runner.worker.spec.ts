import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Program, RunResult } from './program';

// Only the module factory needs to support a simulated initialization failure.
vi.mock(import('quickjs-emscripten-core'), async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    newQuickJSWASMModuleFromVariant: vi.fn(actual.newQuickJSWASMModuleFromVariant),
  };
});

class WorkerScope {
  onmessage!: (event: MessageEvent<Program>) => Promise<void>;
  readonly postMessage = vi.fn<(result: RunResult) => void>();
}

describe('Runner worker', () => {
  const worker = new WorkerScope();
  const data: Program = {
    code: 'const twice = (n: number) => 2 * n',
    sample: 'twice(3)',
    benchmark: '(n: number) => () => twice(n)',
    sizes: [2],
  };

  beforeAll(async () => {
    // The entry point registers its listener on import. Leave window.onmessage untouched.
    vi.stubGlobal('self', worker);
    await import('./runner.worker');
  });
  afterAll(() => vi.unstubAllGlobals());
  beforeEach(() => {
    worker.postMessage.mockClear();
  });

  it('sends the sample output before measurements through the worker message channel', async () => {
    await worker.onmessage(new MessageEvent('message', { data }));
    expect(worker.postMessage.mock.calls.map(([result]) => result)).toMatchObject([
      { kind: 'output', text: '6' },
      { kind: 'measurements', values: [{ n: 2, steps: 1 }] },
    ]);
  });

  it('sends a single terminal error if WebAssembly cannot start', async () => {
    vi.mocked(newQuickJSWASMModuleFromVariant).mockRejectedValueOnce(new Error('Unavailable'));
    await worker.onmessage(new MessageEvent('message', { data }));
    expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith({
      kind: 'error',
      section: 'Implementation',
      text: expect.stringContaining('WebAssembly'),
    });
  });
});
