import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { buildContent, getContent, RAW_CONTENT, setContentOverrides, tryContentOverrides, type RawContent } from './index';
import { applyOverrides, mergeValue, OverrideError } from './overrides';

const raw = RAW_CONTENT;
const skills = () => raw.skills as { id: string; name: string; params: Record<string, unknown> }[];

afterEach(() => {
  setContentOverrides(); // về dữ liệu gốc
});

describe('mergeValue / applyOverrides', () => {
  it('gộp mảng theo id, chỉ đổi trường được ghi', () => {
    const out = applyOverrides(raw, { skills: [{ id: 'star_shield_intro', manaCost: 1 }] });
    const list = out.skills as { id: string; manaCost: number; name: string }[];
    const sk = list.find((s) => s.id === 'star_shield_intro')!;
    expect(sk.manaCost).toBe(1);
    expect(sk.name).toBe(skills().find((s) => s.id === 'star_shield_intro')!.name);
    expect(list).toHaveLength(skills().length);
    // Không sửa dữ liệu gốc.
    expect((raw.skills as { manaCost: number }[]).find((s) => (s as unknown as { id: string }).id === 'star_shield_intro')!.manaCost).not.toBe(1);
  });

  it('id mới được thêm vào cuối', () => {
    const out = mergeValue([{ id: 'a', v: 1 }], [{ id: 'b', v: 2 }], 'x') as { id: string }[];
    expect(out.map((x) => x.id)).toEqual(['a', 'b']);
  });

  it('gộp sâu params lồng nhau', () => {
    const out = applyOverrides(raw, { skills: [{ id: 'star_shield_intro', params: { durationMs: 9999 } }] });
    const sk = (out.skills as ReturnType<typeof skills>).find((s) => s.id === 'star_shield_intro')!;
    expect(sk.params['durationMs']).toBe(9999);
    expect(sk.params['frontArcDeg']).toBe(170);
  });

  it('mảng không có id bị thay toàn bộ; khóa "_" cấp cao bị bỏ qua', () => {
    const out = mergeValue({ a: [1, 2, 3], b: 1 }, { a: [9] }, '') as { a: number[]; b: number };
    expect(out).toEqual({ a: [9], b: 1 });
    expect(() => applyOverrides(raw, { _huong_dan: 'x', _vi_du: { skills: [] } })).not.toThrow();
  });

  it('_remove xóa phần tử; chặn khi còn được tham chiếu; tên file sai báo lỗi', () => {
    expect(mergeValue([{ id: 'a' }, { id: 'b' }], [{ id: 'a', _remove: true }], 'x')).toEqual([{ id: 'b' }]);
    expect(() => applyOverrides(raw, { regions: [{ id: 'forest', _remove: true }] })).toThrow(OverrideError);
    expect(() => applyOverrides(raw, { skill: [] })).toThrow(/Không có file dữ liệu "skill"/);
  });
});

describe('getContent với ghi đè', () => {
  it('ghi đè đổi giá trị getContent(): tên kỹ năng, đường cong EXP, máu quái', () => {
    const r = setContentOverrides({
      skills: [{ id: 'star_shield_intro', name: 'Khiên Thử' }],
      progression: { expCurve: { a: 10 } },
      enemies: [{ id: 'moss_wolf', hp: { base: 5 } }],
    });
    expect(r.error).toBeNull();
    expect(r.files.sort()).toEqual(['enemies', 'progression', 'skills']);
    const c = getContent();
    expect(c.skills.get('star_shield_intro')!.name).toBe('Khiên Thử');
    expect(c.progression.expCurve).toEqual({ a: 10, b: 40, c: 10 });
    expect(c.enemies.get('moss_wolf')!.hp).toEqual({ base: 5, perLevel: 9 });
  });

  it('các lớp áp lần lượt: lớp sau thắng', () => {
    setContentOverrides({ combat: { trap: { damagePctMaxHp: 0.05 } } }, { combat: { trap: { damagePctMaxHp: 0.01 } } });
    expect(getContent().combat.trap.damagePctMaxHp).toBe(0.01);
  });

  it('ghi đè chữ nhiệm vụ cốt truyện (story.quests theo id)', () => {
    // Tên NPC: nguồn là npcs.json (theo mã làng `hai` ↔ người nói `lam`), story.npcs lấy theo.
    setContentOverrides({ story: { quests: [{ id: 'MQ01-01', title: 'Tên mới', minLevel: 1 }] }, npcs: [{ id: 'hai', name: 'Bác Lâm Thử' }] });
    const c = getContent();
    expect(c.storyById.get('MQ01-01')!.title).toBe('Tên mới');
    expect(c.storyById.get('MQ01-01')!.stages.length).toBeGreaterThan(0);
    expect(c.story.npcs['lam']).toEqual({ name: 'Bác Lâm Thử', role: expect.any(String) });
    expect(c.story.quests.length).toBe((raw.story as { quests: unknown[] }).quests.length);
  });

  it('ghi đè sai → dùng dữ liệu gốc, báo lỗi có tên file, trường và id', () => {
    const r = setContentOverrides({ skills: [{ id: 'star_shield_intro', manaCost: 'nhiều' }] });
    expect(r.error).toMatch(/dữ liệu mặc định/);
    expect(r.error).toMatch(/"skills"/);
    expect(r.error).toMatch(/manaCost/);
    expect(r.error).toMatch(/id "star_shield_intro"/);
    expect(getContent().skills.get('star_shield_intro')!.manaCost).toBe(buildContent(raw).skills.get('star_shield_intro')!.manaCost);
  });

  it('lỗi kiểm chéo (validate) cũng rơi về mặc định', () => {
    const r = tryContentOverrides({ skills: [{ id: 'star_shield_intro', unlock: 'khong_co' }] });
    expect(r.error).toMatch(/mốc mở khong_co/);
  });

  it('ngày dài hơn qua combat.dayNight', () => {
    setContentOverrides({ combat: { dayNight: { dayMs: 600000 } } });
    expect(getContent().combat.dayNight!.dayMs).toBe(600000);
    expect(getContent().combat.dayNight!.nightMs).toBe(300000);
  });

  it('không có ghi đè → nội dung gốc', () => {
    const r = setContentOverrides({}, { _huong_dan: 'x' });
    expect(r.error).toBeNull();
    expect(r.files).toEqual([]);
    expect(getContent().skills.size).toBe((raw as RawContent & { skills: unknown[] }).skills.length);
  });
});

describe('public/config/overrides.json', () => {
  const shipped = JSON.parse(readFileSync(new URL('../../public/config/overrides.json', import.meta.url), 'utf8'));
  it('file đi kèm không đổi gì; ví dụ trong _vi_du hợp lệ khi chép ra ngoài', () => {
    expect(tryContentOverrides(shipped).files).toEqual([]);
    const r = tryContentOverrides(shipped._vi_du);
    expect(r.error).toBeNull();
    expect(r.content.enemies.get('moss_wolf')!.atk.base).toBe(5);
    expect(r.content.combat.dayNight!.dayMs).toBe(600000);
  });
});

describe('Docs/engineering/CONFIG.md', () => {
  it('ví dụ "làm game dễ hơn" trong tài liệu hợp lệ', () => {
    const md = readFileSync(new URL('../../Docs/engineering/CONFIG.md', import.meta.url), 'utf8');
    const block = /## 4\.[\s\S]*?```json\n([\s\S]*?)```/.exec(md)![1]!;
    const r = tryContentOverrides(JSON.parse(block));
    expect(r.error).toBeNull();
    expect(r.content.progression.skillBooks.tierCost).toEqual([1, 2]);
  });
});
