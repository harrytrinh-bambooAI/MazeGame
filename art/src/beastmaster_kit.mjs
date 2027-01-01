#!/usr/bin/env node
// Icon, món đồ, hiệu ứng chiêu của Người Gọi Thú (S99-05, K-251231-933, Heather). Chạy: node art/src/beastmaster_kit.mjs && npm run assets
// Ba atlas RIÊNG của nghề để bé nghề khác không phải tải (AssetLoader.isBeastOnly). Hai atlas icon khai `group` nên mã vẫn tra
// `icons_skills/<khung>`, `icons_items/<khung>` như mọi nghề, không cần sửa chỗ dùng.
import { Svg, cleanDir, nn, writeArt } from './lib.mjs';
import { addBeastmasterIcons } from './beast_icons_s99.mjs';
import { addBeastItems } from './set_beast_friend.mjs';
import { BEAST_CLIPS, BEAST_GEN } from './skill_vfx_beastmaster.mjs';

let n = 0;
for (const [group, add] of [['icons_skills', addBeastmasterIcons], ['icons_items', addBeastItems]]) {
  const atlas = `${group}_beastmaster`;
  cleanDir(`icons/${atlas}`);
  add((id, draw) => { const s = new Svg(64); draw(s); writeArt(`icons/${atlas}/${id}.svg`, String(s)); n++; });
  writeArt(`spec/${atlas}.json`, JSON.stringify({ atlas, bundle: 'core', group }, null, 2) + '\n');
}
const FX = 'fx_beastmaster';
let m = 0;
cleanDir(`sprites/${FX}`);
for (const [clip, c] of Object.entries(BEAST_CLIPS)) for (let i = 0; i < c.frames; i++) { writeArt(`sprites/${FX}/${clip}_side/${nn(i)}.svg`, BEAST_GEN[clip](i)); m++; }
writeArt(`spec/${FX}.json`, JSON.stringify({ atlas: FX, bundle: 'core', clips: BEAST_CLIPS }, null, 2) + '\n');
console.log(`✓ Người Gọi Thú: ${n} icon · ${m} khung hiệu ứng`);
