import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';

// Lesson implementations are displayed as text, so Angular cannot type-check them.
// Compile each example as a separate module without executing it or writing files.
const root = new URL('../src/app/catalog/lessons/', import.meta.url);
const snippets = new Map();
for (const file of await readdir(root)) {
  if (!file.endsWith('.details.ts')) continue;
  const { details } = await import(new URL(file, root));
  for (const [id, lesson] of Object.entries(details)) {
    const path = resolve(id + '.ts').replaceAll('\\', '/');
    // Keep the solution in scope for both expressions, with lesson-specific names
    // so helpers called "sample" or "prepare" remain valid in the displayed code.
    const prefix = '__lesson_' + id.replaceAll('-', '_');
    snippets.set(
      path,
      [
        lesson.code,
        `const ${prefix}_sample = (${lesson.sample});`,
        `const ${prefix}_prepare: (n: number) => () => unknown = (${lesson.benchmark});`,
        'export {};',
      ].join('\n'),
    );
  }
}
if (!snippets.size) throw new Error('No lesson examples found');

const options = {
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  types: [],
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
};
const host = ts.createCompilerHost(options);
const read = host.readFile.bind(host);
host.readFile = (path) => snippets.get(path) ?? read(path);
const program = ts.createProgram([...snippets.keys()], options, host);
const failures = ts.getPreEmitDiagnostics(program);
if (failures.length) {
  console.error(ts.formatDiagnosticsWithColorAndContext(failures, host));
  process.exitCode = 1;
} else {
  console.log('Type-checked ' + snippets.size + ' lesson examples, samples and benchmarks.');
}
