// S97-20 C9 · AC-097G-6-5, 6-6, 6-7, AC-092-17-3, 17-8: clip cỗ máy tầng 4 của 6 Lối. `t4Live` chỉ bật trong test.
import { readFileSync, readdirSync } from 'node:fs';
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { storyFlag } from '@/domain/story/story';
import { talentFlag, talentTreeOf } from '@/domain/character/talents';
import { engineClipOf, engineClipRadius, EngineParticleBudget, ENGINE_PARTICLE_CAP, engineStyleOf, tierFx } from './engineFx';

const make = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const on = make(true);
const off = make(false);
const clips = (JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as { clips: { key: string; loop: boolean; frames: string[] }[] }).clips;
const clipOf = (id: string) => clips.find((c) => /^fx_(skills|skills_ranger|weapons)$/.test(c.key.split('.')[0]!) && c.key.split('.')[1] === id);
const LANES = (['guardian', 'mage', 'ranger'] as const).flatMap((c) => talentTreeOf(on, c)!.branches.filter((b) => b.laneId).map((b) => [c, b.laneId!] as const));
/** Cờ đủ T4 của một Lối: mọi nút + TL 10..40 + đang chọn Lối đó. */
const flagsOf = (c: ClassId, lane: string): Record<string, true> => {
  const nodes = talentTreeOf(on, c)!.branches.find((b) => b.laneId === lane)!.nodes.filter((n) => !n.auto && n.tier > 0);
  return Object.fromEntries([...[10, 20, 30, 40].map((m) => storyFlag(`TL-${c}-${m}`)), talentFlag(c, `${lane}.t0`), ...nodes.map((n) => talentFlag(c, n.id))].map((k) => [k, true as const]));
};

describe('clip cỗ máy T4 (C9)', () => {
  it('đủ 6 Lối', () => expect(LANES).toHaveLength(6));

  it.each(LANES)('%s · %s: T4 có clip thật của hệ, phát một lần, khác và to hơn hẳn T3; cờ tắt vẫn là clip T3', (c, lane) => {
    const st = engineStyleOf(on, c, flagsOf(c, lane))!;
    expect(st.tier).toBe(4);
    const el = on.engines.elementStyles[on.engines.lanes.find((l) => l.id === lane)!.element]!;
    const id = engineClipOf(st);
    expect(id.startsWith(`${el.fxPrefix}50`)).toBe(true);
    const clip = clipOf(id);
    expect(clip, id).toBeDefined();
    expect(clip!.frames.length).toBeGreaterThanOrEqual(6);
    expect(clip!.loop, 'clip lặp không bao giờ tự xoá').toBe(false);
    const t3 = engineStyleOf(off, c, flagsOf(c, lane))!;
    expect(t3.tier).toBe(3);
    expect(engineClipOf(t3)).toBe(`${el.fxPrefix}40`);
    expect(engineClipRadius(4) / engineClipRadius(3)).toBeGreaterThanOrEqual(1.5);
  });

  it('T0..T3 giữ nguyên clip và cỡ đang chạy', () => {
    expect([0, 1, 2, 3].map((tier) => engineClipOf({ fxPrefix: 'kit_guardian_kim_', tier }))).toEqual([10, 20, 30, 40].map((n) => `kit_guardian_kim_${n}`));
    expect([0, 1, 2, 3].map(engineClipRadius)).toEqual([20, 28, 36, 44]);
  });

  it('K-251231-787: Sét T0 dùng tia sét riêng (một lần), chiêu Sét của bé không đổi', () => {
    expect(engineClipOf({ fxPrefix: 'kit_mage_set_', tier: 0 })).toBe('kit_mage_set_10_engine');
    expect(clipOf('kit_mage_set_10_engine')).toMatchObject({ loop: false });
    expect(engineClipOf({ fxPrefix: 'kit_mage_set_', tier: 1 })).toBe('kit_mage_set_20');
  });

  it('clip T4 hệ Kim màu cyan = elementStyles.kim, không vàng', () => {
    const dir = 'art/sprites/fx_weapons/kit_guardian_kim_50_engine_side';
    const svg = readdirSync(dir).map((f) => readFileSync(`${dir}/${f}`, 'utf8').toUpperCase()).join('');
    expect(svg).toContain(on.engines.elementStyles['kim']!.colors[0]!.toUpperCase());
    expect(svg).not.toMatch(/#FFD23F|#FFF2B0|#FFB627/);
  });

  it('AC-097G-6-7 · 40 đòn T4 một khung: ≤ 60 hạt, ≤ 3 clip; T4 to và sáng nhất', () => {
    const b = new EngineParticleBudget();
    const draws = Array.from({ length: 40 }, () => b.take(tierFx(4).particles));
    expect(draws.reduce((x, y) => x + y, 0)).toBeLessThanOrEqual(ENGINE_PARTICLE_CAP);
    expect(draws.filter((n) => n > 0).length).toBeLessThanOrEqual(3);
    for (const t of [0, 1, 2, 3]) {
      expect(tierFx(4).size).toBeGreaterThan(tierFx(t).size);
      expect(tierFx(4).glow).toBeGreaterThan(tierFx(t).glow);
    }
  });
});
