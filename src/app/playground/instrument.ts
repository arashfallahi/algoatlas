import { parse, type Node } from 'acorn';
import { full } from 'acorn-walk';

/**
 * Count entries to user functions and loop bodies only. Built-in work such as
 * array copies is opaque, so these steps complement a separate unmodified run.
 */
export function instrument(source:string):string {
  const tree = parse(source,{ecmaVersion:'latest'});
  const edits: {at:number; text:string}[]=[];
  function count(body:Node, expression=false){
    if(body.type==='BlockStatement'){
      edits.push({at:body.start+1,text:'__atlasSteps++;'});
    } else {
      edits.push({at:body.start,text:expression ? '(__atlasSteps++,' : '{__atlasSteps++;'});
      edits.push({at:body.end,text:expression ? ')' : '}'});
    }
  }

  full(tree,node=>{
    switch(node.type) {
      case 'FunctionExpression':
      case 'FunctionDeclaration':
      case 'ArrowFunctionExpression':
        count(node.body,true);
        break;
      case 'ForStatement':
      case 'ForOfStatement':
      case 'ForInStatement':
      case 'WhileStatement':
      case 'DoWhileStatement':
        count(node.body);
        break;
    }
  });
  let result='';
  let start=0;
  for(const edit of edits.sort((a,b)=>a.at-b.at)){
    result+=source.slice(start,edit.at)+edit.text;
    start=edit.at;
  }
  return result+source.slice(start);
}
