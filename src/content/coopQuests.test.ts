// E2-10 (DEVREADY-093-D2 AC-E2-10-1/4/6/7/8; PD-610..615) + R2 (Ben REVIEW-E2-9): dữ liệu quest đội Rừng «Hai Đèn» và kiểm lúc nạp.
import { achievementMods, keepsakes } from '@/domain/character/collection';
import { getContent } from '@/content';
import { StoryStageSchema } from '@/content/schemas';
import { COOP_ROLES } from '@/core/coop';

const content = getContent();

describe('E2-10 dữ liệu coop_forest (AC-E2-10-1)', () => {
  it('đúng 1 nhiệm vụ đội, id coop_forest «Hai Đèn», side, Rừng, cờ coopQuests, qua zod', () => {
    expect(content.coopQuests).toHaveLength(1);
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
    const txt = JSON.stringify(content.coopQuests);
    expect(txt).not.toMatch(/đếm ngược|streak|xếp hạng/i);
  });

  // PD-615: không phải kỷ vật, không cộng chỉ số. PD-1067 (AC-103N-4-7): vẫn hiện ở Bộ sưu tập như danh hiệu (titles.test.ts).
  it('cosmetic không vào KEEPSAKES, không cộng chỉ số', () => {
    const c = { flags: { 'title:giu_den': true as const } };
    expect(keepsakes(content, c).filter((x) => x.owned)).toEqual([]);
    expect(achievementMods(content, c)).toEqual([]);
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
