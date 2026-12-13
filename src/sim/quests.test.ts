import { getContent, type QuestDifficulty } from '@/content';
import { Rng } from '@/core/rng';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans, decodeQuests, encodeQuests, pickQuests } from './quests';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
const TEMPLATES = ['light_maze', 'rescue', 'treasure', 'supplies', 'hunt_elite'];
const DIFFS: QuestDifficulty[] = ['medium', 'hard', 'very_hard'];

describe('nhiệm vụ phụ', () => {
  it('mã hóa id màn ↔ danh sách nhiệm vụ', () => {
    const specs = [{ templateId: 'rescue', difficulty: 'hard' as const }];
    expect(decodeQuests(encodeQuests(specs).slice(3))).toEqual(specs);
    const r = resolveLevel(content, `gen:forest:x${encodeQuests(specs)}`, 3);
    expect(r.level.quests?.[0]?.templateId).toBe('rescue');
    expect(r.level.spawns.filter((s) => s.kind === 'cage')).toHaveLength(2);
  });

  it('không lặp loại vừa hoàn thành', () => {
    const r = new Rng('p');
    for (let i = 0; i < 50; i++) expect(pickQuests(content, 'forest', r, 'medium', 2, ['rescue']).map((q) => q.templateId)).not.toContain('rescue');
  });

  it('MAZE-01 với nhiệm vụ: 300 mê cung (mọi mẫu × độ khó) đều giải được, đủ vật thể', () => {
    for (let i = 0; i < 300; i++) {
      const specs = [
        { templateId: TEMPLATES[i % 5]!, difficulty: DIFFS[i % 3]! },
        { templateId: TEMPLATES[(i + 2) % 5]!, difficulty: DIFFS[(i + 1) % 3]! },
      ];
      const quests = buildQuestPlans(content, specs);
      const g = generateMaze({ id: 'q', regionId: 'forest', seed: `q-${i}`, level: 3, params: REGION_MAZE_PARAMS.forest!, quests });
      expect(g.report.errors).toEqual([]);
      for (const q of quests) {
        const objs = g.level.spawns.filter((s) => s.questId === q.id && s.kind !== 'enemy');
        if (q.templateId === 'hunt_elite') expect(g.level.spawns.filter((s) => s.questId === q.id && s.elite).length).toBe(q.target);
        else expect(objs.length).toBeGreaterThanOrEqual(q.target);
      }
    }
  });

  it.each(TEMPLATES.flatMap((t) => DIFFS.map((d) => [t, d] as const)))('bot hoàn thành %s (%s) rồi thoát', (templateId, difficulty) => {
    const quests = buildQuestPlans(content, [{ templateId, difficulty }]);
    const g = generateMaze({ id: 'q', regionId: 'forest', seed: `bot-${templateId}-${difficulty}`, level: 4, params: REGION_MAZE_PARAMS.forest!, quests });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 5) });
    const bot = new Bot(w);
    const seen: SimEvent['type'][] = [];
    let done = false;
    for (let t = 0; t < 60 * 60 * 12 && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        seen.push(e.type);
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(seen).toContain('questComplete');
    expect(done).toBe(true);
  });

  const LATER = ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];

  it('TC-M4X-13-1: quest vùng 2–5 sinh được đủ 5 loại (kho báu, giải cứu, săn thủ lĩnh, thu hồi vật tư, thắp sáng) ở cả 3 độ khó', () => {
    expect(content.quests.difficulties.map((d) => d.id)).toEqual(DIFFS);
    for (const regionId of LATER) {
      // Bộ chọn ngẫu nhiên của vùng bốc trúng đủ 5 loại.
      const seen = new Set<string>();
      const rng = new Rng(`m4x13-${regionId}`);
      for (let i = 0; i < 400; i++) for (const q of pickQuests(content, regionId, rng, 'medium', 2)) seen.add(q.templateId);
      for (const t of TEMPLATES) expect(seen.has(t), `${regionId} thiếu ${t}`).toBe(true);
      // Mỗi loại × mỗi độ khó dựng được mê cung hợp lệ, đủ vật thể nhiệm vụ.
      for (const t of TEMPLATES)
        for (const d of DIFFS) {
          const quests = buildQuestPlans(content, [{ templateId: t, difficulty: d }]);
          const lv = content.regionById.get(regionId)!.levelRange![0];
          const g = generateMaze({ id: 'q', regionId, seed: `m4x13-${t}-${d}`, level: lv, params: REGION_MAZE_PARAMS[regionId]!, quests });
          expect(g.report.errors, `${regionId} ${t} ${d}`).toEqual([]);
          expect(quests[0]!.difficulty).toBe(d);
          const mine = g.level.spawns.filter((s) => s.questId === quests[0]!.id);
          if (t === 'hunt_elite') expect(mine.filter((s) => s.elite).length).toBe(quests[0]!.target);
          else expect(mine.filter((s) => s.kind !== 'enemy').length, `${regionId} ${t} ${d}`).toBeGreaterThanOrEqual(quests[0]!.target);
        }
    }
  });

  it('TC-M4X-14-1: mỗi mê cung có nhiệm vụ: đúng 1 mục tiêu chính (lối thoát) + 1–3 nhiệm vụ phụ khác loại', () => {
    for (const regionId of ['forest', ...LATER])
      for (const count of [1, 2, 3]) {
        const specs = pickQuests(content, regionId, new Rng(`m4x14-${regionId}-${count}`), 'medium', count);
        expect(specs).toHaveLength(count);
        expect(new Set(specs.map((q) => q.templateId)).size).toBe(count);
        const r = resolveLevel(content, `gen:${regionId}:m4x14${count}${encodeQuests(specs)}`, 50);
        expect(r.level.spawns.filter((s) => s.kind === 'exit'), `${regionId} ×${count}`).toHaveLength(1);
        // Hợp đồng nhiều bước = nhiều kế hoạch cùng nhóm → đếm theo nhóm (một nhiệm vụ phụ).
        const groups = new Set(r.level.quests!.map((q) => q.group?.id ?? q.id));
        expect(groups.size, `${regionId} ×${count}`).toBe(count);
        expect(groups.size).toBeGreaterThanOrEqual(1);
        expect(groups.size).toBeLessThanOrEqual(3);
      }
  });

  it('TC-M4X-15-1: vật phẩm nhiệm vụ (thùng tiếp tế) chỉ tăng tiến độ nhiệm vụ, không vào balo/chìa → không bán, vứt hay tiêu nhầm được', () => {
    const quests = buildQuestPlans(content, [{ templateId: 'supplies', difficulty: 'medium' }]);
    const g = generateMaze({ id: 'q15', regionId: 'crystal_mine', seed: 'm4x15', level: 11, params: REGION_MAZE_PARAMS.crystal_mine!, quests });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 11) });
    const crates = g.level.spawns.filter((s) => s.kind === 'supply' && s.questId === quests[0]!.id);
    expect(crates.length).toBeGreaterThanOrEqual(quests[0]!.target);
    const keys0 = w.hero.keys;
    const seen = new Set<SimEvent['type']>();
    for (const c of crates) {
      w.hero.pos = { x: c.tx * 64 + 32, y: c.ty * 64 + 32 };
      w.hero.prev = { ...w.hero.pos };
      for (let i = 0; i < 3; i++) {
        w.step({ mx: 0, my: 0, attack: false, interact: false });
        for (const e of w.drainEvents()) seen.add(e.type);
      }
    }
    expect(seen.has('supplyTaken')).toBe(true);
    expect(w.quests[0]!.progress).toBe(Math.min(crates.length, quests[0]!.target));
    // Không sinh sự kiện cấp đồ/chìa/rương — lớp game chỉ nhận thưởng (vào balo) từ enemyDefeated/chestOpened/questComplete.
    for (const t of ['keyTaken', 'chestOpened', 'enemyDefeated'] as const) expect(seen.has(t), t).toBe(false);
    expect(w.hero.keys).toBe(keys0);
    // Nhặt lại thùng đã nhặt không cộng thêm (không "tiêu" hai lần).
    const p = w.quests[0]!.progress;
    const c0 = crates[0]!;
    w.hero.pos = { x: c0.tx * 64 + 32, y: c0.ty * 64 + 32 };
    for (let i = 0; i < 3; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.quests[0]!.progress).toBe(p);
  });
});
