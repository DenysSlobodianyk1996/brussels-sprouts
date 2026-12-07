#!/usr/bin/env node
// GitHub Pages serves 404.html for any unknown path. Making it a copy of
// index.html opens the app on deep links like /brussels-sprouts/game, and the
// router takes over from there. Run after the Pages build.
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist/brussels-sprouts/browser';
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
console.log(`Copied index.html to 404.html in ${dist}.`);
