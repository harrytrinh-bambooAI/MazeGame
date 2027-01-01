#!/usr/bin/env node
// Sinh khung SVG Người Gọi Thú nam (atlas beastmaster_m) · bộ Bạn Thú Giáp · S99-04 (K-251231-927, Dom).
// Chạy: node art/src/beastmaster_m.mjs && npm run assets
import { buildBeastmaster, writeBeastmaster } from './beastmaster_rig.mjs';

writeBeastmaster('beastmaster_m', buildBeastmaster({ female: false }));
