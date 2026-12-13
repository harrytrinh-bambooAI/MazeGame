// TC-QUEST-02-3 (PD-445): mẫu hợp đồng `escort` (Hộ tống) và `thief` (Quái trộm đồ) dùng chung 5 vùng, kể cả Rừng ở độ
// Khó / Rất khó. Điều kiện an toàn: bé không thua, không mất đồ; xe hộ tống hết máu chỉ về ga trước (hồi đầy), không phạt.
// Chỉ kiểm sim; mặc định Dễ/Trung bình khi mở Rừng là việc lớp UI, không thuộc tệp này.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { encodeQuests } from './quests';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

function forest(templateId: string, difficulty: QuestDifficulty, seed = 'q23') {
  const r = resolveLevel(content, `gen:forest:${seed}${encodeQuests([{ templateId, difficulty }])}`, 10);
  const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 20) });
  const events: SimEvent[] = [];
  const groupDone = () => events.find((e) => e.type === 'questComplete' && e.questId === 'q1');
  /** Bot chơi tới khi xong nhóm nhiệm vụ (tối đa `min` phút sim). Không hồi máu hộ: bé phải tự sống. */
  const bot = (min = 12) => {
    const b = new Bot(w);
    for (let t = 0; t < 60 * 60 * min && !groupDone(); t++) {
      w.step(b.input());
      events.push(...w.drainEvents());
    }
    return !!groupDone();
  };
  return { r, w, events, groupDone, bot };
}

const CASES = [
  ['escort', 'hard'],
  ['escort', 'very_hard'],
  ['thief', 'hard'],
  ['thief', 'very_hard'],
] as const;

describe('TC-QUEST-02-3 · Rừng nhận Hộ tống / Quái trộm Khó, Rất khó (PD-445)', () => {
  it.each(CASES)('Rừng %s %s: màn hợp lệ, bé không thua (không heroDown), bot hoàn thành hợp đồng', (tpl, diff) => {
    const f = forest(tpl, diff);
    expect(validateLevel(f.r.level).errors).toEqual([]);
    expect(f.w.quests.length).toBeGreaterThan(0);
    expect(f.bot(15)).toBe(true);
    const done = f.groupDone();
    expect(done && done.type === 'questComplete' && [done.templateId, done.difficulty]).toEqual([tpl, diff]);
    expect(f.events.some((e) => e.type === 'heroDown'), 'bé không thua').toBe(false);
  }, 300_000);

  // BUG? PD-445 mô tả Hộ tống Khó: xe 100 máu, mất 10/s khi quái sát, hết máu về ga trước (hồi đầy), có phục kích.
  // Code (13/12): quests.json escort.hard.guards = 0, World.cart chỉ có pos/prev/spawn — không có máu, không phục kích.
  // B7 (Ben, sau S3-c): xe đã có 100 máu + phục kích; vẫn đỏ vì test đặt hp = 0 rồi bước 1 tick khi không có quái sát xe —
  // World.hurtCart chỉ xử lý "hết máu → về ga" khi có quái sát xe (thử: đặt 1 quái cạnh xe, hp 0,01 → về ga, hồi 100: đạt). Chờ Will sửa test.
  it.fails('Rừng Hộ tống Khó: xe có máu, có quái phục kích thuộc nhiệm vụ; xe hết máu về ga trước, không thua', () => {
    const f = forest('escort', 'hard');
    const ambush = f.r.level.spawns.filter((s) => s.kind === 'enemy' && s.questId?.startsWith('q1'));
    expect(ambush.length).toBeGreaterThan(0);
    const cart = f.w.cart as unknown as { hp?: number; maxHp?: number; pos: { x: number; y: number }; spawn: { tx: number; ty: number } };
    expect(cart.hp).toBe(100);
    // Hết máu → về ga trước (ở đầu: chỗ đặt xe), hồi đầy.
    cart.hp = 0;
    f.w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(cart.hp).toBe(100);
    expect(f.events.some((e) => e.type === 'heroDown')).toBe(false);
  });

  // PD-445: Quái trộm Khó / Rất khó có 2 dấu giả — đạt sau S3-c (B7, it.fails → it).
  it.each([['hard'], ['very_hard']] as const)('Rừng Quái trộm %s: có dấu giả (số dấu > target), theo dấu giả không tiến bước', (diff) => {
    const f = forest('thief', diff);
    const clues = f.r.level.spawns.filter((s) => s.questId === 'q1s1' && s.kind === 'clue');
    expect(clues.length).toBeGreaterThan(f.w.quests[0]!.target);
    expect(clues.some((c) => (c.data as { fake?: boolean } | undefined)?.fake)).toBe(true);
  });
});
