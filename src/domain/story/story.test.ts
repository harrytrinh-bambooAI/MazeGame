import { addExp } from '@/domain/character/progression';
import { bossQuestFor, isBossOnly, nextMain, openStory, storyStatus } from './story';
import { getContent } from '@/content';

const content = getContent();
const quests = content.story.quests;
const mains = quests.filter((q) => q.kind === 'main');
const sides = quests.filter((q) => q.kind === 'side');

// Bảng "EXP main giữ nguyên" của Story/01_context_phan_tap_v1_4.md
const CHAPTER_EXP = [1100, 4450, 10200, 18450, 29200, 42450, 58200, 76450, 97200, 120450];

describe('nhiệm vụ cốt truyện (Story/)', () => {
  it('đủ 40 MQ (10 chặng × 4) và 30 SQ, id duy nhất', () => {
    expect(mains).toHaveLength(40);
    expect(sides).toHaveLength(30);
    expect(new Set(quests.map((q) => q.id)).size).toBe(71); // + EP01 kết truyện
    expect(quests.filter((q) => q.kind === 'epilogue').map((q) => q.id)).toEqual(['EP01']);
    for (let ch = 1; ch <= 10; ch++) expect(mains.filter((q) => q.chapter === ch).map((q) => q.id)).toEqual([1, 2, 3, 4].map((n) => `MQ${String(ch).padStart(2, '0')}-0${n}`));
  });

  it('EXP main từng chặng khớp hồ sơ; tổng 458.150', () => {
    CHAPTER_EXP.forEach((exp, i) => expect(mains.filter((q) => q.chapter === i + 1).reduce((a, q) => a + q.exp, 0), `chặng ${i + 1}`).toBe(exp));
    expect(mains.reduce((a, q) => a + q.exp, 0)).toBe(458_150);
  });

  it('chỉ làm MQ vẫn đủ cấp cho MQ kế tiếp (sàn cấp ≤ cấp đạt được)', () => {
    let st = { level: 1, exp: 0 };
    for (const q of mains) {
      expect(st.level, `${q.id} cần cấp ${q.minLevel}`).toBeGreaterThanOrEqual(q.minLevel);
      const r = addExp(content.progression, st, q.exp);
      st = { level: r.level, exp: r.exp };
    }
    expect(st.level).toBe(50);
  });

  it('tiền đề hợp lệ, không vòng, MQ nối tuyến tính', () => {
    const seen = new Set<string>();
    for (const q of quests) {
      for (const p of q.prereq) expect(content.storyById.has(p), `${q.id} → ${p}`).toBe(true);
      expect(content.regionById.has(q.region), q.id).toBe(true);
      // Thứ tự đề cương: tiền đề luôn đứng trước (MQ) hoặc là MQ/SQ của tập trước.
      if (q.kind === 'main') for (const p of q.prereq) expect(seen.has(p), `${q.id} cần ${p} đứng trước`).toBe(true);
      seen.add(q.id);
    }
    mains.slice(1).forEach((q, i) => expect(q.prereq).toEqual([mains[i]!.id]));
  });

  it('bước hợp lệ: after trỏ về bước trước, đủ thưởng nguyên liệu/vật phẩm có thật', () => {
    for (const q of quests) {
      q.stages.forEach((st, i) => {
        for (const a of st.after ?? []) expect(a, `${q.id} bước ${i}`).toBeLessThan(i);
      });
      for (const key of Object.keys(q.grants.stacks ?? {})) {
        const [ns, id] = key.split(':');
        const ok = ns === 'mat' ? content.materials.has(id!) : ns === 'book' ? ['variant', 'variant_1', 'variant_2'].includes(id!) : content.consumables.has(id!);
        expect(ok, `${q.id} ${key}`).toBe(true);
      }
      for (const slot of q.grants.gear?.slots ?? []) expect(content.slots.some((s) => s.id === slot), `${q.id} slot ${slot}`).toBe(true);
      for (const r of [q.grants.gear?.rarity, q.grants.chest?.rarity, q.grants.milestone?.rarity]) if (r) expect(content.rarityById.has(r as never), `${q.id} ${r}`).toBe(true);
      for (const o of q.grants.chest?.options ?? []) expect(/^(weapon|helmet|armor|belt|pants|gloves|boots|ring|necklace|missing|set:\w+|pages:\d+|book:\w+)$/.test(o), `${q.id} lựa chọn ${o}`).toBe(true);
    }
  });

  it('quest có trận boss chỉ gồm bước boss + điểm tương tác (chạy được trong phòng boss làm tay)', () => {
    for (const q of quests.filter((x) => x.stages.some((s) => s.type === 'boss'))) {
      for (const st of q.stages) expect(['boss', 'visit'], q.id).toContain(st.type);
      expect(q.stages.filter((s) => s.type === 'boss')).toHaveLength(1);
    }
  });

  it('mọi cờ công thức trong thưởng trỏ tới công thức có thật', () => {
    for (const q of quests) for (const f of q.grants.flags ?? []) if (f.startsWith('recipe:')) expect(content.recipes.has(f.slice(7)), `${q.id} ${f}`).toBe(true);
    expect(content.storyById.get('SQ-REN-02')!.grants.flags).toContain('recipe:crystal_armor');
  });

  it('thưởng giữ nguyên bản: mục tiêu giá trị đã biết', () => {
    const q = (id: string) => content.storyById.get(id)!;
    expect([q('MQ02-04').exp, q('MQ02-04').gold]).toEqual([2330, 50]);
    expect([q('SQ-BUON-01').exp, q('SQ-BUON-01').gold, q('SQ-BUON-01').minLevel]).toEqual([80, 160, 5]);
    expect([q('SQ-REN-05').exp, q('SQ-REN-05').gold]).toEqual([0, 7580]);
    expect(q('SQ-THU-02').prereq).toEqual(['MQ03-03', 'SQ-THU-01']);
  });

  it('lời thoại tham chiếu nhiệm vụ có thật và NPC có tên', () => {
    for (const id of Object.keys(content.story.dialogues)) expect(content.storyById.has(id), id).toBe(true);
    for (const q of quests) expect(content.story.npcs[q.giver], `${q.id} giver ${q.giver}`).toBeDefined();
  });
});

describe('trạng thái nhiệm vụ cốt truyện', () => {
  const q = (id: string) => content.storyById.get(id)!;
  const hero = (level: number, flags: string[] = []) => ({ level, flags: Object.fromEntries(flags.map((f) => [f, true as const])) });

  it('MQ đầu mở ngay; MQ sau cần tiền đề rồi mới xét cấp', () => {
    expect(storyStatus(content, hero(1), q('MQ01-01'))).toBe('available');
    expect(storyStatus(content, hero(9), q('MQ01-02'))).toBe('need_prereq');
    expect(storyStatus(content, hero(1, ['story:MQ01-01']), q('MQ01-02'))).toBe('need_level');
    expect(storyStatus(content, hero(2, ['story:MQ01-01']), q('MQ01-02'))).toBe('available');
  });

  it('nhiệm vụ phụ chỉ mở sau tiền đề (SQ-THU-01 cần MQ01-03) và đúng cấp', () => {
    expect(storyStatus(content, hero(9, ['story:MQ01-02']), q('SQ-THU-01'))).toBe('need_prereq');
    expect(storyStatus(content, hero(3, ['story:MQ01-03']), q('SQ-THU-01'))).toBe('need_level');
    expect(openStory(content, hero(4, ['story:MQ01-03']), 'forest').map((o) => o.quest.id)).toContain('SQ-THU-01');
  });

  it('nhân vật cũ đã thanh tẩy Gấu Rêu coi như xong MQ chặng 1–2 (không mất tiến độ)', () => {
    const old = hero(12, ['boss:moss_bear']);
    for (const id of ['MQ01-01', 'MQ01-04', 'MQ02-04']) expect(storyStatus(content, old, q(id))).toBe('done');
    expect(nextMain(content, old)?.quest.id).toBe('MQ03-01');
    expect(storyStatus(content, old, q('SQ-THU-01'))).toBe('available'); // SQ không tự xong
  });

  it('MQ trận boss của Rừng là MQ02-04 (chỉ có bước boss)', () => {
    const b = bossQuestFor(content, 'forest')!;
    expect(b.id).toBe('MQ02-04');
    expect(isBossOnly(b)).toBe(true);
    expect(bossQuestFor(content, 'sun_moon_castle')?.id).toBe('MQ10-04');
  });
});
