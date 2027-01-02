// E2-10 (DEVREADY-093-D2 AC-E2-10-1/4/6/7/8; PD-610..615) + R2 (Ben REVIEW-E2-9): dữ liệu quest đội Rừng «Hai Đèn» và kiểm lúc nạp.
import { existsSync } from 'node:fs';
import { getContent } from '@/content';
import { StoryStageSchema } from '@/content/schemas';
import { COOP_ROLES } from '@/core/coop';

const content = getContent();

describe('E2-10 dữ liệu coop_forest (AC-E2-10-1)', () => {
  it('nhiệm vụ đội đầu tiên là coop_forest «Hai Đèn» (side, Rừng, cờ coopQuests); thêm bốn vùng sau (TECH-103 N5, N9)', () => {
    expect(content.coopQuests.map((x) => x.id)).toEqual(['coop_forest', 'coop_mine', 'coop_swamp', 'coop_citadel', 'coop_castle']);
    const q = content.coopQuests[0]!;
    expect([q.id, q.title, q.kind, q.region, q.flag]).toEqual(['coop_forest', 'Hai Đèn', 'side', 'forest', 'coopQuests']);
    expect(content.storyById.get('coop_forest')).toBe(q);
    expect(content.story.quests.some((x) => x.id === 'coop_forest')).toBe(false); // không lẫn vào danh sách cốt truyện thường
  });

  it('2 bước role song song: hold_door ×1, light ×3; không together; không windowMs', () => {
    const st = content.coopQuests[0]!.stages;
    expect(st.map((s) => [s.type, s.mark, s.target])).toEqual([['role', 'hold_door', 1], ['role', 'light', 3]]);
    expect(st.every((s) => s.after === undefined && s.windowMs === undefined)).toBe(true);
    expect(st.some((s) => s.type === 'together')).toBe(false);
  });

  it('thưởng (AC-E2-10-4): EXP/vàng = hợp đồng Trung bình ×1,0; cosmetic title:giu_den, không phạt', () => {
    const q = content.coopQuests[0]!;
    const r = content.quests.reward;
    const f = (v: number) => Math.floor(v / 10) * 10;
    const L = 5; // tạm: cấp giữa vùng Rừng (1–10), thưởng cố định cho 1, 2, 3 bé
    expect(q.gold).toBe(Math.round(r.goldShare * f(r.gold.a + r.gold.b * L + r.gold.c * L * L)));
    expect(q.grants.flags).toEqual(['title:giu_den']);
    expect(q.grants.stacks).toBeUndefined();
    expect(q.grants.gear ?? q.grants.milestone ?? q.grants.chest).toBeUndefined();
  });

  it('thoại rỗng, không đếm ngược/xếp hạng (AC-E2-10-7/8)', () => {
    expect(content.story.dialogues['coop_forest']).toBeUndefined();
    const txt = JSON.stringify(content.coopQuests[0]);
    expect(txt).not.toMatch(/đếm ngược|streak|xếp hạng/i);
  });
});

describe('R2: kiểm lúc nạp (StoryStageSchema)', () => {
  const base = { label: 'x', target: 1 };
  it('role: mark phải thuộc COOP_ROLES', () => {
    for (const m of COOP_ROLES) expect(StoryStageSchema.safeParse({ ...base, type: 'role', mark: m }).success).toBe(true);
    expect(StoryStageSchema.safeParse({ ...base, type: 'role', mark: 'hold_dor' }).success).toBe(false);
    expect(StoryStageSchema.safeParse({ ...base, type: 'role' }).success).toBe(false);
  });
  it('windowMs chỉ cho together', () => {
    expect(StoryStageSchema.safeParse({ ...base, type: 'together', windowMs: 2000 }).success).toBe(true);
    expect(StoryStageSchema.safeParse({ ...base, type: 'role', mark: 'light', windowMs: 2000 }).success).toBe(false);
    expect(StoryStageSchema.safeParse({ ...base, type: 'visit', windowMs: 2000 }).success).toBe(false);
  });
  it('nạp dữ liệu có vai sai → lỗi rõ lúc nạp', async () => {
    const { buildContent, RAW_CONTENT } = await import('@/content');
    const bad = structuredClone(RAW_CONTENT) as { coopQuests: { quests: { stages: { mark: string }[] }[] } };
    bad.coopQuests.quests[0]!.stages[0]!.mark = 'ninja';
    expect(() => buildContent(bad as never)).toThrow(/vai "ninja"/);
  });
});

// TECH-103 N9 · US-103-NHIEM-VU-DOI-3-VUNG mục 2, 3, 6 (FC-103N-1-5, FC-103N-4-6): dữ liệu, lời, cỡ tin của ba vùng sau.
const THREE = [
  { id: 'coop_swamp', line: 'Bạn thắp đèn, bạn giữ chốt cầu, rồi cùng đóng cổng quái.', region: 'mist_swamp', title: 'Cầu Gãy', peer: 'qswamp', flag: 'title:noi_cau', lv: 25,
    stages: [['role', 'light', 3, 'Thắp 3 đèn trụ', []], ['role', 'guard', 1, 'Giữ chốt cầu', []], ['spawner', null, 1, 'Tắt một nguồn nhiễu', []]],
    intro: ['Bà Sậy|Mang từng bước thôi. Cầu còn chưa có chỗ đặt.', 'Bơ|Kế hoạch trước, đồ đạc sau.'],
    outro: ['Bà Sậy|Cầu liền rồi. Mình qua từng bước nhé.'] },
  { id: 'coop_citadel', line: 'Cùng giữ tường đứng yên. Bạn giữ then, bạn dẫn đường.', region: 'gear_citadel', title: 'Tường Đổi Chỗ', peer: 'qcitadel', flag: 'title:neo_tuong', lv: 35,
    stages: [['anchor', 'anchor', 2, 'Dùng hai điểm neo giữ đường', []], ['role', 'hold_door', 1, 'Giữ then cửa', []], ['role', 'guide', 3, 'Vượt ba phòng xoay', [0]]],
    intro: ['Sữa|Cái ghế bình tĩnh hơn mình.', 'Kem|Vì nó đang ở điểm neo.', 'Bơ|Mình học cái ghế ở điểm đó thôi nhé.'],
    outro: ['Cô Bông|Đã tới nơi, lại có đường về.'] },
  { id: 'coop_castle', line: 'Xoay gương, thắp đèn, rồi hai bạn cùng gạt một lúc!', region: 'sun_moon_castle', title: 'Gương Nhật Nguyệt', peer: 'qcastle', flag: 'title:xoay_guong', lv: 45,
    stages: [['rotate', 'mirror', 3, 'Điều chỉnh gương ngày/đêm', []], ['role', 'light', 3, 'Mở ba trụ đèn thấp', []], ['role', 'hold_door', 1, 'Giữ then cổng', []], ['together', null, 2, 'Cùng gạt đĩa Mặt Trời, Mặt Trăng', [0, 1, 2]]],
    intro: ['Tí Tách|Tớ sáng thế này đủ chưa?', 'Bơ|Đủ thấy đường rồi.'],
    outro: ['Kem|Lần này, không ai phải làm một mình.'] },
] as const;

describe('N9 ba vùng sau', () => {
  it('mọi nhiệm vụ mới có câu giới thiệu; Hai Đèn dùng câu của trò', () => {
    expect(content.coopQuests.filter((q) => !q.line).map((q) => q.id)).toEqual(['coop_forest']);
  });

  it('năm nhiệm vụ đội, mỗi vùng một, mỗi nhiệm vụ một cờ máy bạn; hình thẻ có thật', () => {
    expect(content.coopQuests.map((q) => [q.region, q.peer])).toEqual([['forest', 'coop'], ['crystal_mine', 'qmine'], ['mist_swamp', 'qswamp'], ['gear_citadel', 'qcitadel'], ['sun_moon_castle', 'qcastle']]);
    for (const q of content.coopQuests) expect(existsSync(`public/ui/modes/${q.card}.webp`), q.card).toBe(true);
  });

  for (const t of THREE) {
    const q = () => content.coopQuests.find((x) => x.id === t.id)!;
    it(`${t.title}: tên, vùng, cờ, danh hiệu, bước đúng thứ tự`, () => {
      expect([q().title, q().region, q().peer, q().card, q().kind, q().giver, q().flag, q().minLevel, q().prereq]).toEqual([t.title, t.region, t.peer, `${t.id}_card`, 'side', 'lam', 'coopQuests', 1, []]);
      expect(q().grants).toEqual({ flags: [t.flag] });
      expect(q().stages.map((s) => [s.type, s.mark ?? null, s.target, s.label, s.after ?? []])).toEqual(t.stages);
      expect(q().steps).toEqual(t.stages.map((s) => s[3]));
      expect(q().line).toBe(t.line); // PD-1109: thiếu thì loa chỉ đọc tên
      const r = content.quests.reward;
      expect(q().gold).toBe(Math.round(r.goldShare * (Math.floor((r.gold.a + r.gold.b * t.lv + r.gold.c * t.lv * t.lv) / 10) * 10)));
    });

    it(`${t.title}: thoại chỉ là câu trong US, người nói có thật, không chữ giữ chỗ (FC-103N-4-6)`, () => {
      const d = content.story.dialogues[t.id]!;
      const flat = (ls: { who: string; text: string }[]) => ls.map((l) => `${l.who}|${l.text}`);
      expect([flat(d.intro), flat(d.outro)]).toEqual([t.intro, t.outro]);
      const txt = JSON.stringify([q().title, q().steps, q().stages, d]);
      expect(txt).not.toMatch(/TODO|TBD|\?\?\?|\{n\}|lorem|sắp có|đếm ngược|streak|xếp hạng|\bN[1-5]\b/i);
    });
  }
});
