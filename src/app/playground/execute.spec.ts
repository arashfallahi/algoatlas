import { beforeAll,describe,expect,it } from 'vitest';
import variant from '@jitl/quickjs-singlefile-browser-release-sync';
import { newQuickJSWASMModuleFromVariant, type QuickJSWASMModule } from 'quickjs-emscripten-core';
import { entries, loadDetails } from '../catalog/catalog';
import type { Program, RunResult } from './program';
import { execute } from './execute';

let engine:QuickJSWASMModule;
beforeAll(async()=>{ engine=await newQuickJSWASMModuleFromVariant(variant); });
function run(program:Program) {
  const events:RunResult[]=[];
  execute(engine,program,event=>events.push(event));
  return events;
}

describe('Playground runtime',()=>{
  it.each(entries)('runs the $id example and all six sizes',async ({id})=>{
    const details=await loadDetails(id);
    const [sample,benchmark]=run(details);
    expect(sample).toMatchObject({kind:'output'});
    expect(benchmark).toMatchObject({kind:'measurements'});
    if (benchmark.kind!=='measurements')return;
    expect(benchmark.values.map(point=>point.n)).toEqual(details.sizes);
    for(const point of benchmark.values){
      expect(point.steps).toBeGreaterThan(0);
      expect(point.ms).toBeGreaterThanOrEqual(0);
    }
  });

  it('updates results and the step curve for edited TypeScript, excluding input generation',()=>{
    const source={
      code:'function total(a:number[]){ let sum=0; for(const x of a) sum+=x; return sum; }',
      sample:'total([3,5])',
      benchmark:'(n:number)=>{const a=Array.from({length:n},()=>1);return ()=>total(a)}',
      sizes:[4,8],
    };
    expect(run(source)).toMatchObject([{kind:'output',text:'8'},{kind:'measurements',values:[{steps:5},{steps:9}]}]);
    expect(run({...source,code:'const total=(a:number[])=>a.length'})).toMatchObject([
      {kind:'output',text:'2'},{kind:'measurements',values:[{steps:1},{steps:1}]}
    ]);
  });
  it('isolates the guest and captures log lines',()=>{
    const [out]=run({code:'console.log(typeof document,typeof fetch,typeof localStorage,typeof process)',sample:'42',benchmark:'n=>()=>n',sizes:[4]});
    expect(out).toEqual({kind:'output',text:'undefined undefined undefined undefined\n42'});
  });
  it('reports sample and benchmark errors separately',()=>{
    const events=run({code:'',sample:'missing()',benchmark:'n=>n',sizes:[1]});
    expect(events).toMatchObject([
      {kind:'error',section:'Example',text:expect.stringContaining('missing')},
      {kind:'error',section:'Benchmark',text:expect.stringContaining('return a function')},
    ]);
  });
  it('interrupts runaway examples and still profiles a valid benchmark',()=>{
    const events=run({code:'',sample:'(()=>{while(true){}})()',benchmark:'n=>()=>n',sizes:[4]});
    expect(events).toMatchObject([{kind:'error',section:'Example',text:expect.stringContaining('Time limit')},{kind:'measurements'}]);
  });
});
