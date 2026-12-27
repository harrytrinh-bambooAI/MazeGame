// US-M4X-36 · TC-M4X-36-1 (phần unit, e2e ở tests/e2e/lot8_progress.spec.ts): mỗi vùng tải tài nguyên riêng.
// MazeScene.preload chỉ xếp hàng bundle `levelRegion(levelId)` (+ core nạp ở BootScene) → bundle vùng N không chứa
// atlas của vùng khác, và atlas dùng chung mọi vùng (đồ vật nhiệm vụ) phải nằm ở core, không ở bundle Rừng.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AssetManifest } from '@/assets/types';
import { getContent } from '@/content';
import { levelRegion } from '@/sim/resolveLevel';

const content = getContent();
const manifest = JSON.parse(readFileSync(join(process.cwd(), 'public/assets/manifest.json'), 'utf8')) as AssetManifest;
const REGIONS = content.regions.filter((r) => r.levelRange).map((r) => r.id);

describe('US-M4X-36 · tải tài nguyên theo vùng (lazy load)', () => {
  it('TC-M4X-36-1 · mỗi vùng có bundle riêng chứa tile + boss của vùng; không bundle vùng nào chứa atlas của vùng khác', () => {
    for (const id of REGIONS) {
      const own = manifest.bundles[id];
      expect(own, id).toBeDefined();
      expect(own).toContain(`tiles_${id}`);
      const boss = content.regionById.get(id)!.bossId!;
      expect(own!.some((k) => k === `boss_${boss}` || k.startsWith(`boss_${boss}-`)), `${id} boss ${boss}`).toBe(true);
      for (const other of REGIONS.filter((o) => o !== id)) {
        const leak = own!.filter((k) => k.includes(other) || manifest.bundles[other]!.includes(k));
        expect(leak, `${id} chứa atlas của ${other}`).toEqual([]);
      }
    }
  });

  it('TC-M4X-36-1 · atlas dùng chung mọi vùng (đồ vật nhiệm vụ, hiệu ứng, anh hùng) ở core, không ở bundle vùng', () => {
    for (const shared of ['props_quest', 'fx_enemies', 'guardian_m', 'icons_items']) {
      // Atlas anh hùng tách trang (K-251227-180): guardian_m-0, guardian_m-1 → khớp theo tên gốc hoặc hậu tố -N.
      const isShared = (k: string) => k === shared || k.startsWith(`${shared}-`);
      expect(manifest.bundles.core!.some(isShared), shared).toBe(true);
      for (const id of REGIONS) expect(manifest.bundles[id]!.some(isShared), `${shared} ∉ ${id}`).toBe(false);
    }
    // Mỗi atlas thuộc đúng 1 bundle.
    const all = Object.values(manifest.bundles).flat();
    expect(new Set(all).size).toBe(all.length);
  });

  it.each(REGIONS)('TC-M4X-36-1 · mọi kiểu màn của vùng %s (mê cung phụ, boss, màn ngắn, đường đua, màn cốt truyện) chỉ chọn bundle vùng đó', (id) => {
    for (const lv of [`gen:${id}:ab12`, `boss:${id}`, `boss:${id}|d=very_hard`, `quick:${id}:x`, `race:${id}:x`]) expect(levelRegion(content, lv), lv).toBe(id);
    for (const l of content.levels.values()) if (l.regionId === id) expect(levelRegion(content, l.id), l.id).toBe(id);
  });
});
