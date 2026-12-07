#!/usr/bin/env node
// Draws the app icons and favicons (a chalk Cross with a lime and a pink dot on the dark
// ground, Chalk Garden colours) as PNGs into public/icons/ and the Android
// launcher icons into android/app/src/main/res/mipmap-*/.
// Run by hand after changing the drawing: `node scripts/generate-icons.mjs`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const ground = [0x17, 0x21, 0x1b];
const board = [0x1f, 0x2b, 0x24];
const chalk = [0xee, 0xf2, 0xe6];
const lime = [0xb5, 0xe6, 0x55];
const pink = [0xf4, 0x9a, 0xc1];

const out = 'public/icons';
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/icon-192.png`, draw(192, { scale: 1, rounded: true }));
writeFileSync(`${out}/icon-512.png`, draw(512, { scale: 1, rounded: true }));
// Maskable: full-bleed ground, drawing kept inside the central 80% safe zone.
writeFileSync(`${out}/icon-maskable-512.png`, draw(512, { scale: 0.72, rounded: false }));
// Browser-tab favicons: the same rounded board, small.
writeFileSync(`${out}/favicon-32.png`, draw(32, { scale: 1, rounded: true }));
writeFileSync(`${out}/favicon-48.png`, draw(48, { scale: 1, rounded: true }));
// Android launcher icons. Legacy (pre-8.0) icons are the rounded board; the adaptive icon is a
// transparent foreground (drawing inside the central 66 of 108 dp) on the ground colour
// (res/values/ic_launcher_background.xml).
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [density, factor] of Object.entries(densities)) {
  const res = `android/app/src/main/res/mipmap-${density}`;
  mkdirSync(res, { recursive: true });
  const legacy = draw(48 * factor, { scale: 1, rounded: true });
  writeFileSync(`${res}/ic_launcher.png`, legacy);
  writeFileSync(`${res}/ic_launcher_round.png`, legacy);
  writeFileSync(
    `${res}/ic_launcher_foreground.png`,
    draw(108 * factor, { scale: 0.8, rounded: false, transparent: true }),
  );
}
console.log(`Icons written to ${out}/ and android/app/src/main/res/`);

/** Shapes in a unit square centred on 0,0 (from -0.5 to 0.5), painted back to front. */
function shapes(scale) {
  const s = (v) => v * scale;
  return [
    // The Cross: two strokes with round ends.
    { color: chalk, dist: (x, y) => segment(x, y, s(-0.25), 0, s(0.25), 0) - s(0.045) },
    { color: chalk, dist: (x, y) => segment(x, y, 0, s(-0.25), 0, s(0.25)) - s(0.045) },
    // Two player chalks.
    { color: lime, dist: (x, y) => Math.hypot(x - s(-0.27), y - s(-0.27)) - s(0.075) },
    { color: pink, dist: (x, y) => Math.hypot(x - s(0.27), y - s(0.27)) - s(0.075) },
  ];
}

function draw(size, { scale, rounded, transparent = false }) {
  const samples = 4;
  const layers = shapes(scale);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0; // filter: none
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0, 0];
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const x = (px + (sx + 0.5) / samples) / size - 0.5;
          const y = (py + (sy + 0.5) / samples) / size - 0.5;
          const [r, g, b, a] = sample(x, y, layers, rounded, transparent);
          sum[0] += r * a;
          sum[1] += g * a;
          sum[2] += b * a;
          sum[3] += a;
        }
      }
      const i = py * (size * 4 + 1) + 1 + px * 4;
      const alpha = sum[3] / (samples * samples);
      raw[i] = sum[3] ? Math.round(sum[0] / sum[3]) : 0;
      raw[i + 1] = sum[3] ? Math.round(sum[1] / sum[3]) : 0;
      raw[i + 2] = sum[3] ? Math.round(sum[2] / sum[3]) : 0;
      raw[i + 3] = Math.round(alpha * 255);
    }
  }
  return png(size, raw);
}

function sample(x, y, layers, rounded, transparent) {
  if (rounded && roundedSquare(x, y, 0.5, 0.11) > 0) return [0, 0, 0, 0];
  let color = transparent ? null : rounded ? board : ground;
  for (const layer of layers) if (layer.dist(x, y) <= 0) color = layer.color;
  return color ? [...color, 1] : [0, 0, 0, 0];
}

function segment(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

function roundedSquare(x, y, half, radius) {
  const qx = Math.abs(x) - half + radius;
  const qy = Math.abs(y) - half + radius;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

function png(size, raw) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function crc32(bytes) {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}
