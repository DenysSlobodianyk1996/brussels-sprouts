#!/usr/bin/env node
// Fails when the built app would fetch anything from the network at runtime:
// remote stylesheets, scripts or fonts in index.html, or remote url(...) in CSS.
// Run after `npm run build`.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist/brussels-sprouts/browser';
const remote = /^(https?:)?\/\//i;
const problems = [];

const html = readFileSync(join(dist, 'index.html'), 'utf8');
for (const [, url] of html.matchAll(/<(?:link|script|img)\b[^>]*?\b(?:href|src)="([^"]+)"/gi)) {
  if (remote.test(url)) problems.push(`index.html loads ${url}`);
}

for (const file of readdirSync(dist).filter((f) => f.endsWith('.css'))) {
  const css = readFileSync(join(dist, file), 'utf8');
  for (const [, url] of css.matchAll(/url\(\s*["']?([^"')]+)/gi)) {
    if (remote.test(url)) problems.push(`${file} loads ${url}`);
  }
  for (const [, url] of css.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/gi)) {
    if (remote.test(url)) problems.push(`${file} imports ${url}`);
  }
}

if (problems.length) {
  console.error('Network requests found in the build (fonts and assets must be local):');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`No remote assets in ${dist}.`);
