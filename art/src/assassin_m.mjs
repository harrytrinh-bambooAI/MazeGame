#!/usr/bin/env node
// Sinh khung SVG cho Sát Thủ nam (atlas assassin_m) · bộ Bóng Đêm Sao · S96-04 (K-251231-551, Dom).
// Chạy: node art/src/assassin_m.mjs && npm run assets
// Rig + bộ phận: assassin_rig.mjs (khung, clip, số khung như Hộ vệ + 4 clip Phi Tiêu *_gun như Xạ thủ).
import { buildAssassin, writeAssassin } from './assassin_rig.mjs';

/** Mái tóc lộ dưới mũ trùm: chàm đậm (mặc định khi chưa có chọn Bé D1-a). */
writeAssassin('assassin_m', buildAssassin({ atlas: 'assassin_m', hair: '#2A2350' }));
