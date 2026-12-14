import variant from '@jitl/quickjs-singlefile-browser-release-sync';
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core';
import { execute } from './execute';
import type { Program, RunResult } from './program';

self.onmessage = async ({ data }: MessageEvent<Program>) => {
  const send = (result: RunResult) => self.postMessage(result);
  try {
    const engine = await newQuickJSWASMModuleFromVariant(variant);
    execute(engine,data,send);
  } catch {
    send({kind:'error',section:'Implementation',text:'Could not start the local runtime. Check WebAssembly support and try again.'});
  }
};
