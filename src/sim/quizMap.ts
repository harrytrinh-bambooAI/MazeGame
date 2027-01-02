// #66 Phòng Đố Vui (US-103Q, PD-1118): một phòng cố định, 2 gương 4 nấc + 3 đèn có số + một cổng, không quái.
// Luật xoay / bật là `st_rotate`, `st_sequence` sẵn có; ở đây chỉ có dữ liệu phòng và lệnh đặt lại.
import { parseAsciiLevel, type LevelDef } from './level';
import { newQuestState, type QuestPlan } from './quests';
import type { World } from './world';

const ROWS = [
  '#################',
  '#.......X.......#',
  '#...............#',
  '#...............#',
  '#.......P.......#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#################',
];

const PLANS: readonly QuestPlan[] = [
  { id: 'mirror', templateId: 'st_rotate', difficulty: 'medium', name: 'Xoay gương', goal: 'Xoay gương', hint: '', target: 2 },
  { id: 'lamp', templateId: 'st_sequence', difficulty: 'medium', name: 'Bật đèn', goal: 'Bật đèn theo thứ tự', hint: '', target: 3 },
];

/** [mã, x, y, đích, nấc đầu] */
const ROTORS = [['rotor1', 3, 3, 1, 3], ['rotor2', 13, 3, 2, 3]] as const;
/** [số trên đèn, x, y] — cố ý không xếp 1-2-3 từ trái sang. */
const NODES = [[1, 8, 6], [2, 4, 6], [3, 12, 6]] as const;

export function quizLevel(id: string): LevelDef {
  const lv = parseAsciiLevel(id, 'crystal_mine', 1, ROWS);
  // `P` kèm trạm an toàn (hồi máu, «đã lưu»): phòng đố không cần.
  lv.spawns = lv.spawns.filter((s) => s.kind !== 'safe');
  for (const [sid, tx, ty, target, start] of ROTORS) lv.spawns.push({ id: sid, kind: 'rotor', tx, ty, questId: 'mirror', data: { label: 'Xoay gương', mark: 'mirror', states: 4, target, start } });
  for (const [order, tx, ty] of NODES) lv.spawns.push({ id: `node${order}`, kind: 'node', tx, ty, questId: 'lamp', data: { label: 'Bật đèn', mark: 'switch', order } });
  lv.quests = PLANS.map((p) => ({ ...p }));
  return lv;
}

/** «Chơi lại» giữa ván (AC-103Q-2-8): phòng về trạng thái đầu. `vals = {}` (không xoá khoá) để ảnh gửi khách ghi đè nấc cũ. */
export function resetQuiz(w: World): void {
  for (const o of w.questObjects) w.questDone.delete(o.id);
  for (const q of w.quests) {
    const plan = PLANS.find((p) => p.id === q.id);
    if (plan) Object.assign(q, newQuestState({ ...plan }), { vals: {} });
  }
}
