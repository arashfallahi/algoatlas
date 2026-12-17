import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { undo } from '@codemirror/commands';
import { EditorView } from '@codemirror/view';
import { within } from '@testing-library/dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeEditor } from './code-editor';

@Component({
  imports: [CodeEditor],
  template: `<app-code-editor label="Example editor" [(text)]="source" (run)="run()" />`,
})
class EditorHost {
  readonly source = signal('total([1])');
  readonly run = vi.fn();
}

function setup() {
  const fixture = TestBed.createComponent(EditorHost);
  // Finish Angular's initial render, including the editor's afterNextRender hook.
  TestBed.tick();
  const textbox = within(fixture.nativeElement).getByRole('textbox', { name: 'Example editor' });
  const view = EditorView.findFromDOM(textbox)!;
  return { fixture, host: fixture.componentInstance, textbox, view };
}

describe('CodeEditor', () => {
  afterEach(() => vi.restoreAllMocks());

  it('keeps edits undoable across model updates but clears undo history on a reset', () => {
    const { host, view } = setup();
    expect(view.state.doc.toString()).toBe('total([1])');

    // Use real CodeMirror transactions without depending on browser selection or layout.
    view.dispatch({ changes: { from: 8, insert: ', 2' } });
    expect(host.source()).toBe('total([1, 2])');
    TestBed.tick();
    expect(undo(view)).toBe(true);
    expect(host.source()).toBe('total([1])');

    view.dispatch({ changes: { from: 8, insert: ', 3' } });
    TestBed.tick();
    host.source.set('count([])');
    TestBed.tick();
    expect(view.state.doc.toString()).toBe('count([])');
    expect(undo(view)).toBe(false);
    expect(host.source()).toBe('count([])');
  });

  it('emits a run request without inserting a newline', () => {
    const { host, textbox } = setup();
    const shortcut = new KeyboardEvent('keydown', {
      key: 'Enter',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    textbox.dispatchEvent(shortcut);
    expect(shortcut.defaultPrevented).toBe(true);
    expect(host.run).toHaveBeenCalledOnce();
    expect(host.source()).toBe('total([1])');
  });

  it('disposes the CodeMirror view when Angular destroys the component', () => {
    const { fixture, view } = setup();
    const destroy = vi.spyOn(view, 'destroy');
    fixture.destroy();
    expect(destroy).toHaveBeenCalledOnce();
  });
});
