// Nopea tarkistus ilman riippuvuuksia: jokaisen JS-tiedoston syntaksi, tuotujen nimien
// löytyminen viennistä sekä index.html:n viittaamien tiedostojen olemassaolo.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsDir = path.join(root, 'js');
let errors = 0;
const fail = msg => { console.error('✗ ' + msg); errors++; };

const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
const exportsOf = {};
for (const f of files) {
  const src = fs.readFileSync(path.join(jsDir, f), 'utf8');
  const r = spawnSync(process.execPath, ['--check', path.join(jsDir, f)], { encoding: 'utf8' });
  if (r.status !== 0) fail(`${f}: syntaksivirhe\n${r.stderr}`);
  exportsOf[f] = new Set([...src.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([\w$]+)/g)].map(m => m[1]));
  for (const m of src.matchAll(/export\s+(?:const|let|var)\s+[\w$]+\s*=[^;]*?,\s*([\w$]+)\s*=/g)) exportsOf[f].add(m[1]);
}
for (const f of files) {
  const src = fs.readFileSync(path.join(jsDir, f), 'utf8');
  for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](\.\/[\w.-]+)["']/g)) {
    const target = path.basename(m[2]);
    if (!exportsOf[target]) { fail(`${f}: tuntematon moduuli ${m[2]}`); continue; }
    for (const name of m[1].split(',').map(n => n.trim()).filter(Boolean))
      if (!exportsOf[target].has(name)) fail(`${f}: ${target} ei vie nimeä ${name}`);
  }
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:href|src)="((?:css|js|assets)\/[^"]+)"/g))
  if (!fs.existsSync(path.join(root, m[1]))) fail(`index.html viittaa puuttuvaan tiedostoon ${m[1]}`);

if (errors) { console.error(`\n${errors} virhettä`); process.exit(1); }
console.log(`✓ ${files.length} moduulia ja index.html kunnossa`);
