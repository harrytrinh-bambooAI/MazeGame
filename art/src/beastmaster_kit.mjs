#!/usr/bin/env node
// Icon, món đồ, hiệu ứng chiêu của Người Gọi Thú (S99-05, K-251231-933, Heather). Chạy: node art/src/beastmaster_kit.mjs && npm run assets
// Ba atlas RIÊNG của nghề để bé nghề khác không phải tải (AssetLoader.isBeastOnly). Hai atlas icon khai `group` nên mã vẫn tra
// `icons_skills/<khung>`, `icons_items/<khung>` như mọi nghề, không cần sửa chỗ dùng.
import { Svg, cleanDir, nn, writeArt } from './lib.mjs';
import { addBeastmasterIcons } from './beast_icons_s99.mjs';
import { addBeastItems } from './set_beast_friend.mjs';

let n = 0;
for (const [group, add] of [['icons_skills', addBeastmasterIcons], ['icons_items', addBeastItems]]) {
  const atlas = `${group}_beastmaster`;
  cleanDir(`icons/${atlas}`);
  add((id, draw) => { const s = new Svg(64); draw(s); writeArt(`icons/${atlas}/${id}.svg`, String(s)); n++; });
  writeArt(`spec/${atlas}.json`, JSON.stringify({ atlas, bundle: 'core', group }, null, 2) + '\n');
}
console.log(`✓ Người Gọi Thú: ${n} icon`);
