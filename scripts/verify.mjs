// Checks that every relative import resolves and every lucide-react icon exists.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
let L = null;
try { L = req('lucide-react'); } catch (e) { console.log('! lucide-react not loadable, icon check skipped'); }
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(jsx?|mjs)$/.test(n)) files.push(p); } })('src');
const exts = ['', '.js', '.jsx', '.css', '/index.js', '/index.jsx'];
let bad = 0;
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/import\s+([^'";]+?)\s+from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    const spec = m[2] || m[3] || m[4];
    if (spec.startsWith('.')) {
      const base = resolve(dirname(f), spec);
      if (!exts.some((e) => existsSync(base + e) && statSync(base + e).isFile())) { console.log('MISSING', f, '->', spec); bad++; }
    } else if (spec === 'lucide-react' && L && m[1]) {
      const names = ((m[1].match(/\{([\s\S]*)\}/) || [, ''])[1]).split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean);
      for (const n of names) if (!L[n]) { console.log('NO ICON', n, 'in', f); bad++; }
    }
  }
}
console.log(bad ? bad + ' problem(s) found' : 'verify: all imports OK (' + files.length + ' files)');
