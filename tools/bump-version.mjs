#!/usr/bin/env node
// Tăng số phiên bản trong package.json (+ lock) khi phát hành. Dùng: node tools/bump-version.mjs [patch|minor|major]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const kind = process.argv[2] ?? 'patch';
if (!['patch', 'minor', 'major'].includes(kind)) throw new Error('Dùng patch | minor | major');
const edit = (file, fn) => {
  const p = join(ROOT, file);
  const j = JSON.parse(readFileSync(p, 'utf8'));
  fn(j);
  writeFileSync(p, JSON.stringify(j, null, 2) + '\n');
};
let next = '';
edit('package.json', (j) => {
  const [a, b, c] = j.version.split('.').map(Number);
  next = kind === 'major' ? `${a + 1}.0.0` : kind === 'minor' ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
  j.version = next;
});
edit('package-lock.json', (j) => {
  j.version = next;
  if (j.packages?.['']) j.packages[''].version = next;
});
console.log(`Phiên bản mới: ${next}`);
