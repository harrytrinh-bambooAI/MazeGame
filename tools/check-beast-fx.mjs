#!/usr/bin/env node
// Đếm khung icon và hiệu ứng của Người Gọi Thú (S99-05, K-251231-933) trong atlas đã đóng (@1x và @2x) và manifest.
// Chạy: node tools/check-beast-fx.mjs [icon|do|fx] — thoát 1 nếu thiếu. Hình thú, nhân vật: tools/check-beastmaster-art.mjs (Dom).
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const M = read('public/assets/manifest.json');
const B = 'beastmaster';
const LV = [10, 20, 30, 40, 50];
const KIT = ['sinhvat', 'thucvat'].flatMap((l) => LV.map((n) => `kit_${B}_${l}_${n}`));
const TREE = ['loi1_1', 'loi1_2', 'loi1_3', 'loi2_1', 'he1_f0', 'he1_f1', 'vk1_1', 'vk1_2', 'vk2_1', 'vk2_2', 'vk3_1', 'vk3_f0', 'vk3_f1', 'ht1_1', 'ht1_2', 'ht1_3'];
const WEAPON = ['whistle', 'beaststaff', 'vinewhip'];
const SLOT = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'necklace', 'ring', 'ring2', 'cloak', ...WEAPON];

/** Khung tĩnh: atlas → tên khung. */
const ICON = { icons_skills: [`class_${B}`, 'kit_line_sinhvat', ...WEAPON.map((w) => `atk_${w}`), ...KIT, ...TREE.map((t) => `tp_${B}_${t}`), 'mark_root', 'mark_prey'] };
const ITEM = { icons_items: [...WEAPON, ...SLOT.map((s) => `set_beast_friend_${s}`)] };
/** Clip: tên → số khung (atlas fx_beastmaster, hướng side). */
const FX = {
  whistle_wave: 4, whistle_hit: 4, beaststaff_slam: 7, vinewhip_lash: 6, vinewhip_hit: 4, beast_root_wrap: 6,
  [`kit_${B}_sinhvat_10`]: 4, [`kit_${B}_sinhvat_10_hit`]: 5, [`kit_${B}_sinhvat_20`]: 8, [`kit_${B}_sinhvat_30`]: 8,
  [`kit_${B}_sinhvat_40`]: 4, [`kit_${B}_sinhvat_40_hit`]: 5, [`kit_${B}_sinhvat_50`]: 8, [`kit_${B}_sinhvat_50_hit`]: 6,
  [`kit_${B}_thucvat_10`]: 8, [`kit_${B}_thucvat_20`]: 4, [`kit_${B}_thucvat_20_hit`]: 5, [`kit_${B}_thucvat_30`]: 8,
  [`kit_${B}_thucvat_40`]: 8, [`kit_${B}_thucvat_40_hit`]: 6, [`kit_${B}_thucvat_50`]: 8,
  beaststaff_bolt: 4, [`tal_${B}_he1_f0`]: 8, [`tal_${B}_he1_f1`]: 8, vinewhip_bloom: 7,
};

const framesOf = (group, scale) => new Set(M.atlases.filter((a) => (a.group ?? a.key) === group).flatMap((a) => Object.keys(read(`public/assets/${a.json[scale].path ?? a.json[scale]}`).frames)));
const still = (set) => Object.entries(set).flatMap(([atlas, names]) => ['1', '2'].flatMap((s) => { const f = framesOf(atlas, s); return names.filter((n) => !f.has(n)).map((n) => `${atlas}@${s}x/${n}`); }));
function clips() {
  const miss = [];
  for (const [name, n] of Object.entries(FX)) {
    const c = M.clips.find((x) => x.key === `fx_${B}.${name}.side`);
    if (!c) miss.push(`manifest: fx_${B}.${name}.side`);
    for (const s of ['1', '2']) { const f = framesOf(`fx_${B}`, s); for (let i = 0; i < n; i++) { const k = c?.frames[i]; if (!k || !f.has(k)) miss.push(`fx_${B}@${s}x/${name}/${i}`); } }
    if (c && c.frames.length !== n) miss.push(`${name}: ${c.frames.length} khung, cần ${n}`);
  }
  return miss;
}
const svg = `public/icons/talent/${B}_loi.svg`;
const PART = {
  icon: () => [ICON.icons_skills.length + 1, [...still(ICON), ...(existsSync(join(ROOT, svg)) ? [] : [svg])]],
  do: () => [ITEM.icons_items.length, still(ITEM)],
  fx: () => [Object.values(FX).reduce((a, b) => a + b, 0), clips()],
};
let bad = 0;
for (const p of process.argv[2] ? [process.argv[2]] : Object.keys(PART)) {
  const [need, miss] = PART[p]();
  bad += miss.length;
  console.log(`${p}: cần ${need} khung · thiếu ${new Set(miss.map((m) => m.replace(/@[12]x/, ''))).size}${miss.length ? ` (${miss.slice(0, 6).join(', ')}${miss.length > 6 ? '…' : ''})` : ''}`);
}
process.exit(bad ? 1 : 0);
