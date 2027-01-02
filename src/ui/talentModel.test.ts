import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { ringModel, talentModel } from './talentModel';
import { talentFlag, talentLaneDesc } from '@/domain/character/talents';

const content = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const live = <T>(f: () => T): T => f();

describe('talentModel (US-091-12)', () => {
  it('cờ tắt → không có tab (null)', () => {
    expect(talentModel(off, { classId: 'guardian', level: 50, flags: {} })).toBeNull();
  });
  it('AC-091-12-1/8 + AC-092-4: mỗi nghề 2 Lối (một đang chọn), câu mô tả 6–10 chữ', () => {
    live(() => {
      for (const classId of ['guardian', 'mage', 'ranger'] as const) {
        const v = talentModel(content, { classId, level: 1, flags: {} })!;
        expect(v.lanes.map((l) => l.chosen)).toEqual([true, false]);
        const words = v.desc.trim().split(/\s+/).length;
        expect(words).toBeGreaterThanOrEqual(6);
        expect(words).toBeLessThanOrEqual(10);
      }
    });
  });
  it('US-092-4: xem Lối kia — Lối đang xem đổi, Lối đang chọn không đổi; Lối lạ → Lối đang chọn', () => {
    const flags = { 'story:TL-guardian-10': true } as const;
    const a = talentModel(content, { classId: 'guardian', level: 10, flags });
    const b = talentModel(content, { classId: 'guardian', level: 10, flags }, 'giao_xuyen_nay')!;
    expect([a!.laneId, a!.chosen, b.laneId, b.chosen]).toEqual(['khien_day_len', true, 'giao_xuyen_nay', false]);
    expect(b.lanes.find((l) => l.chosen)?.laneId).toBe('khien_day_len');
    expect(talentModel(content, { classId: 'guardian', level: 10, flags }, 'khong_co')!.laneId).toBe('khien_day_len');
  });
  it('US-092-4: đổi Lối chọn (cờ T0) thì Lối đang chọn đổi chỗ, ở cả Pháp sư và Xạ thủ', () => {
    for (const [classId, lane, other] of [['guardian', 'khien_day_len', 'giao_xuyen_nay'], ['mage', 'set_nhay', 'phep_kich_phep'], ['ranger', 'dau_chong', 'ha_mot_no_nhieu']] as const) {
      const a = talentModel(content, { classId, level: 40, flags: {} })!;
      expect([a.laneId, a.chosen]).toEqual([lane, true]);
      const swapped = talentModel(content, { classId, level: 40, flags: { [`tal:${classId}:${other}.t0`]: true } })!;
      expect([swapped.laneId, swapped.chosen, swapped.tiers[0]!.state]).toEqual([other, true, 'owned']);
    }
  });
  it('FC-091-12-10: mã tab / Thử Luyện không có giá tiền, may rủi, streak, xếp hạng, ô nhập chữ', () => {
    const src = ['talentTab.tsx', 'talentModel.ts', 'tierUnlocked.tsx'].map((f) => readFileSync(new URL(`./${f}`, import.meta.url), 'utf8')).join('\n').toLowerCase();
    for (const bad of ['<input', '<textarea', 'streak', 'điểm danh', 'xếp hạng', 'hộp quà', 'nạp tiền', 'mua điểm', 'gacha']) expect(src, bad).not.toContain(bad);
  });
});

// S97-20 C8 · AC-097G-5-9: nút T4 của Lối đang chạy trên cây vòng; t4Live tắt thì không có.
describe('ringModel · nút T4 (AC-097G-5-9)', () => {
  const t4off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
  const lanes = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' } as const;
  const flags = (c: string, marks: number[], nodes: string[] = []): Record<string, true> =>
    Object.fromEntries([...marks.map((m) => `story:TL-${c}-${m}`), ...nodes.map((n) => `tal:${c}:${n}`)].map((k) => [k, true as const]));
  it.each(['guardian', 'mage', 'ranger'] as const)('%s: đủ cấp + Thử Lòng + T3 theo nút → đã mở; thiếu từng điều kiện → đúng lý do', (c) => {
    const all = [10, 20, 30, 40];
    const nodes = ['loi1.1', 'loi1.2'];
    const t4 = (level: number, f: Record<string, true>) => ringModel(content, { classId: c, level, flags: f })!.t4!;
    expect(t4(40, flags(c, all, nodes))).toMatchObject({ laneId: lanes[c], state: 'owned', lvl: 40, trialDone: true, nodesOk: true });
    expect(t4(39, flags(c, all, nodes))).toMatchObject({ state: 'level' });
    expect(t4(40, flags(c, [10, 20, 30], nodes))).toMatchObject({ state: 'quest', trialDone: false, nodesOk: true });
    expect(t4(40, flags(c, all))).toMatchObject({ state: 'prev', trialDone: true, nodesOk: false });
    expect(t4(40, flags(c, all, nodes)).trial).toMatch(/^Thử /);
  });
  it('t4Live tắt → ô t4 khoá «soon» (US-103-PHAN-KHOA L6); nghề không có Lối T4 (Sát Thủ, Dược Sĩ) → không có t4', () => {
    expect(ringModel(t4off, { classId: 'mage', level: 40, flags: flags('mage', [10, 20, 30, 40], ['loi1.1', 'loi1.2']) })!.t4).toMatchObject({ state: 'soon' });
    for (const classId of ['assassin', 'alchemist'] as const) expect(ringModel(content, { classId, level: 40, flags: {} })?.t4).toBeUndefined();
  });
});

describe('mô tả Lối theo tầng đang có (K-260101-431)', () => {
  const flags = (t: number) => Object.fromEntries(Array.from({ length: t + 1 }, (_, i) => [talentFlag('mage', `phep_kich_phep.t${i}`), true as const]));
  it('Lối Phép: tầng 0 cứ 3 lần, tầng 3 cứ 2 lần; Lối khác giữ mô tả cũ', () => {
    expect(talentLaneDesc(content, 'mage', 'phep_kich_phep', {})).toBe('Cứ 3 lần tung chiêu, phép kia tự bắn');
    expect(talentLaneDesc(content, 'mage', 'phep_kich_phep', flags(3))).toBe('Cứ 2 lần tung chiêu, phép kia tự bắn');
    expect(talentLaneDesc(content, 'mage', 'set_nhay', {})).toBe(content.engines.lanes.find((l) => l.id === 'set_nhay')!.desc);
  });
});
