#!/usr/bin/env node
// Sinh khung SVG cho Dược Sĩ nam (atlas alchemist_m) · bộ Thầy Thuốc Đom Đóm · S97-04 (K-251231-651, Dom).
// Chạy: node art/src/alchemist_m.mjs && npm run assets
// Rig + bộ phận: alchemist_rig.mjs (khung, clip, số khung như Hộ vệ + 4 clip Ống Phun *_gun như Sát Thủ).
import { buildAlchemist, writeAlchemist } from './alchemist_rig.mjs';

/** Mái tóc lộ dưới mũ giáp: nâu hạt dẻ (mặc định khi chưa có chọn Bé D1-a). */
writeAlchemist('alchemist_m', buildAlchemist({ atlas: 'alchemist_m', hair: '#5A3422' }));
