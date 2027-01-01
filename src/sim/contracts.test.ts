// Thời lượng (đo 13/12, tải máy ~7): không treo, CHẬM ~15 phút cả tệp (48 ca tuần tự; Bot tìm đường ~95% thời gian):
// Thành Cổ 16–32 s/ca, Lâu Đài 54–75 s/ca, vùng khác ≤ 9 s. Trần ngoài khi chạy QA nên ≥ 1200 s, hoặc lọc `-t "ở forest"`.
// Mỗi ca có trần 25 phút sim (90 000 bước) nên luôn kết thúc; timeout 300 s của vitest không cắt được vòng lặp đồng bộ.
// Hợp đồng ngẫu nhiên RQ01–RQ15 (Story bible v1.2 mục 10): mọi mẫu × độ khó × vùng của mẫu sinh được mê cung hợp lệ và bot làm xong.
import { getContent, type QuestDifficulty } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { buildQuestPlans, encodeQuests } from './quests';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();
const DIFFS: QuestDifficulty[] = ['medium', 'hard', 'very_hard'];

function geared(lvl: number) {
  // Người chơi tham chiếu có đồ vùng đúng cấp (Docs/balance/BALANCE.md — quái/boss đã cân cho người có đồ).
  return referenceHeroStats(content, 'guardian', lvl);
}

describe('hợp đồng ngẫu nhiên RQ01–RQ15', () => {
  it('đủ 15 mẫu, đánh số 1–15, mỗi vùng có ≥ 10 mẫu', () => {
    const t = content.quests.templates;
    expect(t.map((x) => x.type).sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    for (const r of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) expect(t.filter((x) => x.regions.includes(r)).length).toBeGreaterThanOrEqual(10);
  });

  it('thưởng = 35% vàng / 50% EXP ngân sách side (bible 8.2): cấp 10 Trung bình', () => {
    const r = content.quests.reward;
    expect(r.goldShare).toBe(0.35);
    expect(r.expShare).toBe(0.5);
  });

  it('hợp đồng nhiều bước: các bước cùng nhóm, bước sau khóa tới khi bước trước xong', () => {
    const plans = buildQuestPlans(content, [{ templateId: 'thief', difficulty: 'hard' }]);
    expect(plans.map((p) => p.templateId)).toEqual(['st_clue', 'st_elite', 'st_pickup']);
    expect(plans.every((p) => p.group?.id === 'q1' && p.group.templateId === 'thief')).toBe(true);
    expect(plans[2]!.after).toEqual(['q1s2']);
  });

  // Mỗi mẫu × 3 độ khó, vùng xoay vòng trong các vùng của mẫu (CONTRACTS_FULL=1 → mọi vùng, ~25 phút).
  const cases = content.quests.templates.flatMap((t) =>
    process.env['CONTRACTS_FULL'] ? t.regions.flatMap((r) => DIFFS.map((d) => [t.id, r, d] as const)) : DIFFS.map((d, i) => [t.id, t.regions[(i + t.type) % t.regions.length]!, d] as const),
  );
  // BUG-ESC-01: Hộ tống Khó ở Lâu Đài — bot dẫn xe lên cầu tầng trên (xe chỉ đi sàn) rồi đứng chờ mãi. Bản đầy đủ 5 vùng × Khó/Rất khó: CONTRACTS_FULL=1.
  const extra = [['escort', 'sun_moon_castle', 'hard'] as const].filter((c) => !cases.some((x) => x[0] === c[0] && x[1] === c[1] && x[2] === c[2]));
  it.each([...cases, ...extra])('bot hoàn thành %s ở %s (%s)', (templateId, regionId, difficulty) => {
    const region = content.regionById.get(regionId)!;
    const lvl = region.levelRange![0];
    const r = resolveLevel(content, `gen:${regionId}:c-${templateId}-${difficulty}${encodeQuests([{ templateId, difficulty }])}`, lvl);
    const w = new World(r.level, content, { seed: 's', heroStats: geared(Math.max(5, lvl)) });
    w.hero.skills = skillsFor(content, 'guardian', lvl);
    const bot = new Bot(w);
    let rewarded = false;
    let exit = false;
    for (let t = 0; t < 60 * 60 * 25 && !exit; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'questComplete' && !e.stepOf && e.templateId === templateId) rewarded = true;
        if (e.type === 'exitReached') exit = true;
      }
    }
    expect(rewarded, 'nhận thưởng hợp đồng').toBe(true);
    expect(exit).toBe(true);
  }, 1_200_000);
});
