// Lô 8 (Docs/qa/AUTOMATION-PLAN.md): cứu NPC vùng (Thợ mỏ Đá ở Mỏ, Ốc Vít ở Thành Cổ) → cờ cứu + về làng giao nhiệm vụ.
// Đọc dữ liệu cốt truyện/NPC (content) — không chạy bot (bot hoàn thành nhiệm vụ đã có ở story.test.ts › vùng sau).
import { getContent } from '@/content';

const content = getContent();
const rescueQuests = (npc: string, region: string) =>
  content.story.quests.filter((q) => q.region === region && q.giver === npc && q.stages.some((s) => s.type === 'rescue'));

describe('Lô 8 · cứu NPC vùng', () => {
  it('TC-M4X-23-1 · có nhiệm vụ giải cứu Thợ mỏ Đá ở Mỏ Pha Lê', () => {
    expect(rescueQuests('da', 'crystal_mine').map((q) => q.id)).toContain('MQ03-01');
  });

  // BUG? AC-M4X-23-1: xong nhiệm vụ giải cứu phải đặt cờ `npc:*_rescued`; MQ03-01 hiện không cấp cờ nào (grants.flags rỗng).
  it.fails('TC-M4X-23-1 · BUG? giải cứu Thợ mỏ Đá đặt cờ npc:*_rescued', () => {
    const flags = rescueQuests('da', 'crystal_mine').flatMap((q) => q.grants.flags ?? []);
    expect(flags.some((f) => /^npc:.+_rescued$/.test(f))).toBe(true);
  });

  it.skip('TC-M4X-23-1 · lõi ngực Thợ mỏ Đá tắt khi mắc kẹt, bật khi được cứu — chưa có trong code (không có trạng thái lõi ngực trong sim/content)', () => {});

  it('TC-M4X-24-1 · có nhiệm vụ giải cứu ở Thành Cổ do Ốc Vít giao (TẠM: Ốc Vít thay Robot Bin)', () => {
    expect(rescueQuests('ocvit', 'gear_citadel').map((q) => q.id)).toContain('MQ07-03');
  });

  // BUG? AC-M4X-24-1: cứu người máy Thành Cổ phải đặt cờ cứu; MQ07-03 hiện không cấp cờ nào.
  it.fails('TC-M4X-24-1 · BUG? giải cứu người máy Thành Cổ đặt cờ npc:*_rescued', () => {
    const flags = rescueQuests('ocvit', 'gear_citadel').flatMap((q) => q.grants.flags ?? []);
    expect(flags.some((f) => /^npc:.+_rescued$/.test(f))).toBe(true);
  });

  it('TC-M4X-24-1 · Ốc Vít có chỗ ở làng và dịch vụ giao nhiệm vụ vùng Thành Cổ', () => {
    const n = content.npcs.get('ocvit')!;
    expect(n.service).toBe('region');
    expect(n.region).toBe('gear_citadel');
    expect(n.at).toBeDefined();
  });

  it.skip('TC-M4X-24-1 · lõi người máy bật khi được cứu — chưa có trong code (không có trạng thái lõi trong sim/content)', () => {});
});
