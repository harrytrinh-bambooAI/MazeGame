// K-260101-432 · Xe Mỏ bằng đường thật: hai bé chỉ ĐI (mx / my) và bấm E; tự đạp công tắc mở cửa pha lê, dẫn xe qua ba ga.
// Không dịch chuyển, không sửa lưới. Quái bị bỏ đi và hai bé giữ khiên: bài kiểm đường, chìa, cửa, công tắc — không kiểm đánh.
import { describe, expect, it } from 'vitest';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Tile, TILE } from '@/sim/grid';
import type { Spawn } from '@/sim/level';
import { seatHasRole } from '@/sim/quests';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { content, idle, press } from '@/sim/quests/coopKit';

const CLS = ['guardian', 'ranger'] as const;
const mk = (seed: string) =>
  new World(resolveLevel(content, `gen:crystal_mine:${seed}|s=coop_mine`, 15, undefined, 2).level, content, { seed: 's', party: CLS.map((c) => ({ stats: referenceHeroStats(content, c, 15) })), coopQuests: true, partyCap: 6 });
const tileOf = (p: { x: number; y: number }) => ({ tx: Math.floor(p.x / TILE), ty: Math.floor(p.y / TILE) });
type T = { tx: number; ty: number; press?: boolean };

function drive(seed: string) {
  const w = mk(seed);
  const switches = w.level.spawns.filter((s) => s.kind === 'cswitch');
  const doors = w.level.spawns.filter((s) => s.kind === 'cdoor');
  const group = (s: Spawn) => String(s.data?.['blocks'] ?? s.data?.['opens']);
  const opened = (g: string) => doors.filter((d) => group(d) === g).every((d) => !w.grid.isSolid(d.tx, d.ty));
  let steps = 0;
  let stepped = 0;
  const key = (t: T) => t.ty * w.grid.w + t.tx;
  /** Đường đi theo ô không đặc; `avoid` = ô công tắc không muốn đạp lại. */
  const path = (from: T, to: T, avoid: Set<number>): T[] | null => {
    const prev = new Map<number, number>([[key(from), -1]]);
    const q = [key(from)];
    for (let i = 0; i < q.length && !prev.has(key(to)); i++) {
      const x = q[i]! % w.grid.w, y = Math.floor(q[i]! / w.grid.w);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const t = { tx: x + dx, ty: y + dy };
        if (prev.has(key(t)) || w.grid.isSolid(t.tx, t.ty) || (avoid.has(key(t)) && key(t) !== key(to))) continue;
        prev.set(key(t), q[i]!);
        q.push(key(t));
      }
    }
    if (!prev.has(key(to))) return null;
    const out: T[] = [];
    for (let k = key(to); k >= 0; k = prev.get(k)!) out.unshift({ tx: k % w.grid.w, ty: Math.floor(k / w.grid.w) });
    return out;
  };
  /** Công tắc cửa đã mở: đạp lại sẽ đóng. */
  const keep = () => new Set(switches.filter((s) => opened(group(s))).map(key));
  const route = (from: T, to: T) => path(from, to, keep()) ?? path(from, to, new Set());
  const dir = (seat: number, t: T) => {
    const h = w.heroes[seat]!;
    const p = route(tileOf(h.pos), t);
    if (!p) return { mx: 0, my: 0, ok: false };
    // Đi qua tâm ô: lệch khỏi tâm ô đang đứng theo trục vuông góc thì chỉnh trước, kẻo vướng góc tường.
    const cur = p[0]!, nxt = p[1] ?? p[0]!;
    const cx = cur.tx * TILE + TILE / 2, cy = cur.ty * TILE + TILE / 2;
    let tx = nxt.tx * TILE + TILE / 2, ty = nxt.ty * TILE + TILE / 2;
    if (nxt.tx !== cur.tx && Math.abs(h.pos.y - cy) > 10) (tx = h.pos.x), (ty = cy);
    else if (nxt.ty !== cur.ty && Math.abs(h.pos.x - cx) > 10) (ty = h.pos.y), (tx = cx);
    const dx = tx - h.pos.x, dy = ty - h.pos.y, len = Math.hypot(dx, dy);
    return len < 4 ? { mx: 0, my: 0, ok: true } : { mx: dx / len, my: dy / len, ok: true };
  };
  const step = (targets: (T | null)[], interact: number[] = []) => {
    w.enemies.length = 0; // bài kiểm đường và cửa: bỏ quái
    w.heroes.forEach((h) => (h.iframesUntil = w.time + 1000));
    const atDoor = targets.flatMap((t, seat) => {
      const h = w.heroes[seat]!;
      return t?.press && steps % 10 === 0 && Math.hypot((t.tx + 0.5) * TILE - h.pos.x, (t.ty + 0.5) * TILE - h.pos.y) < 20 ? [seat] : [];
    });
    const who = [...interact, ...atDoor];
    const inputs = who.length ? press(2, ...who) : idle(2);
    targets.forEach((t, seat) => {
      if (!t) return;
      const d = dir(seat, t);
      inputs[seat]!.mx = d.mx;
      inputs[seat]!.my = d.my;
    });
    w.step(inputs);
    steps++;
  };
  /** Bé `seat` muốn tới `to`: chưa có đường thì đi đạp công tắc còn tắt mà tới được. Trả về ô cần đi, null = bó tay. */
  const memo: Record<string, { at: number; v: T | null }> = {};
  const via = (seat: number, to: T): T | null => {
    const k = `${seat}:${key(to)}`;
    if (memo[k] && steps - memo[k]!.at < 10) return memo[k]!.v;
    const v = viaNow(seat, to);
    memo[k] = { at: steps, v };
    return v;
  };
  const viaNow = (seat: number, to: T): T | null => {
    const from = tileOf(w.heroes[seat]!.pos);
    if (route(from, to)) return to;
    return unlock(seat);
  };
  /** Mở đường như bé làm: nhặt chìa, tới cửa khoá bấm E, hoặc đạp công tắc còn tắt. */
  const unlock = (seat: number): T | null => {
    const from = tileOf(w.heroes[seat]!.pos);
    for (const k of w.keysOnGround) if (route(from, k)) return k;
    if (w.partyKeys > 0)
      for (const d of w.level.spawns.filter((p) => p.kind === 'door' && w.grid.get(p.tx, p.ty) === Tile.Door))
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const t = { tx: d.tx + dx, ty: d.ty + dy };
          if (!w.grid.isSolid(t.tx, t.ty) && route(from, t)) return { ...t, press: true } as T;
        }
    const cand = switches
      .filter((s) => !opened(group(s)))
      .map((s) => ({ s, p: route(from, s) }))
      .filter((c): c is { s: Spawn; p: T[] } => !!c.p && !on.has(c.s.id))
      .sort((a, b) => a.p.length - b.p.length)[0];
    if (!cand) return null;
    if (cand.p.length <= 1) (on.add(cand.s.id), stepped++);
    return cand.s;
  };
  const on = new Set<string>();
  const LIMIT = 60 * 400;
  const fail = (why: string) => ({ seed, ok: false, why, switches: switches.length, doors: doors.length, stepped, steps, q: w.quests.map((q) => q.progress) });
  // Hai bước vai: bé đúng vai đi tới từng vật, bấm E.
  for (const id of ['s1', 's2']) {
    const q = w.quests.find((x) => x.id === id)!;
    for (const s of w.level.spawns.filter((p) => p.questId === id && p.kind === 'beacon')) {
      const seat = [0, 1].find((n) => seatHasRole(String(s.data?.['role']), w.coopRoles(q), 2, n))!;
      while (!w.questDone.has(s.id)) {
        if (steps > LIMIT) return fail(`hết giờ ở ${id} vật ${s.tx},${s.ty}`);
        const goal = via(seat, s);
        if (!goal) return fail(`không có đường / công tắc tới vật ${id} ${s.tx},${s.ty}`);
        const h = w.heroes[seat]!;
        const near = goal === s && Math.hypot((s.tx + 0.5) * TILE - h.pos.x, (s.ty + 0.5) * TILE - h.pos.y) < 40;
        const t: (T | null)[] = [null, null];
        t[seat] = goal;
        step(t, near && steps % 10 === 0 ? [seat] : []);
      }
    }
  }
  const s3 = w.quests.find((x) => x.id === 's3')!;
  while (s3.progress < s3.target) {
    if (steps > LIMIT) return fail(`hết giờ ở hộ tống, xe ${JSON.stringify(tileOf(w.cart!.pos))}`);
    const cart = tileOf(w.cart!.pos);
    const stop = w.level.spawns.find((p) => p.questId === 's3' && p.kind === 'stop' && !w.questDone.has(p.id))!;
    const road = route(cart, stop);
    let goal: T;
    if (road) {
      const far = (t: T) => Math.hypot((t.tx + 0.5) * TILE - w.cart!.pos.x, (t.ty + 0.5) * TILE - w.cart!.pos.y) / TILE;
      goal = road.slice(0, 7).reverse().find((t) => far(t) > 2.1 && far(t) < 8.5) ?? road[road.length - 1]!;
    } else {
      // Xe chưa có đường tới ga: bé đi mở đường.
      const need = unlock(0) ?? unlock(1);
      if (!need) return fail(`xe ${cart.tx},${cart.ty} không có đường tới ga ${stop.tx},${stop.ty}, hết cách mở`);
      goal = need;
    }
    const a = via(0, goal), b = via(1, goal);
    if (!a && !b) return fail(`hai bé không tới được ${goal.tx},${goal.ty}`);
    step([a, b]);
  }
  return { seed, ok: true, why: '', switches: switches.length, doors: doors.length, stepped, steps, q: w.quests.map((q) => q.progress) };
}

// Phần DỞ, dời sang 1.0.4. Chạy tay: REALPATH=1 npx vitest run tests/unit/coop_mine_realpath_432.test.ts --testTimeout=1500000 (~5 phút).
describe.skipIf(!process.env['REALPATH'])('K-432 · Xe Mỏ bằng đường thật', () => {
  it('hai bé tự mở cửa pha lê bằng công tắc và đưa xe qua ba ga (30 bản đồ)', () => {
    const out = Array.from({ length: 30 }, (_, i) => {
      const r = drive(`k432m${i}`);
      console.log(JSON.stringify(r));
      return r;
    });
    expect(out.filter((r) => !r.ok)).toEqual([]);
  });
});
