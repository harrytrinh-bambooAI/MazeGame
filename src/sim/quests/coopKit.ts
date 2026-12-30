// Dùng chung cho test E2-9 (DEVREADY-093-D2 mục 6): dựng màn phẳng có một bước đội `together` / `role`.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from '../level';
import type { QuestPlan } from '../quests';
import { NO_INPUT, type HeroInput } from '../types';
import { World, type PartySeat } from '../world';

export const content = getContent();
const CLS = ['guardian', 'ranger', 'mage'] as const;
const ROWS = ['###############', '#.............#', '#.P...........#', '#.............#', '#.............#', '#.............#', '###############'];
export const seats = (n: number): PartySeat[] => CLS.slice(0, n).map((c) => ({ stats: baseStats(content.classes.get(c)!, content.progression, 5) }));
export const idle = (n: number): HeroInput[] => Array.from({ length: n }, () => ({ ...NO_INPUT }));
export const press = (n: number, ...who: number[]): HeroInput[] => idle(n).map((x, i) => (who.includes(i) ? { ...x, interact: true } : x));

/** `templateId` st_together (target = số bé) hoặc st_role (mark = vai); beacon b1..bN ở các ô cách nhau 3 ô. */
export function mkCoop(n: number, plan: Partial<QuestPlan> & { templateId: string }, opts: { coopQuests?: boolean; beacons?: number } = {}) {
  const lv = parseAsciiLevel('t', 'forest', 1, ROWS);
  const q: QuestPlan = { id: 'q1', difficulty: 'medium', name: 'Đội', goal: 'Cùng giữ', hint: '', target: 2, ...plan };
  lv.quests = [q];
  const nb = opts.beacons ?? (plan.templateId === 'st_role' ? 1 : q.target);
  for (let i = 0; i < nb; i++) lv.spawns.push({ id: `b${i + 1}`, kind: 'beacon', tx: 4 + i * 3, ty: 4, questId: 'q1', data: { label: q.goal, mark: plan.templateId === 'st_role' ? 'role' : 'together', ...(plan.templateId === 'st_role' ? { role: q.mark ?? 'hold_door' } : {}) } });
  const w = new World(lv, content, { seed: 'coop', party: seats(n), ...(opts.coopQuests === false ? {} : { coopQuests: true }) });
  return w;
}
/** Đặt bé `seat` ngay trên beacon `b<k>`. */
export function at(w: World, seat: number, k: number) {
  const s = w.level.spawns.find((x) => x.id === `b${k}`)!;
  const p = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
}
export const quest = (w: World) => w.quests[0]!;
