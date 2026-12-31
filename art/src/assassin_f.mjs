#!/usr/bin/env node
// Sinh khung SVG cho Sát Thủ nữ (atlas assassin_f) · bộ Bóng Đêm Sao · S96-04 (K-251231-551, Dom).
// Chạy: node art/src/assassin_f.mjs && npm run assets
// Cùng clip/số khung/fps với assassin_m; tư thế ngang theo guardian_f.side.json (đuôi tóc trễ 1 khung), thân hẹp ~10%.
import { buildAssassin, writeAssassin } from './assassin_rig.mjs';

/** Mái + đuôi tóc lộ dưới mũ trùm: tím phấn (mặc định khi chưa có chọn Bé D1-a). */
writeAssassin('assassin_f', buildAssassin({ atlas: 'assassin_f', female: true, hair: '#C9A0E8' }));
