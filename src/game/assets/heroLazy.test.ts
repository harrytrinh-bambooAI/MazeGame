// K-831 (S98-30 / DN-0): hình nghề ẩn (Sát Thủ, Dược Sĩ) chỉ nạp khi trong màn có bé cần tới.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AssetManifest } from '@/assets/types';
import { vi } from 'vitest';
import { ghostRivals } from '@/app/raceStore';
import { queueBundle, queueHeroAtlases } from './AssetLoader';

vi.mock('../config', () => ({ RES: 2 }));

const real = JSON.parse(readFileSync(join(process.cwd(), 'public/assets/manifest.json'), 'utf8')) as AssetManifest;

function fakeScene(manifest: AssetManifest = real) {
  const tex = new Set<string>();
  const scene = {
    cache: { json: { get: (k: string) => (k === 'asset-manifest' ? manifest : undefined) } },
    textures: { exists: (k: string) => tex.has(k), remove: (k: string) => tex.delete(k) },
    anims: { remove: () => {} },
    load: { atlas: (k: string) => tex.add(k) },
  };
  return { scene: scene as never, tex };
}
const hidden = (tex: Set<string>) => [...tex].filter((k) => /^((assassin|alchemist|beastmaster)_|beasts)/.test(k)).sort();
const pages = (group: string) => real.atlases.filter((a) => (a.group ?? a.key) === group).map((a) => a.key).sort();

const cls4 = (me: string) => me.startsWith('beastmaster_');

describe('K-831 · hình nghề ẩn chỉ nạp khi cần', () => {
  it('mở game (bundle core) không nạp hình Sát Thủ, Dược Sĩ', () => {
    const { scene, tex } = fakeScene();
    queueBundle(scene, 'core');
    expect(hidden(tex)).toEqual([]);
    expect(tex.has('icons_portraits')).toBe(true);
    expect(pages('beasts').length).toBeGreaterThan(0); // S99-04: có trong manifest mà bé nghề khác không phải tải
  });

  it('bé Hộ Vệ / Xạ Thủ / Pháp Sư vào màn: không nạp hình nghề ẩn', () => {
    for (const me of ['guardian_m', 'ranger_f', 'mage_m']) {
      const { scene, tex } = fakeScene();
      queueBundle(scene, 'core');
      queueHeroAtlases(scene, [me], 'fox');
      expect(hidden(tex), me).toEqual([]);
      expect(pages(me).every((k) => tex.has(k)), me).toBe(true);
    }
  });

  it('bé Sát Thủ / Dược Sĩ: đủ trang hình của mình (không kèm nghề ẩn kia) và đủ trang chiêu có clip nghề mình', () => {
    for (const me of ['assassin_m', 'assassin_f', 'alchemist_m', 'alchemist_f', 'beastmaster_m', 'beastmaster_f']) {
      const { scene, tex } = fakeScene();
      queueHeroAtlases(scene, [me]);
      // GT-8: bé Gọi Thú kèm atlas hình thú `beasts`.
      expect(hidden(tex), me).toEqual([...pages(me), ...(cls4(me) ? pages('beasts') : [])].sort());
      const cls = me.slice(0, -2);
      for (const c of real.clips) if (c.atlas.startsWith('fx_skills') && c.key.includes(`.kit_${cls}_`)) expect(tex.has(c.atlas), c.key).toBe(true);
    }
  });

  it('trang fx_skills chỉ có chiêu Sát Thủ: bé Hộ Vệ không nạp, bé Sát Thủ nạp', () => {
    const m: AssetManifest = {
      ...real,
      atlases: [...real.atlases, { ...real.atlases.find((a) => a.key === 'fx_skills-0')!, key: 'fx_skills-99' }],
      bundles: { ...real.bundles, core: [...real.bundles.core!, 'fx_skills-99'] },
      clips: [...real.clips, { ...real.clips.find((c) => c.atlas === 'fx_skills-0')!, key: 'fx_skills.kit_assassin_gio_10.side', atlas: 'fx_skills-99' }],
    };
    const g = fakeScene(m);
    queueHeroAtlases(g.scene, ['guardian_m']);
    expect(g.tex.has('fx_skills-99')).toBe(false);
    const a = fakeScene(m);
    queueHeroAtlases(a.scene, ['assassin_m']);
    expect(a.tex.has('fx_skills-99')).toBe(true);
  });

  it('S99-05: icon và hiệu ứng riêng của Người Gọi Thú: 5 nghề cũ không nạp, bé Gọi Thú nạp đủ', () => {
    const own = real.atlases.map((a) => a.key).filter((k) => /^(fx|icons_skills|icons_items)_beastmaster(-\d+)?$/.test(k));
    expect(own).toEqual(expect.arrayContaining(['icons_items_beastmaster', 'icons_skills_beastmaster']));
    for (const me of ['guardian_m', 'mage_f', 'ranger_m', 'assassin_f', 'alchemist_m']) {
      const { scene, tex } = fakeScene();
      queueBundle(scene, 'core');
      queueHeroAtlases(scene, [me]);
      expect(own.filter((k) => tex.has(k)), me).toEqual([]);
      expect(tex.has('icons_skills') && tex.has('icons_items'), me).toBe(true);
    }
    const b = fakeScene();
    queueHeroAtlases(b.scene, ['beastmaster_f']);
    expect(own.every((k) => b.tex.has(k))).toBe(true);
  });

  it('nạp bù giữa ván (keep): thêm hình của bạn mà không trả hình đang có', () => {
    const { scene, tex } = fakeScene();
    queueHeroAtlases(scene, ['guardian_m'], 'fox');
    const before = [...tex];
    queueHeroAtlases(scene, ['assassin_f'], null, true);
    expect(before.every((k) => tex.has(k))).toBe(true);
    expect(hidden(tex)).toEqual(pages('assassin_f'));
  });

  it('đua: danh sách bóng ma dùng để nạp hình trùng với bóng được vẽ (bỏ bé đã xoá, đủ 3 khi mình chưa có bóng)', () => {
    const r = (ms: number, cls: string) => ({ ms, cls, ghost: [1] });
    const records = { del: r(1, 'mage'), a: r(2, 'ranger'), b: r(3, 'guardian'), c: r(4, 'assassin') };
    const alive = new Set(['me', 'a', 'b', 'c']);
    expect(ghostRivals(records, 'me', alive, 3).map((x) => x.cls)).toEqual(['ranger', 'guardian', 'assassin']);
    expect(ghostRivals({ ...records, me: r(9, 'mage') }, 'me', alive, 3).map((x) => x.cls)).toEqual(['ranger', 'guardian']);
  });
});
