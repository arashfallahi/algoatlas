import { Component,computed,effect,inject,input,linkedSignal,signal,untracked } from '@angular/core';
import { Router,RouterLink } from '@angular/router';
import { LucideBookOpen, LucideChartLine, LucideCheck, LucideChevronDown, LucideCodeXml, LucideCopy, LucideFlaskConical, LucidePlay, LucideRotateCcw, LucideSquare, LucideSquareTerminal } from '@lucide/angular';
import { findLesson,topics } from '../catalog/catalog';
import type { LessonDetails } from '../catalog/lesson';
import { CodeEditor } from './code-editor';
import { Drafts } from './drafts';
import { GrowthChart } from './growth-chart';
import type { Source } from './program';
import { Runner } from './runner';

@Component({
  selector:'app-playground',
  imports:[RouterLink, CodeEditor,GrowthChart, LucideBookOpen,LucideChartLine,LucideCheck,
    LucideChevronDown,LucideCodeXml,LucideCopy,LucideFlaskConical,LucidePlay,LucideRotateCcw,LucideSquare,LucideSquareTerminal],
  providers:[Runner],
  templateUrl:'./playground.html',
  styleUrl:'./playground.scss',
})
export class Playground {
  readonly id=input.required<string>();
  readonly details=input.required<LessonDetails>();
  private readonly router=inject(Router);
  private readonly drafts=inject(Drafts);
  protected readonly runner=inject(Runner);
  protected readonly topics=topics;
  protected readonly lesson=computed(()=>findLesson(this.id())!);
  protected readonly live=signal(true);
  protected readonly metric=signal<'steps'|'ms'>('steps');
  protected readonly tabs=[
    {key:'code',label:'Code'},
    {key:'sample',label:'Example'},
    {key:'benchmark',label:'Benchmark'},
  ] as const;
  protected readonly tab=linkedSignal<string,keyof Source>({source:this.id,computation:()=> 'code'});
  protected readonly source=linkedSignal(()=>this.drafts.read(this.id(),this.details()));
  protected readonly dirty=computed(()=>this.tabs.some(({key})=>this.source()[key]!==this.details()[key]));
  protected readonly busy=computed(()=>['Running','Waiting'].includes(this.runner.status()));
  protected readonly copyLabel=linkedSignal({source:()=>[this.tab(),this.source()],computation:()=> 'Copy code'});

  constructor(){
    effect(()=>{
      const source=this.source();
      const sizes=this.details().sizes;
      const id=this.id();
      const delay=this.live() ? (this.dirty()?550:0) : null;
      untracked(()=>this.runner.schedule(id,{...source,sizes},delay));
    });
  }

  protected open(id:string){void this.router.navigate(['/playground',id]);}

  protected edit(key:keyof Source,text:string){
    const changed={...this.source(),[key]:text};
    this.drafts.save(this.id(),changed);
    this.source.set(changed);
  }

  protected reset(){
    this.drafts.clear(this.id());
    this.source.set(this.drafts.read(this.id(),this.details()));
  }

  protected run(){
    this.runner.schedule(this.id(),{...this.source(),sizes:this.details().sizes},0);
  }

  protected async copy(){
    const source = this.source();
    const tab = this.tab();
    let label: string;
    try {
      await navigator.clipboard.writeText(source[tab]);
      label = 'Copied';
    } catch {
      label = 'Copy unavailable';
    }
    // The active editor or its text can change during a clipboard permission prompt.
    if (this.source() === source && this.tab() === tab) this.copyLabel.set(label);
  }
}
