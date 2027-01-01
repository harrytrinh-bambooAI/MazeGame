// K-260101-189: cảnh không chờ tờ hình nghề thêm sau chưa tải; vào bằng hình lùi, đủ trang chiêu của nghề thật.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { AssetManifest } from '@/assets/types';

vi.mock('@/game/config', () => ({ RES: 2 }));

import { queueSceneHeroes } from '@/game/assets/AssetLoader';

const real = JSON.parse(readFileSync(join(process.cwd(), 'public/assets/manifest.json'), 'utf8')) as AssetManifest;

function fakeScene() {
  const tex = new Set<string>();
  const scene = {
    cache: { json: { get: (k: string) => (k === 'asset-manifest' ? real : undefined) } },
    textures: { exists: (k: string) => tex.has(k), remove: (k: string) => tex.delete(k) },
    anims: { remove: () => {} },
    load: { atlas: (k: string) => tex.add(k) },
  };
  return { scene: scene as never, tex };
}
const LATE = /^((assassin|alchemist|beastmaster)_|beasts|fx_beastmaster)/;

describe('K-260101-189 · cảnh không chờ hình nghề thêm sau', () => {
  for (const art of ['assassin_f', 'alchemist_m_sua', 'beastmaster_f_bo']) {
    it(`${art} chưa tải: xếp Hộ Vệ cùng giới, không xếp tờ nghề muộn`, () => {
      const { scene, tex } = fakeScene();
      queueSceneHeroes(scene, [art], null);
      const g = art.includes('_f') ? 'guardian_f' : 'guardian_m';
      expect([...tex].filter((k) => LATE.test(k))).toEqual([]);
      expect([...tex].some((k) => k.startsWith(g))).toBe(true);
      // Trang chiêu của đúng nghề vẫn nạp (không thuộc phần tải muộn).
      const cls = art.split('_')[0]!;
      for (const c of real.clips) if (c.atlas.startsWith('fx_skills') && c.key.includes(`.kit_${cls}_`)) expect(tex.has(c.atlas), c.key).toBe(true);
    });
  }

  it('nghề cũ: xếp như trước', () => {
    const { scene, tex } = fakeScene();
    queueSceneHeroes(scene, ['mage_f'], null);
    expect([...tex].some((k) => k.startsWith('mage_f'))).toBe(true);
    expect([...tex].some((k) => k.startsWith('guardian'))).toBe(false);
  });
});
