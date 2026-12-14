import { Scope, type QuickJSWASMModule } from 'quickjs-emscripten-core';
import {transform} from 'sucrase';
import {instrument} from './instrument';
import type {Program, Measurement, RunResult} from './program';

function compile(ts:string) {
  if(ts.length>50_000) throw Error('Keep each editor under 50,000 characters.');
  return transform(ts,{transforms:['typescript'], disableESTransforms:true}).code;
}

function errorMessage(error:unknown) {
  const message = error && typeof error === 'object' && 'message' in error
    ? String(error.message)
    : String(error);
  if(/interrupted/i.test(message)) return 'Time limit reached. Check the loop or recursion and try again.';
  return message.slice(0,600);
}

// Everything inside these programs runs in the guest VM, including formatting.
// Only strings and numeric measurements cross back into the worker.
const consoleSource = `
let __atlasLog = "";
function __atlasFormat(value) {
  if(typeof value === 'string') return value;
  const seen = new WeakSet();
  return JSON.stringify(value, (key,v)=>{
    if (typeof v === 'bigint') return v.toString()+'n';
    if (typeof v === 'number' && !Number.isFinite(v)) return String(v);
    if(v && typeof v === 'object'){
      if(seen.has(v)) return '[Repeated reference]';
      seen.add(v);
      if(v instanceof Set) return [...v];
      if(v instanceof Map) return [...v.entries()];
    }
    return v;
  }) ?? String(value);
}
function __atlasPrint(...args) {
  if(__atlasLog.length<4000) __atlasLog += args.map(__atlasFormat).join(" ").slice(0,4000)+"\\n";
}
const console = {log:__atlasPrint,info:__atlasPrint,warn:__atlasPrint,error:__atlasPrint};
`;

function runExample(engine:QuickJSWASMModule, code:string, sample:string){
  const example=compile('const __atlasResult = (\n'+sample+'\n);');
  const deadline=performance.now()+800;
  const result=engine.evalCode(`(()=>{
    "use strict";
    ${consoleSource}
    ${code}
    ${example}
    if (__atlasResult instanceof Promise) throw Error('Use a synchronous example.');
    return (__atlasLog + __atlasFormat(__atlasResult)).slice(0, 8001);
  })()`,{
    memoryLimitBytes: 16*1024*1024,
    maxStackSizeBytes: 512*1024,
    shouldInterrupt:()=>performance.now()>deadline,
  });
  if(typeof result !== 'string') throw Error('Expected printable output.');
  return result.length>8000 ? result.slice(0,8000)+'…' : result;
}

/** One context per pass. The factory prepares a fresh batch outside the timer. */
function measure(engine:QuickJSWASMModule,implementation:string,fixture:string,sizes:readonly number[],count:boolean) {
  return Scope.withScope(scope=>{
  const vm=scope.manage(engine.newContext());
  const deadline=performance.now()+1800;
  vm.runtime.setMemoryLimit(24*1024*1024);
  vm.runtime.setMaxStackSize(512*1024);
  vm.runtime.setInterruptHandler(()=>performance.now()>deadline);
    const code=count ? instrument(implementation) : implementation;
    const factory=scope.manage(vm.unwrapResult(vm.evalCode(`(()=>{
      "use strict";
      const console = {log(){},warn(){},info(){},error(){}};
      let __atlasSteps=0;
      ${code}
      ${fixture}
      return (size,repeats)=>{
        const runs=Array.from({length:repeats},()=>__atlasPrepare(size));
        if(typeof runs[0] !== 'function') throw Error("The benchmark must return a function to run.");
        return ()=>{
          __atlasSteps=0;
          for(const run of runs) {
            if(run() instanceof Promise) throw Error("Use synchronous functions for the benchmark.");
          }
          return __atlasSteps;
        }
      };
    })()`)));
      function batch(n:number,repeats:number) {
        return Scope.withScope(handles=>{
          const size=handles.manage(vm.newNumber(n));
          const amount=handles.manage(vm.newNumber(repeats));
          const invoke=handles.manage(vm.unwrapResult(vm.callFunction(factory,vm.undefined,size,amount)));
          const start=performance.now();
          const response=vm.callFunction(invoke,vm.undefined);
          const elapsed=performance.now()-start;
          const result=handles.manage(vm.unwrapResult(response));
          return count ? vm.getNumber(result) : elapsed/repeats;
        });
      }
      return sizes.map(n=>{
        const first=batch(n,1);
        if(count) {
          if(!Number.isSafeInteger(first)||first<0) throw Error('Invalid step count.');
          return first;
        }
        // Amortize timer granularity for very short runs, then take the median.
        const repeats=Math.max(1,Math.min(32,Math.ceil(1/first)));
        const trials=[batch(n,repeats),batch(n,repeats),batch(n,repeats)];
        return trials.sort((a,b)=>a-b)[1];
      });
  });
}

export function execute(engine:QuickJSWASMModule,program:Program,send:(result:RunResult)=>void) {
  let implementation:string;
  try {
    implementation=compile(program.code);
  } catch(error) {
    send({kind:'error',section:'Implementation',text:errorMessage(error)});
    return;
  }
  try{
    send({kind:'output',text:runExample(engine,implementation,program.sample)});
  }catch(error){
    send({kind:'error',section:'Example',text:errorMessage(error)});
  }
  try{
    const fixture=compile('const __atlasPrepare = (\n'+program.benchmark+'\n);');
    const steps=measure(engine,implementation,fixture,program.sizes,true);
    const times=measure(engine,implementation,fixture,program.sizes,false);
    const values:Measurement[]=program.sizes.map((n,i)=>({n,steps:steps[i],ms:times[i]}));
    send({kind:'measurements',values});
  }catch(error) {
    send({kind:'error',section:'Benchmark',text:errorMessage(error)});
  }
}
