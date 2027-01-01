#!/usr/bin/env node
// Đếm khung hình Người Gọi Thú theo AC-099-10-2 (S99-04): đọc manifest + atlas ĐÃ DỰNG, không đọc nguồn SVG.
// Chạy: node tools/check-beastmaster-art.mjs [thu|nghe|bo]   (không ghi = cả ba) · thoát 1 nếu còn thiếu.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public/assets');
const json = (f) => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const M = json('manifest.json');
const ALL3 = ['down', 'side', 'up'];
const want = { thu: [], nghe: [], bo: [] };
const add = (part, atlas, clip, facings, frames) => facings.forEach((f) => want[part].push([`${atlas}.${clip}.${f}`, frames]));

for (const t of ['wolf', 'cub', 'squirrel']) add('thu', 'beasts', `${t}_run`, ALL3, 6), add('thu', 'beasts', `${t}_bite`, ALL3, 4);
for (const [t, f, spawn, act] of [['bird', 'side', 4, 4], ['bear', 'down', 5, 6], ['treant', 'down', 5, 4], ['tiger', 'side', 5, 6], ['lifetree', 'down', 5, 4]])
  add('thu', 'beasts', `${t}_spawn`, [f], spawn), add('thu', 'beasts', `${t}_idle`, [f], 6), add('thu', 'beasts', `${t}_act`, [f], act);
for (const v of ['small', 'large', 'tree']) add('thu', 'beasts', `vanish_${v}`, ['down'], 4);

// Nghề: 3 vũ khí × đứng · chạy · đánh · gọi thú · ngã, mỗi giới. Còi = bộ gốc, Trượng = *_hammer, Roi = *_gun (như Sát Thủ, Dược Sĩ).
for (const g of ['m', 'f'])
  for (const [idle, run, atk, atkN, call, hurt] of [['idle', 'run', 'attack_sword', 6, 'skill_cast', 'hurt'], ['idle_hammer', 'run_hammer', 'attack_hammer', 8, 'skill_hammer', 'hurt_hammer'], ['idle_gun', 'run_gun', 'attack_gun', 4, 'skill_gun', 'hurt_gun']])
    for (const [c, n] of [[idle, 4], [run, 8], [atk, atkN], [call, 8], [hurt, 2]]) add('nghe', `beastmaster_${g}`, c, ALL3, n);

const icons = ['icons_portraits/beastmaster_male', 'icons_portraits/beastmaster_female'];

const keys = new Map(M.clips.map((c) => [c.key, c]));
const frames = new Map(); // atlas → tên khung có thật trong cả 1× và 2×
const framesOf = (key) => {
  if (!frames.has(key)) {
    const a = M.atlases.find((x) => x.key === key);
    const sets = ['1', '2'].map((s) => new Set(a && existsSync(join(ROOT, a.png[s])) ? Object.keys(json(a.json[s]).frames) : []));
    frames.set(key, new Set([...sets[0]].filter((f) => sets[1].has(f))));
  }
  return frames.get(key);
};
const only = process.argv.slice(2);
let bad = 0;
for (const part of Object.keys(want).filter((p) => !only.length || only.includes(p))) {
  let need = 0, miss = 0;
  for (const [key, n] of want[part]) {
    need += n;
    const c = keys.get(key);
    const have = c ? c.frames.filter((f) => framesOf(c.atlas).has(f)).length : 0;
    if (have !== n) { miss += Math.max(1, n - have); console.log(`  thiếu ${key}: ${have}/${n}`); }
  }
  if (part === 'bo')
    for (const i of icons) {
      const [g, f] = i.split('/');
      need++;
      if (!M.atlases.some((a) => a.group === g && framesOf(a.key).has(f))) { miss++; console.log(`  thiếu ${i}`); }
    }
  console.log(`${part}: cần ${need} khung, thiếu ${miss}`);
  bad += miss;
}
process.exit(bad ? 1 : 0);
