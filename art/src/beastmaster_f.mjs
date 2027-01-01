#!/usr/bin/env node
// Sinh khung SVG Người Gọi Thú nữ (atlas beastmaster_f) · bộ Bạn Thú Giáp · S99-04 (K-251231-927, Dom).
// Chạy: node art/src/beastmaster_f.mjs && npm run assets
import { buildBeastmaster, writeBeastmaster } from './beastmaster_rig.mjs';

writeBeastmaster('beastmaster_f', buildBeastmaster({ female: true }));
