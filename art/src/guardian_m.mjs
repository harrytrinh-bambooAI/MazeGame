#!/usr/bin/env node
// Sinh khung SVG cho Hộ vệ nam (atlas guardian_m) từ rig dùng chung (guardian_rig.mjs).
// Chạy: node art/src/guardian_m.mjs && npm run assets
//
// Nguồn thiết kế: Design/02-nhan-vat/1-ho-ve/nam/guardian-male.dc.html — phương án A "Hiệp Sĩ Khiên Sao" (ĐÃ CHỐT):
// bộ phận gmA-* (trong guardian_rig.mjs) + tư thế hướng ngang (guardian_m.side.json, trích từ "Dải khung").
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuardian } from './guardian_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

buildGuardian({
  atlas: 'guardian_m',
  side: JSON.parse(readFileSync(join(HERE, 'guardian_m.side.json'), 'utf8')),
});
