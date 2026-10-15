#!/usr/bin/env node
// Sinh khung SVG cho Xạ thủ nam (atlas ranger_m) từ rig dùng chung (ranger_rig.mjs).
// Chạy: node art/src/ranger_m.mjs && npm run assets
//
// Nguồn thiết kế: Design/02-nhan-vat/2-xa-thu/nam/ranger-male.dc.html — phương án A "Trinh sát Rừng" (ĐÃ CHỐT):
// bộ phận rmA-* (trong ranger_rig.mjs) + tư thế hướng ngang (ranger_m.side.json, trích từ "Dải khung").
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRanger } from './ranger_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

buildRanger({
  atlas: 'ranger_m',
  side: JSON.parse(readFileSync(join(HERE, 'ranger_m.side.json'), 'utf8')),
});
