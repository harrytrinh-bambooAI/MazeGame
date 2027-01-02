// TECH-103 mục 4 (N6): hình vật của bốn nhiệm vụ đội 1.0.3 — tra theo nhiệm vụ + bước, không theo vai. Chỉ đọc sim.
// Bước không có trong bảng (kể cả Hai Đèn, neo, gương, cổng quái) vẽ như cũ. Thứ tự bước khớp `coopQuests.json` (bài khoá ở coopProps.test).
import { Tile, TILE } from '@/sim/grid';
import type { Spawn } from '@/sim/level';
import { isComplete, seatHasRole } from '@/sim/quests';
import { INTERACT_RANGE, INTERACTIVE_QUEST, type World } from '@/sim/world';

type Pair = readonly [off: string, on: string];
const pair = (name: string): Pair => [`${name}_off`, `${name}_on`];
const LAMP = pair('light_pillar'); // hình đèn sẵn có của vùng

/** Nhiệm vụ → bước → hình tắt/bật; bước nhiều vật khác hình (hai đĩa) thì theo thứ tự vật. */
export const COOP_PROPS: Record<string, Record<string, readonly Pair[]>> = {
  coop_mine: { s1: [pair('coop_switch')], s2: [pair('coop_watch')] },
  coop_swamp: { s1: [LAMP], s2: [pair('coop_latch')] },
  coop_citadel: { s2: [pair('coop_bar')], s3: [pair('coop_room')] },
  coop_castle: { s2: [LAMP], s3: [pair('coop_bar')], s4: [pair('coop_sun'), pair('coop_moon')] },
};
export const COOP_CART = 'coop_mirror_cart';

const questOf = (w: World, o: Spawn) => w.quests.find((q) => q.id === o.questId);

/** Vật thuộc một nhiệm vụ đội 1.0.3 (có trong bảng). */
export const isNewCoopObject = (w: World, o: Spawn): boolean => (questOf(w, o)?.storyId ?? '') in COOP_PROPS;

export function coopPropOf(w: World, o: Spawn): Pair | null {
  const q = questOf(w, o);
  const pairs = q && COOP_PROPS[q.storyId ?? '']?.[q.id];
  if (!pairs) return null;
  const nth = w.level.spawns.filter((s) => s.questId === o.questId).findIndex((s) => s.id === o.id);
  return pairs[nth % pairs.length] ?? null;
}

export const coopCartOf = (w: World): string | null => (w.quests.some((q) => q.storyId === 'coop_mine') ? COOP_CART : null);

/** Cầu Gãy: ô sàn trống cạnh chốt cầu. Chỉ là hình trang trí, không đổi lối đi. */
export function coopBridgeSpot(w: World): { tx: number; ty: number } | null {
  const latch = w.level.spawns.find((s) => questOf(w, s)?.storyId === 'coop_swamp' && questOf(w, s)?.id === 's2');
  if (!latch) return null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const tx = latch.tx + dx;
    const ty = latch.ty + dy;
    if (w.grid.get(tx, ty) === Tile.Floor && !w.level.spawns.some((s) => s.tx === tx && s.ty === ty)) return { tx, ty };
  }
  return null;
}

/** Cầu liền khi mọi bước của Cầu Gãy đã xong. */
export const coopBridgeFrame = (w: World): string =>
  w.quests.filter((q) => q.storyId === 'coop_swamp').every(isComplete) ? 'coop_bridge_fixed' : 'coop_bridge_broken';

/** N8 (AC-103M-2-1): ghế `seat` vừa bấm vào vật vai của bạn → id vật để rung ở máy này; không thì null. Chỉ đọc sim. */
export function coopNudgeTarget(w: World, seat: number): string | null {
  const h = w.heroes[seat];
  if (!h || w.heroes.length < 2 || !w.isUp(h)) return null;
  // Cùng cách chọn vật với `World.interact`: vật chơi được đầu tiên còn chưa xong trong tầm.
  const o = w.questObjects.find((s) => INTERACTIVE_QUEST.has(s.kind) && !w.questDone.has(s.id) && Math.hypot((s.tx + 0.5) * TILE - h.pos.x, (s.ty + 0.5) * TILE - h.pos.y) <= INTERACT_RANGE + h.radius);
  if (!o || o.data?.mark !== 'role' || !isNewCoopObject(w, o)) return null;
  const q = questOf(w, o)!;
  return q.vals?.['solo'] || seatHasRole(String(o.data['role']), w.coopRoles(q), w.heroes.length, seat) ? null : o.id;
}
