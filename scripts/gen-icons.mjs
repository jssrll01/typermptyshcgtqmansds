// Programmatic icon generator: pure Node (no native deps). Renders a geometric
// keycap + lightning mark on a cyan gradient, supersampled for crisp edges.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
mkdirSync(join(root, 'icons'), { recursive: true });

const BG = [[103, 232, 249], [8, 145, 178]];
const BASE = { x0: 0.16, y0: 0.19, x1: 0.84, y1: 0.87, r: 0.15, c: [5, 9, 13] };
const FACE = { x0: 0.16, y0: 0.15, x1: 0.84, y1: 0.79, r: 0.15, c: [15, 26, 34] };
const BOLT = [[0.58, 0.2], [0.36, 0.5], [0.49, 0.5], [0.42, 0.74], [0.65, 0.43], [0.52, 0.43]];
const BOLT_C = [[207, 250, 254], [34, 211, 238]];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const inRR = (x, y, s) => {
  const cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2;
  const hx = (s.x1 - s.x0) / 2 - s.r, hy = (s.y1 - s.y0) / 2 - s.r;
  const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - s.r <= 0;
};
const inPoly = (x, y, p) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

function shade(u, v, round, scale) {
  if (round && !inRR(u, v, { x0: 0, y0: 0, x1: 1, y1: 1, r: 0.22 })) return [0, 0, 0, 0];
  let col = mix(BG[0], BG[1], (u + v) / 2);
  const x = (u - 0.5) / scale + 0.5, y = (v - 0.5) / scale + 0.5;
  if (inRR(x, y, BASE)) col = BASE.c;
  if (inRR(x, y, FACE)) col = FACE.c;
  if (inPoly(x, y, BOLT)) col = mix(BOLT_C[0], BOLT_C[1], Math.min(1, Math.max(0, (y - 0.2) / 0.54)));
  return [col[0], col[1], col[2], 255];
}

function render(size, { round = true, scale = 1 } = {}) {
  const SS = 3, buf = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const c = shade((px + (sx + 0.5) / SS) / size, (py + (sy + 0.5) / SS) / size, round, scale);
          r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3];
        }
      }
      const o = (py * size + px) * 4;
      if (a > 0) { buf[o] = Math.round(r / a); buf[o + 1] = Math.round(g / a); buf[o + 2] = Math.round(b / a); }
      buf[o + 3] = Math.round(a / (SS * SS));
    }
  }
  return buf;
}

const T = new Uint32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = T[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, rgba) {
  const stride = size * 4 + 1, raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) { raw[y * stride] = 0; rgba.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const out = (name, size, opt) => { writeFileSync(join(root, 'icons', name), png(size, render(size, opt))); console.log('wrote icons/' + name); };
out('icon-192.png', 192, { round: true, scale: 1 });
out('icon-512.png', 512, { round: true, scale: 1 });
out('maskable-192.png', 192, { round: false, scale: 0.78 });
out('maskable-512.png', 512, { round: false, scale: 0.78 });
out('apple-touch-icon.png', 180, { round: false, scale: 0.9 });
out('favicon-32.png', 32, { round: true, scale: 1 });

const f = (n) => +(n * 512).toFixed(1);
const rect = (s) => `<rect x="${f(s.x0)}" y="${f(s.y0)}" width="${f(s.x1 - s.x0)}" height="${f(s.y1 - s.y0)}" rx="${f(s.r)}" fill="rgb(${s.c})"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgb(${BG[0]})"/><stop offset="1" stop-color="rgb(${BG[1]})"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${BOLT_C[0]})"/><stop offset="1" stop-color="rgb(${BOLT_C[1]})"/></linearGradient></defs><rect width="512" height="512" rx="${f(0.22)}" fill="url(#g)"/>${rect(BASE)}${rect(FACE)}<polygon points="${BOLT.map((p) => p.map(f).join(',')).join(' ')}" fill="url(#b)"/></svg>`;
writeFileSync(join(root, 'favicon.svg'), svg);
console.log('wrote favicon.svg');
