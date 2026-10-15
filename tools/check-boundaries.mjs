#!/usr/bin/env node
// Kiểm quy tắc phụ thuộc giữa các lớp (Docs/PLAN.md mục 1.1). Vi phạm → exit 1.
// Chạy: node tools/check-boundaries.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');

/** Lớp → các lớp được phép import (luôn được import chính nó). */
const ALLOWED = {
  core: [],
  content: ['core'],
  domain: ['core', 'content'],
  storage: ['core', 'content', 'domain'],
  services: ['core', 'content', 'domain', 'storage'],
  sim: ['core', 'content', 'domain'],
  app: ['core', 'content', 'domain', 'services', 'storage'],
  game: ['core', 'content', 'domain', 'sim', 'app', 'assets'],
  ui: ['core', 'content', 'domain', 'app', 'assets'],
  assets: ['core'],
  dev: ['*'],
};
/** Thư viện cấm theo lớp: logic thuần không được dính engine/giao diện. */
const FORBIDDEN_PKGS = {
  core: ['phaser', 'preact'],
  content: ['phaser', 'preact'],
  domain: ['phaser', 'preact'],
  storage: ['phaser', 'preact'],
  services: ['phaser', 'preact'],
  sim: ['phaser', 'preact'],
  app: ['phaser', 'preact'],
  ui: ['phaser'],
  game: ['preact'],
};

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(name) ? [p] : [];
  });
}

const layerOf = (file) => relative(SRC, file).split(sep)[0];
const IMPORT_RE = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s*['"]([^'"]+)['"]/gm;

const errors = [];
for (const file of walk(SRC)) {
  const layer = layerOf(file);
  if (!(layer in ALLOWED)) continue; // file gốc (main.ts) và thư mục cũ chưa phân lớp
  const allowed = ALLOWED[layer];
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2] ?? m[3];
    let target;
    if (spec.startsWith('@/')) target = spec.slice(2).split('/')[0];
    else if (spec.startsWith('.')) target = layerOf(resolve(dirname(file), spec));
    else {
      const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
      if (FORBIDDEN_PKGS[layer]?.includes(pkg)) errors.push(`${relative(ROOT, file)}: lớp "${layer}" không được dùng "${pkg}"`);
      continue;
    }
    if (target === layer || allowed.includes('*') || allowed.includes(target)) continue;
    errors.push(`${relative(ROOT, file)}: lớp "${layer}" không được import "${target}" (${spec})`);
  }
}

if (errors.length) {
  console.error(`Vi phạm ranh giới lớp (${errors.length}):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('boundaries: OK');
