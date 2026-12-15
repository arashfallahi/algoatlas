import variant from '@jitl/quickjs-singlefile-browser-release-sync';
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core';
import { loadDetails } from '../catalog/catalog';
import { execute } from './execute';
import type { RunResult } from './program';

const engine = newQuickJSWASMModuleFromVariant(variant);

/** Exercise the displayed implementation in the playground with a different example. */
export async function runExample(id: string, sample: string): Promise<string> {
  const { code } = await loadDetails(id);
  const results: RunResult[] = [];
  execute(await engine, { code, sample, benchmark: '() => () => {}', sizes: [] }, (event) =>
    results.push(event),
  );
  const first = results[0];
  if (first.kind === 'error') throw new Error(first.text);
  if (first.kind !== 'output') throw new Error('Missing example output for ' + id);
  return first.text;
}
