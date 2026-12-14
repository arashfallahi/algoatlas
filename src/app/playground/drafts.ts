import { Injectable } from '@angular/core';
import type { Source } from './program';

/** Changes survive route navigation within this session, never a page reload. */
@Injectable({providedIn:'root'})
export class Drafts {
  private readonly drafts=new Map<string,Source>();
  read(id:string,original:Source):Source {
    const {code,sample,benchmark}=original;
    return this.drafts.get(id) ?? {code,sample,benchmark};
  }
  save(id:string,source:Source){ this.drafts.set(id,source); }
  clear(id:string){this.drafts.delete(id);}
}
