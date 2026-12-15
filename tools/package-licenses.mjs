import { readFile, writeFile } from 'node:fs/promises';

// Pages publishes only the browser directory. Angular emits dependency notices one level up.
const output = 'dist/angular-algorithm';
const notices = await Promise.all(
  [
    'LICENSE',
    `${output}/3rdpartylicenses.txt`,
    'node_modules/@fontsource-variable/inter/LICENSE',
    'node_modules/@fontsource-variable/jetbrains-mono/LICENSE',
  ].map((file) => readFile(file, 'utf8')),
);
await writeFile(`${output}/browser/licenses.txt`, notices.join('\n\n'));
