// PD-455 · 3 hình Art M4 (Hiệp Sĩ Máy làng, Long Vuốt Thép, cầu trăng): atlas thật có trong manifest + view chọn atlas thật, thiếu thì dự phòng.
import { readFileSync } from 'node:fs';
import { CLAW_CROUCH_FRAMES } from '@/sim/enemies/castle';
import { CASTLE_FX, enemyAtlas, enemyLook, moonOrbClip } from './castleFx';

type Clip = { key: string; atlas: string; frames: string[]; loop: boolean };
const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as {
  atlases: { key: string; group: string }[];
  clips: Clip[];
  bundles: Record<string, string[]>;
};
const clip = (k: string) => manifest.clips.find((c) => c.key === k);

describe('PD-455 · atlas trong manifest', () => {
  it('npc_knight: idle/talk hướng down, bundle core như NPC làng khác', () => {
    expect(clip('npc_knight.idle.down')?.frames).toHaveLength(4);
    expect(clip('npc_knight.talk.down')?.frames).toHaveLength(4);
    expect(manifest.bundles['core']).toContain('npc_knight');
  });

  it('creep_long_vuot: đủ clip quái + nhún 4 khung (= CLAW_CROUCH_FRAMES) + quay đầu, bundle Lâu Đài', () => {
    for (const c of ['idle', 'move', 'telegraph', 'attack', 'hurt', 'turn'])
      for (const f of ['down', 'side', 'up']) expect(clip(`creep_long_vuot.${c}.${f}`), `${c}.${f}`).toBeDefined();
    expect(clip('creep_long_vuot.defeat.down')).toBeDefined();
    expect(clip('creep_long_vuot.transform.down')).toBeDefined();
    expect(clip('creep_long_vuot.telegraph.side')!.frames).toHaveLength(CLAW_CROUCH_FRAMES);
    expect(clip('creep_long_vuot.telegraph.side')!.loop).toBe(false);
    expect(manifest.bundles['sun_moon_castle']).toContain('creep_long_vuot');
  });

  it('cầu trăng: clip ngày + đêm trong fx_enemies (core), lặp', () => {
    for (const fx of ['moon_orb', 'moon_orb_night']) {
      const c = clip(moonOrbClip(fx));
      expect(c?.atlas).toBe('fx_enemies');
      expect(c?.loop).toBe(true);
      expect(c!.frames.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('PD-455 · chọn atlas + dự phòng', () => {
  const def = { id: 'long_vuot', atlas: 'creep_long_giap' };
  it('có atlas riêng creep_long_vuot → dùng; thiếu → atlas mượn trong dữ liệu', () => {
    expect(enemyAtlas(def, (k) => k === 'creep_long_vuot')).toBe('creep_long_vuot');
    expect(enemyAtlas(def, (k) => k === 'creep_long_vuot-0')).toBe('creep_long_vuot');
    expect(enemyAtlas(def, () => false)).toBe('creep_long_giap');
    expect(enemyAtlas({ id: 'long_giap', atlas: 'creep_long_giap' }, () => true)).toBe('creep_long_giap');
    expect(enemyAtlas({ id: 'x', atlas: null }, () => false)).toBeNull();
  });
  it('có atlas riêng → không tô/không vẽ vuốt đồ họa; dự phòng giữ thép xanh + vuốt', () => {
    expect(enemyLook('long_vuot', true)).toBeNull();
    expect(enemyLook('long_vuot', false)).toEqual({ tint: CASTLE_FX.clawTint, claws: true });
  });
});
