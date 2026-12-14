import { Component, computed, input, linkedSignal } from '@angular/core';
import type { LessonDetails } from '../catalog/lesson';
import type { Measurement } from './program';

const compact = new Intl.NumberFormat('en', {notation: 'compact', maximumSignificantDigits: 3});
function label(value:number){
  if(value!==0 && (value<0.01 || value>=1e9))return value.toExponential(1);
  return compact.format(value);
}

@Component({
  selector:'app-growth-chart',
  templateUrl:'./growth-chart.html',
  styleUrl:'./growth-chart.scss',
})
export class GrowthChart {
  readonly lesson=input.required<LessonDetails>();
  readonly bound=input.required<string>();
  readonly measurements=input<readonly Measurement[]>([]);
  readonly metric=input<'steps'|'ms'>('steps');

  protected readonly index = linkedSignal({source:this.lesson,computation:lesson=>lesson.sizes.length-1});
  protected readonly chart=computed(()=>{
    const {sizes,model}=this.lesson();
    const samples=this.measurements();
    const measured=samples.length===sizes.length;
    const theory=sizes.map(model);
    const observed=measured?samples.map(row=>this.metric()==='ms'?row.ms*1000:row.steps):theory;
    const maxModel=Math.max(...theory);
    const peak=Math.max(...observed)||1;
    const start=sizes[0],end=sizes[sizes.length-1];
    // Log spacing keeps the smallest powers of two selectable on narrow displays.
    const logarithmic=end/start>18;
    const position=(n:number)=>logarithmic?Math.log(n/start)/Math.log(end/start):(n-start)/(end-start);
    const points=sizes.map((n,i)=>({
      x:54+338*position(n),
      y:177-158*observed[i]/peak,
      ref:177-158*theory[i]/maxModel,
      n, label:label(n), value:label(observed[i]), exact:observed[i],
    }));
    const ticks=Array.from({length:5},(_,i)=>({y:177-158*i/4,label:label(peak*i/4)}));
    return {
      measured, points,ticks,logarithmic,
      growth: measured && observed[0] > 0 ? label(observed[observed.length-1]/observed[0]) : null,
      sizeRatio:label(end/start),
      units:!measured?'model units':this.metric()==='steps'?'steps':'µs',
      path:points.map(p=>p.x+','+p.y).join(' '),
      reference:points.map(p=>p.x+','+p.ref).join(' '),
    };
  });

  protected inspect(event: PointerEvent) {
    const rect=(event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const offset=420*(event.clientX-rect.left)/rect.width;
    const points=this.chart().points;
    this.index.set(points.reduce((best,p,i)=>Math.abs(offset-p.x)<Math.abs(offset-points[best].x)?i:best,0));
  }
}
