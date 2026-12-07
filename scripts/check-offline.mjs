#!/usr/bin/env node
// Fails when the built app would not work offline or install as a PWA:
// - remote stylesheets, scripts or fonts in index.html, or remote url(...) in CSS;
// - a built file the service worker does not prefetch on the first visit;
// - a web app manifest missing what Chrome needs to install the app.
// With --pages, also checks the GitHub Pages base path and the 404.html fallback.
// Run after `npm run build` (or `npm run build:pages` with --pages).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const pages = args.includes('--pages');
const dist = args.find((arg) => !arg.startsWith('--')) ?? 'dist/brussels-sprouts/browser';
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

// Service worker: every file the app ships is prefetched on the first visit.
const ngswPath = join(dist, 'ngsw.json');
if (!existsSync(ngswPath)) {
  problems.push('ngsw.json is missing: the service worker is not built');
} else {
  const ngsw = JSON.parse(readFileSync(ngswPath, 'utf8'));
  const base = ngsw.index.replace(/index\.html$/, '');
  const prefetched = new Set(
    ngsw.assetGroups
      .filter((group) => group.installMode === 'prefetch')
      .flatMap((group) => group.urls.map((url) => url.slice(base.length))),
  );
  // Files the service worker serves itself, or that the browser never fetches.
  const notCached =
    /^(ngsw\.json|ngsw-worker\.js|safety-worker\.js|worker-basic\.min\.js|404\.html|3rdpartylicenses\.txt|prerendered-routes\.json)$/;
  for (const file of listFiles(dist)) {
    if (!notCached.test(file) && !prefetched.has(file)) {
      problems.push(`${file} is not prefetched by the service worker`);
    }
  }
}

// Web app manifest: linked, named, Chalk Garden colours, installable icons.
const manifestHref = html.match(/<link\b[^>]*rel="manifest"[^>]*href="([^"]+)"/i)?.[1];
if (!manifestHref) {
  problems.push('index.html does not link a web app manifest');
} else if (!existsSync(join(dist, manifestHref))) {
  problems.push(`${manifestHref} is linked but not built`);
} else {
  const manifest = JSON.parse(readFileSync(join(dist, manifestHref), 'utf8'));
  if (manifest.name !== 'Brussels Sprouts')
    problems.push('manifest name is not "Brussels Sprouts"');
  if (manifest.display !== 'standalone') problems.push('manifest display is not standalone');
  if (!manifest.start_url) problems.push('manifest has no start_url');
  for (const key of ['theme_color', 'background_color']) {
    if (manifest[key]?.toUpperCase() !== '#17211B')
      problems.push(`manifest ${key} is not --ground`);
  }
  const icons = manifest.icons ?? [];
  for (const size of ['192x192', '512x512']) {
    const icon = icons.find((i) => i.sizes === size && i.type === 'image/png');
    if (!icon) problems.push(`manifest has no ${size} PNG icon`);
    else if (!existsSync(join(dist, icon.src))) problems.push(`icon ${icon.src} is not built`);
  }
  if (!icons.some((i) => i.purpose?.includes('maskable'))) {
    problems.push('manifest has no maskable icon');
  }
}

// GitHub Pages: the repo base path, and deep links fall back to the app via 404.html.
if (pages) {
  const baseHref = html.match(/<base href="([^"]+)"/)?.[1];
  if (baseHref !== '/brussels-sprouts/') {
    problems.push(`base href is ${baseHref}, not the Pages repo path /brussels-sprouts/`);
  }
  const fallback = join(dist, '404.html');
  if (!existsSync(fallback) || readFileSync(fallback, 'utf8') !== html) {
    problems.push('404.html is not a copy of index.html: deep links would not open the app');
  }
}

if (problems.length) {
  console.error('The build would not work offline or install as an app:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`${dist}: no remote assets, every file prefetched, manifest installable.`);

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory()
      ? listFiles(path)
      : [relative(dist, path).split(sep).join('/')];
  });
}
