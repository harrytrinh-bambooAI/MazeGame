// TECH-103 N10, N11: dùng chung cho bài luật ba vùng sau — màn sinh thật, đội 1–6 bé, đi tới vật rồi bấm như bé chơi. Chỉ bài dùng.
import { referenceHeroStats } from '@/domain/testing/heroes';
import { TILE } from '../grid';
import type { Spawn } from '../level';
import { isComplete, seatHasRole } from '../quests';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';
import { content, idle, press } from './coopKit';

const CLS = ['guardian', 'ranger', 'mage'] as const;
const LV: Record<string, number> = { coop_swamp: 25, coop_citadel: 35, coop_castle: 45 };
export const zone = (id: string) => content.coopQuests.find((q) => q.id === id)!;

export function mkZone(id: string, n: number, seed = 'abc12345') {
  const level = resolveLevel(content, `gen:${zone(id).region}:${seed}|s=${id}`, LV[id]!, undefined, n).level;
  const party = Array.from({ length: n }, (_, i) => ({ stats: referenceHeroStats(content, CLS[i % 3]!, LV[id]!) }));
  return new World(level, content, { seed: 's', party, coopQuests: true, partyCap: 6 });
}
export const step = (w: World, ms = 16) => {
  for (let t = 0; t < ms; t += 1000 / 60) w.step(idle(w.heroes.length));
};
export const objs = (w: World, q: string) => w.level.spawns.filter((s) => s.questId === q && s.kind !== 'enemy');
export const stage = (w: World, q: string) => w.quests.find((x) => x.id === q)!;
export const put = (w: World, seat: number, s: { tx: number; ty: number }) => {
  const p = { x: (s.tx + 0.5) * TILE, y: (s.ty + 0.5) * TILE };
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
};
/** Bài luật: quái không cản việc (máu và đỡ đã có bài riêng). */
export const safe = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = w.time + 1000));
/** Bé `seat` tới vật rồi bấm một lần. */
export function use(w: World, seat: number, s: Spawn) {
  put(w, seat, s);
  safe(w);
  w.step(press(w.heroes.length, seat));
  w.step(idle(w.heroes.length));
}
export const present = (w: World) => w.heroes.map((h, i) => (h.removed ? -1 : i)).filter((i) => i >= 0);
/** Vai của ghế ở màn này (đội ≥ 2). */
export function roleOf(w: World, seat: number) {
  const roles = w.coopRoles(w.quests.find((q) => q.templateId === 'st_role')!);
  return w.heroes.length < 2 ? null : (roles.find((r) => seatHasRole(r, roles, w.heroes.length, seat)) ?? null);
}
/**
 * Làm đúng MỘT việc còn dở (một lượt bấm có tác dụng) bằng bé đang có mặt; đội đủ hai bé ở bước cùng gạt thì hai bé gạt liền nhau.
 * Trả false khi không còn việc nào làm được (đã xong hết, hoặc kẹt).
 */
export function act(w: World): boolean {
  const key = () => JSON.stringify([w.questDone.size, w.quests.map((q) => [q.progress, q.vals])]);
  const who = present(w);
  for (const q of w.quests) {
    if (isComplete(q) || w.stageLocked(q)) continue;
    for (const s of objs(w, q.id)) {
      if (w.questDone.has(s.id)) continue;
      const before = key();
      if (q.templateId === 'st_together' && !q.vals?.['solo'] && who.length >= 2) {
        const [a, b] = [who[0]!, who[who.length - 1]!];
        use(w, a, s);
        use(w, b, objs(w, q.id).find((x) => x.id !== s.id)!);
        return isComplete(q);
      }
      for (const seat of who) {
        use(w, seat, s);
        if (key() !== before) return true;
      }
    }
  }
  return false;
}
/** Làm tới hết (trần 60 lượt: gương xoay tối đa 3 lượt mỗi cái). */
export function finish(w: World) {
  for (let i = 0; i < 60 && act(w); i++);
  return w.quests.every(isComplete);
}
export const completes = (w: World) => w.drainEvents().filter((e) => e.type === 'storyComplete').length;
export const down = (w: World, seat: number) => {
  const h = w.heroes[seat]!;
  h.hp = 0;
  h.setState('down', w.time);
  h.downedUntil = w.time + 100;
};
/** Số việc (lượt `act`) của một ván `n` bé — dùng làm các mốc cho ma trận bạn rớt. */
export function actions(id: string, n: number) {
  const w = mkZone(id, n);
  let k = 0;
  while (k < 60 && act(w)) k++;
  return k;
}
/** Đưa ván tới lúc nặng nhất về tin: cổng quái sinh đủ, rồi MỌI quái bị mọi bé đánh. */
export function hurtAll(w: World) {
  const gate = w.level.spawns.find((s) => s.kind === 'spawner');
  for (let i = 0; i < 900; i++) {
    if (gate) w.heroes.forEach((_, seat) => put(w, seat, gate));
    safe(w);
    w.step(idle(w.heroes.length));
  }
  for (const e of [...w.enemies]) for (let seat = 0; seat < w.heroes.length; seat++) w.hitEnemy(e, 1, w.heroes[seat]!.pos, 20, 30, { seat });
  w.step(idle(w.heroes.length));
  return w;
}
