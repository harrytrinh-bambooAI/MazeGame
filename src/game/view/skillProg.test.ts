import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { ENGINE_PARTICLE_CAP } from './engineFx';
import { kitFxOf, planProg, planTier, splitBurst } from './skillProg';

const content = getContent();
const cfg = content.skillFx;
const AX = ['size', 'hat', 'bright', 'hot', 'ms'] as const;

describe('FX-PROGRESSION-094 · chiêu mạnh dần theo mốc', () => {
  it('dữ liệu thật: 11 hệ (thêm Ám, Độc dược, Y dược, Sinh Vật) × 4 bước = 44, mỗi bước tăng ≥ 2 trục, không giảm trục nào (0/28 vi phạm)', () => {
    let steps = 0;
    const bad: string[] = [];
    for (const [e, el] of Object.entries(cfg.elements))
      for (let i = 1; i < 5; i++) {
        steps++;
        const a = el.rows[i - 1]!;
        const b = el.rows[i]!;
        const up = AX.filter((x) => b[x] > a[x]).length;
        const down = AX.filter((x) => b[x] < a[x]);
        if (up < 2 || down.length) bad.push(`${e}${b.level}`);
      }
    expect(steps).toBe(44);
    expect(bad).toEqual([]);
  });
  it('trần: thời gian ≤ 700 ms, hạt ≤ trần cỗ máy 60', () => {
    for (const el of Object.values(cfg.elements))
      for (const r of el.rows) {
        expect(r.ms).toBeLessThanOrEqual(700);
        expect(r.hat).toBeLessThanOrEqual(ENGINE_PARTICLE_CAP);
      }
  });
  it('sàn mốc: cỡ 96/128/176/240/320, hạt 8/12/18/24/32, sáng 75…125, lõi 3…16 %, thời gian 300…550', () => {
    const floor = { size: [96, 128, 176, 240, 320], hat: [8, 12, 18, 24, 32], bright: [75, 85, 95, 110, 125], hot: [3, 5, 8, 12, 16], ms: [300, 350, 400, 450, 550] };
    for (const el of Object.values(cfg.elements))
      el.rows.forEach((r, i) => {
        for (const k of AX) expect(r[k], `${k} mốc ${r.level}`).toBeGreaterThanOrEqual(floor[k][i]!);
      });
  });
  it('kitFxOf: 30 ô Sát Thủ (hệ Ám / Gió, 3 vũ khí) đều nhận đúng hệ + mốc (S96-10)', () => {
    for (const [k, el, lv] of [['am', 'am', 10], ['gio', 'gio', 20], ['am', 'am', 50], ['gio', 'gio', 40]] as const)
      for (const suf of ['', '_shuriken', '_claw']) expect(kitFxOf(`kit_assassin_${k}_${lv}${suf}`)).toEqual({ element: el, level: lv });
  });
  it('Dược Sĩ: 30 ô (hệ Độc dược / Y dược, 3 vũ khí) nhận đúng hệ + mốc và có kế hoạch vẽ (K-251231-679, luật 14)', () => {
    for (const k of ['doc', 'yduoc'])
      for (const lv of [10, 20, 30, 40, 50])
        for (const suf of ['', '_cauldron', '_bubbler']) {
          const id = `kit_alchemist_${k}_${lv}${suf}`;
          expect(kitFxOf(id), id).toEqual({ element: k, level: lv });
          expect(planProg(cfg, id, false), id).not.toBeNull();
        }
  });
  it('kitFxOf: nhận chiêu chính, biến thể vũ khí, _hit; bỏ _counter / _wrap / clip không phải kit', () => {
    expect(kitFxOf('kit_ranger_thucvat_40')).toEqual({ element: 'thucvat', level: 40 });
    expect(kitFxOf('kit_guardian_kim_30_hammer')).toEqual({ element: 'kim', level: 30 });
    expect(kitFxOf('kit_mage_set_20_scepter_v1_hit')).toEqual({ element: 'set', level: 20 });
    expect(kitFxOf('kit_guardian_kim_10_counter')).toBeNull();
    expect(kitFxOf('kit_ranger_thucvat_30_wrap')).toBeNull();
    expect(kitFxOf('fireball_1_v')).toBeNull();
  });
  it('mọi chiêu mốc + biến thể trong classKit đều có kế hoạch vẽ', () => {
    // Gọi Thú: hình hiệu ứng chiêu (KIT_FX_RE) là GT-9 — bỏ bộ lọc ở đó.
    const all = [...content.classKit.skills, ...content.classKit.weaponSkills].filter((s) => s.classId !== 'beastmaster');
    expect(all.length).toBeGreaterThanOrEqual(112);
    for (const s of all) expect(planProg(cfg, s.id, false), s.id).not.toBeNull();
  });
  it('planProg: hạt = bảng; giảm chuyển động bỏ hạt + đuôi mờ, giữ vòng + lớp sáng', () => {
    const p = planProg(cfg, 'kit_ranger_thucvat_30', false)!;
    expect(p.burst.reduce((a, b) => a + b.n, 0)).toBe(18);
    expect(p.ringD).toBe(338);
    expect(p.tailMs).toBe(30);
    const r = planProg(cfg, 'kit_ranger_thucvat_30', true)!;
    expect(r.burst).toEqual([]);
    expect(r.tailMs).toBe(0);
    expect([r.ringD, r.glow]).toEqual([338, 0.45]);
    expect(planProg(cfg, 'kit_guardian_kim_40', false)!.ringD).toBe(0); // clip đã đủ cỡ
    const ice = planProg(cfg, 'kit_mage_bang_50', false)!; // lõi 56 % bị chặn ở 16 % diện tích vòng → bán kính ≤ 1/2 vòng
    expect(ice.coreR).toBeLessThanOrEqual(ice.ringD / 4 + 0.01);
  });
  it('splitBurst chia đều theo bậc màu, tổng giữ nguyên', () => {
    expect(splitBurst(32, [1, 2, 3, 4, 5]).reduce((a, b) => a + b.n, 0)).toBe(32);
    expect(splitBurst(8, [1])).toEqual([{ color: 1, n: 8 }]);
    expect(splitBurst(0, [1])).toEqual([]);
  });
  it('thang tầng Lối: mỗi tầng tăng ≥ 2 trục và thêm 1 chi tiết (icon, vòng, lõi, vòng đôi); màu phụ từ T2', () => {
    const lane = { color2: '#ffd23f', shape: 'out' as const };
    const t = [0, 1, 2, 3, 4].map((i) => planTier(cfg, i, 'kim', lane));
    for (let i = 1; i < 5; i++) {
      const up = (['size', 'glow', 'particles'] as const).filter((k) => t[i]![k] > t[i - 1]![k]).length;
      expect(up, `T${i}`).toBeGreaterThanOrEqual(2);
    }
    expect(t.map((x) => x.icon)).toEqual([false, true, true, true, true]);
    expect(t.map((x) => x.rings)).toEqual([0, 0, 1, 1, 2]);
    expect(t.map((x) => x.core)).toEqual([false, false, false, true, true]);
    expect(t.map((x) => x.color2 !== null)).toEqual([false, false, true, true, true]);
    expect(t[4]!.particles).toBeLessThanOrEqual(ENGINE_PARTICLE_CAP);
    expect(t[1]!.size / t[0]!.size).toBeCloseTo(1.31, 2); // T0 → T1: cỡ +31 %
  });
  it('2 Lối cùng hệ khác nhau: màu phụ, icon, hình dạng (Kim, Thực vật); đủ 6 Lối có dữ liệu fx', () => {
    const lane = (id: string) => content.engines.lanes.find((l) => l.id === id)!.fx!;
    expect(content.engines.lanes.every((l) => l.fx)).toBe(true);
    expect([lane('khien_day_len'), lane('giao_xuyen_nay')]).toEqual([
      { color2: '#ffffff', icon: '🛡', shape: 'in' },
      { color2: '#ffd23f', icon: '⚔️', shape: 'out' },
    ]);
    expect([lane('dau_chong'), lane('ha_mot_no_nhieu')]).toEqual([
      { color2: '#f4ffd0', icon: '🌿🎯', shape: 'in' },
      { color2: '#ffb627', icon: '🌿💥', shape: 'out' },
    ]);
  });
});
