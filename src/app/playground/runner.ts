import { Injectable, OnDestroy, signal } from '@angular/core';
import type { Measurement, Program, RunResult } from './program';

@Injectable()
export class Runner implements OnDestroy {
  private lastId?:string;
  private worker?:Worker;
  private timer?:ReturnType<typeof setTimeout>;
  readonly status=signal<'Ready'|'Waiting'|'Running'|'Finished'|'Stopped'|'Error'>('Ready');
  readonly output=signal('');
  readonly error=signal('');
  readonly benchmarkError=signal('');
  readonly measurements=signal<readonly Measurement[]>([]);

  schedule(id:string,program:Program,delay:number|null) {
    this.cancel();
    this.output.set('');
    this.error.set('');
    this.benchmarkError.set('');
    if(this.lastId!==id || delay===null)this.measurements.set([]);
    this.lastId=id;
    this.status.set(delay===null?'Ready':'Waiting');
    if(delay!==null) this.timer=setTimeout(()=>this.start(program),delay);
  }

  stop() {
    this.cancel();
    this.measurements.set([]);
    this.status.set('Stopped');
  }

  ngOnDestroy(){this.cancel();}

  private cancel(){
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker=undefined;
  }

  private fail(message:string){
    this.cancel();
    this.measurements.set([]);
    this.error.set(message);
    this.status.set('Error');
  }

  private start(program:Program){
    this.status.set('Running');
    try{
      const worker=new Worker(new URL('./runner.worker', import.meta.url),{type:'module'});
      this.worker=worker;
      worker.onmessage=({data}:MessageEvent<RunResult>)=>{
        if(this.worker!==worker) return;
        if(data.kind==='output'){
          this.output.set(data.text);
          return;
        }
        if(data.kind==='error'){
          if(data.section==='Benchmark')this.benchmarkError.set(data.text);
          else this.error.set(data.section+' · '+data.text);
          if(data.section==='Example')return;
          this.measurements.set([]);
        }else this.measurements.set(data.values);
        this.cancel();
        this.status.set(this.error()||this.benchmarkError()?'Error':'Finished');
      };
      worker.onerror=event=>{
        event.preventDefault();
        if(this.worker===worker)this.fail('The runner failed to start. Reload the page and try again.');
      };
      this.timer=setTimeout(()=>this.fail('The run timed out. Try smaller inputs or check the stopping condition.'),8000);
      worker.postMessage(program);
    }catch{
      this.fail('This browser could not start a local worker.');
    }
  }
}
