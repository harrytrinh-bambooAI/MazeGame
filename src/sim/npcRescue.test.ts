// Lô 8 (Docs/qa/AUTOMATION-PLAN.md): cứu NPC vùng (Thợ mỏ Đá ở Mỏ, Ốc Vít ở Thành Cổ) → cờ cứu + về làng giao nhiệm vụ.
// Đọc dữ liệu cốt truyện/NPC (content) — không chạy bot (bot hoàn thành nhiệm vụ đã có ở story.test.ts › vùng sau).
// S6-a (Hank): BUG-L8-01/02 sửa — MQ03-01/MQ07-03 cấp `npc:da_rescued` / `npc:ocvit_rescued`; lõi = `rescuedFlag` ở npcs.json.
import { getContent } from '@/content';
import { stationStory } from '@/domain/story/station';
import { storyFlag } from '@/domain/story/story';
import { npcCoreLit, villageLevel } from './village';

const content = getContent();
const rescueQuests = (npc: string, region: string) =>
  content.story.quests.filter((q) => q.region === region && q.giver === npc && q.stages.some((s) => s.type === 'rescue'));

describe('Lô 8 · cứu NPC vùng', () => {
  it('TC-M4X-23-1 · có nhiệm vụ giải cứu Thợ mỏ Đá ở Mỏ Pha Lê', () => {
    expect(rescueQuests('da', 'crystal_mine').map((q) => q.id)).toContain('MQ03-01');
  });

  // BUG-L8-01 (đã sửa): xong nhiệm vụ giải cứu đặt cờ `npc:da_rescued`.
  it('TC-M4X-23-1 · giải cứu Thợ mỏ Đá đặt cờ npc:*_rescued', () => {
    const flags = rescueQuests('da', 'crystal_mine').flatMap((q) => q.grants.flags ?? []);
    expect(flags.some((f) => /^npc:.+_rescued$/.test(f))).toBe(true);
  });

  it('TC-M4X-23-1 · lõi ngực Thợ mỏ Đá tắt khi mắc kẹt, bật khi được cứu', () => {
    const da = content.npcs.get('da')!;
    const flag = content.storyById.get('MQ03-01')!.grants.flags![0]!;
    expect(da.rescuedFlag).toBe(flag);
    expect(npcCoreLit(da, {})).toBe(false);
    expect(npcCoreLit(da, { [flag]: true })).toBe(true);
    // Làng ghi trạng thái lõi vào spawn NPC (lớp hình đọc `data.core`).
    const core = (flags: Record<string, true>) =>
      villageLevel(content, { unlockedRegions: ['forest', 'crystal_mine'], flags }).spawns.find((s) => s.npcId === 'da')?.data?.core;
    expect(core({})).toBe('off');
    expect(core({ [flag]: true })).toBe('on');
    // NPC không có lõi → không ghi; không có người chơi (golden/xem bản đồ) → spawn giữ nguyên.
    expect(npcCoreLit(content.npcs.get('bao')!, {})).toBeNull();
    expect(villageLevel(content).spawns.find((s) => s.npcId === 'da')?.data).toBeUndefined();
  });

  it('TC-M4X-23-2 · đã cứu Thợ mỏ Đá → bác ở làng giao nhiệm vụ mới (MQ03-02 mở)', () => {
    const da = content.npcs.get('da')!;
    const flags: Record<string, true> = { 'boss:moss_bear': true, [storyFlag('MQ03-01')]: true, 'npc:da_rescued': true };
    for (const q of content.story.quests) if (q.id < 'MQ03-01') flags[storyFlag(q.id)] = true;
    const npcs = villageLevel(content, { unlockedRegions: ['forest', 'crystal_mine'], flags }).spawns.filter((s) => s.kind === 'npc').map((s) => s.npcId);
    expect(npcs).toContain('da');
    const st = stationStory(content, { level: 11, flags }, da);
    expect(st.find((x) => x.quest.id === 'MQ03-01')?.status).toBe('done');
    expect(st.find((x) => x.quest.id === 'MQ03-02')?.status).toBe('available');
  });

  it('TC-M4X-24-1 · có nhiệm vụ giải cứu ở Thành Cổ do Ốc Vít giao (TẠM: Ốc Vít thay Robot Bin)', () => {
    expect(rescueQuests('ocvit', 'gear_citadel').map((q) => q.id)).toContain('MQ07-03');
  });

  // BUG-L8-02 (đã sửa): cứu người máy Thành Cổ đặt cờ `npc:ocvit_rescued`.
  it('TC-M4X-24-1 · giải cứu người máy Thành Cổ đặt cờ npc:*_rescued', () => {
    const flags = rescueQuests('ocvit', 'gear_citadel').flatMap((q) => q.grants.flags ?? []);
    expect(flags.some((f) => /^npc:.+_rescued$/.test(f))).toBe(true);
  });

  it('TC-M4X-24-1 · Ốc Vít có chỗ ở làng và dịch vụ giao nhiệm vụ vùng Thành Cổ', () => {
    const n = content.npcs.get('ocvit')!;
    expect(n.service).toBe('region');
    expect(n.region).toBe('gear_citadel');
    expect(n.at).toBeDefined();
  });

  it('TC-M4X-24-1 · lõi người máy bật khi được cứu; về làng giao nhiệm vụ mới (MQ07-04 mở)', () => {
    const ocvit = content.npcs.get('ocvit')!;
    const flag = content.storyById.get('MQ07-03')!.grants.flags![0]!;
    expect(ocvit.rescuedFlag).toBe(flag);
    expect(npcCoreLit(ocvit, {})).toBe(false);
    expect(npcCoreLit(ocvit, { [flag]: true })).toBe(true);
    const flags: Record<string, true> = { [flag]: true };
    for (const q of content.story.quests) if (q.id <= 'MQ07-03' && q.kind === 'main') flags[storyFlag(q.id)] = true;
    const lv = villageLevel(content, { unlockedRegions: ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel'], flags });
    expect(lv.spawns.find((s) => s.npcId === 'ocvit')?.data?.core).toBe('on');
    const st = stationStory(content, { level: 33, flags }, ocvit);
    expect(st.find((x) => x.quest.id === 'MQ07-04')?.status).toBe('available');
  });
});
