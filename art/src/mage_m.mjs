#!/usr/bin/env node
// Sinh khung SVG cho Pháp sư nam (atlas mage_m) từ rig dùng chung (mage_rig.mjs).
// Chạy: node art/src/mage_m.mjs && npm run assets
//   (bảng thiết kế đổi → chạy lại node art/src/mage_side_extract.mjs trước)
//
// Nguồn thiết kế: Design/02-nhan-vat/3-phap-su/nam/mage-male.dc.html — phương án A "Pháp sư Tinh Tú" (ĐÃ CHỐT):
// hướng ngang = "Dải khung" (mage_m.side.json, bộ phận mmA-*), mặt trước/lưng = bộ phận mg-* trong mage_rig.mjs.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMage } from './mage_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

buildMage({
  atlas: 'mage_m',
  side: JSON.parse(readFileSync(join(HERE, 'mage_m.side.json'), 'utf8')),
});
