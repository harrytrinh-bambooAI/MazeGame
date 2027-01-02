// 1.0.3 #15 (US-103-BAT-HE AC-103E-1-2..1-4, TECH-103-HE 3.1): hai vòng khắc chế, hệ của 22 quái, hệ của chiêu suy từ dòng / Lối.
import { describe, expect, it } from 'vitest';
import { buildContent, ContentError, getContent, RAW_CONTENT } from '@/content';

const content = getContent();
const RINGS = [['lua', 'tho', 'kim', 'bang', 'thucvat'], ['gio', 'doc', 'sinhvat', 'am', 'set']];
const combat = RAW_CONTENT.combat as { elements: Record<string, unknown> };
const withRings = (cycles: string[][]) => buildContent({ ...RAW_CONTENT, combat: { ...combat, elements: { ...combat.elements, cycles } } });

/** Bảng 3.1 của US (PD-1082). */
const ENEMY = {
  moss_wolf: 'sinhvat', leaf_beetle: 'thucvat', leaf_pangolin: 'kim',
  golem_dam: 'tho', tinh_the: 'kim', golem_khien: 'tho', tru_cong_huong: 'set', golem_thach_anh: 'am',
  nam_dam: 'doc', nam_den: 'lua', nam_bao_tu: 'thucvat', nam_lao: 'bang',
  linh_cot: 'kim', phao_banh_rang: 'kim', linh_khien: 'tho', tho_van_oc: 'set', linh_chot_bua: 'lua',
  long_giap: 'lua', long_phun: 'bang', long_vuot: 'kim', long_khien: 'tho', xa_long: 'set',
};

describe('hai vòng khắc chế', () => {
  it('đúng thứ tự, Y dược đứng ngoài', () => {
    expect(content.combat.elements!.cycles).toEqual(RINGS);
  });

  it.each([
    ['một hệ nằm hai vòng', [RINGS[0]!, ['gio', 'doc', 'sinhvat', 'am', 'lua']]],
    ['một hệ lặp trong vòng', [['lua', 'lua', 'kim', 'bang', 'thucvat'], RINGS[1]!]],
    ['có Y dược', [RINGS[0]!, ['gio', 'doc', 'sinhvat', 'am', 'yduoc']]],
    ['vòng thiếu hệ', [RINGS[0]!, ['gio', 'doc', 'sinhvat', 'am']]],
    ['chỉ một vòng', [RINGS[0]!]],
  ] as const)('%s → nạp lỗi', (_n, cycles) => {
    expect(() => withRings(cycles.map((c) => [...c]))).toThrow(ContentError);
  });

  it('quái mang hệ lạ → nạp lỗi', () => {
    const enemies = (RAW_CONTENT.enemies as object[]).map((e, i) => (i ? e : { ...e, element: 'nuoc' }));
    expect(() => buildContent({ ...RAW_CONTENT, enemies })).toThrow(/hệ lạ nuoc/);
  });
});

describe('hệ của quái', () => {
  it('22 / 22 quái đúng bảng', () => {
    expect(Object.fromEntries([...content.enemies.values()].map((e) => [e.id, e.element]))).toEqual(ENEMY);
  });
});

describe('hệ của chiêu', () => {
  const kit = [...content.classKit.skills, ...content.classKit.weaponSkills];

  it('chiêu mốc sáu nghề (cả bản theo vũ khí): hệ = dòng; Y dược không có', () => {
    expect(new Set(kit.map((s) => s.classId)).size).toBe(6);
    for (const s of kit) expect(s.element, s.id).toBe(s.line === 'yduoc' ? undefined : s.line);
    for (const s of kit) if (s.element) expect(RINGS.flat(), s.id).toContain(s.element);
  });

  it('chiêu T4 lấy hệ của Lối', () => {
    for (const l of content.engines.lanes) expect(l.tiers[4]!.skill!.element, l.id).toBe(l.element);
  });

  it('chiêu gốc / nhập môn không hệ', () => {
    for (const s of content.skills.values()) expect(s.element, s.id).toBeUndefined();
  });
});
