import { afterNextRender, Component, DestroyRef, effect, ElementRef, inject, input, model, output } from '@angular/core';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { bracketMatching, indentOnInput } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';

const theme = EditorView.theme({
  '&': {backgroundColor:'var(--editor)',fontSize:'13px', height:'100%'},
  '&.cm-focused':{outline:'none'},
  '.cm-scroller':{fontFamily:'var(--type-code)',lineHeight:'1.75',overflow:'auto'},
  '.cm-content': {padding:'16px 0', caretColor:'#fff'},
  '.cm-line':{paddingRight:'16px'},
  '.cm-gutters':{backgroundColor:'var(--editor)',color:'#9695b4',border:'none',padding:'0 8px'},
  '.cm-activeLine': {backgroundColor:'#ffffff09'},
});

@Component({
  selector:'app-code-editor',
  template:'',
  styles:`
    :host {display:block; height:clamp(320px,44vh,520px); min-height:180px; resize:vertical; overflow:hidden; background:var(--editor);}
    :host:focus-within {outline:2px solid #aa9aff; outline-offset:-2px;}
  `,
})
export class CodeEditor {
  readonly label=input.required<string>();
  readonly text=model.required<string>();
  readonly run=output<void>();
  private view?:EditorView;
  private readonly host=inject(ElementRef<HTMLElement>);

  constructor(){
    afterNextRender(()=>{
      this.view = new EditorView({parent:this.host.nativeElement, state:this.createState(this.text())});
    });
    effect(()=>{
      const next = this.text();
      if(this.view && this.view.state.doc.toString()!==next) this.view.setState(this.createState(next));
    });
    inject(DestroyRef).onDestroy(()=>this.view?.destroy());
  }

  private createState(doc:string){
    return EditorState.create({doc,extensions:[
      theme, oneDark, EditorView.lineWrapping, lineNumbers(), javascript({typescript:true}), history(), bracketMatching(),
      indentOnInput(), highlightActiveLine(), EditorState.tabSize.of(2),
      EditorView.contentAttributes.of({'aria-label':this.label(),spellcheck:'false'}),
      keymap.of([{key:'Mod-Enter',run:()=>{this.run.emit();return true;}},...defaultKeymap,...historyKeymap]),
      EditorView.updateListener.of(change=>{
        if(change.docChanged)this.text.set(change.state.doc.toString());
      }),
    ]});
  }
}
