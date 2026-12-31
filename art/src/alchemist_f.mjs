#!/usr/bin/env node
// Sinh khung SVG cho Dược Sĩ nữ (atlas alchemist_f) · bộ Thầy Thuốc Đom Đóm · S97-04 (K-251231-651, Dom).
// Chạy: node art/src/alchemist_f.mjs && npm run assets
// Cùng clip/số khung/fps với alchemist_m; tư thế ngang theo guardian_f.side.json (đuôi tóc trễ 1 khung), thân hẹp ~10%.
import { buildAlchemist, writeAlchemist } from './alchemist_rig.mjs';

/** Mái + đuôi tóc lộ dưới mũ giáp: đỏ đào (mặc định khi chưa có chọn Bé D1-a). */
writeAlchemist('alchemist_f', buildAlchemist({ atlas: 'alchemist_f', female: true, hair: '#B5483A' }));
