// Biến thể riêng của từng hình vọng ở đấu trường ký ức (bible 9 · SQ-CANH-02/03/04). Gắn thêm vào boss vùng như một
// "bài tập" — không sửa đòn gốc, không bao giờ thua vì bài tập (chỉ mất phần thưởng chiến thuật); mọi thay đổi có báo trước.
//  · CANH-02 Cua: Gương dẫn sáng — còn vỏ thì tia gương chiếu vào cua (+30% sát thương). Cua bắn mảnh pha lê vào gương
//    (vòng cam 1,5 s); đứng sát gương (≤ 1,6 ô) lúc mảnh rơi = che được, không thì gương mất 1 lớp vỏ. Hết vỏ → đứng
//    cạnh gương 2 s để dựng lại.
//  · CANH-03 Nấm: Mưa bào tử mỗi 14 s, báo trước 3 s bằng 2 mái nấm mới (nhấp nháy); đứng dưới mái lúc mưa rơi = an toàn.
//  · CANH-04 Hiệp sĩ: hình nhân đi về phía cửa; cửa đóng thì chờ. Đứng trên tấm gạt 1 s → cửa mở 5 s. Mỗi hình nhân qua
//    cửa → hiệp sĩ quay sang canh lối mở 4 s (nhận thêm 50% sát thương).
import { Grid, TILE, type Vec } from '../grid';
import type { Hero } from '../hero';
import type { World } from '../world';
import type { BossBase, BossProp } from './base';

export interface EchoTrial {
  update(w: World, b: BossBase): void;
  props(w: World, b: BossBase): BossProp[];
  /** Gợi ý gấp (đang báo trước); null = để boss tự gợi ý. */
  tip(w: World, b: BossBase): string | null;
  botHint(w: World, b: BossBase, h: Hero): { goal: Vec; hold?: boolean; attack?: Vec } | null;
  damageMul(w: World, b: BossBase): number;
  onReset(): void;
}

type TrialCtor = (w: World, b: BossBase) => EchoTrial;
const TRIALS = new Map<string, TrialCtor>();

export function echoTrialFor(questId: string, w: World, b: BossBase): EchoTrial | null {
  return TRIALS.get(questId)?.(w, b) ?? null;
}

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const tileCenter = (tx: number, ty: number): Vec => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });

/** Ô nền đi tới được từ p (BFS), cách p trong [minT, maxT] ô, xa boss ≥ 2,5 ô. */
function reachable(w: World, p: Vec, minT: number, maxT: number, avoid: Vec | null): Vec[] {
  const g = w.grid;
  const sx = Grid.tileOf(p.x);
  const sy = Grid.tileOf(p.y);
  const seen = new Set<number>([sy * g.w + sx]);
  const q: [number, number, number][] = [[sx, sy, 0]];
  const out: Vec[] = [];
  while (q.length) {
    const [x, y, d] = q.shift()!;
    if (d >= minT && d <= maxT) {
      const c = tileCenter(x, y);
      // Ô thoáng: 4 ô kề đều đi được (đứng không bị kẹt góc).
      const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !g.isSolid(x + dx!, y + dy!));
      if (open && (!avoid || dist(c, avoid) >= 2.5 * TILE)) out.push(c);
    }
    if (d >= maxT) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const k = ny * g.w + nx;
      if (seen.has(k) || g.isSolid(nx, ny)) continue;
      seen.add(k);
      q.push([nx, ny, d + 1]);
    }
  }
  return out;
}

const heroStart = (w: World): Vec => {
  const s = w.level.spawns.find((x) => x.kind === 'hero');
  return s ? tileCenter(s.tx, s.ty) : { ...w.hero.pos };
};

/** Hướng đơn vị từ chỗ boss đứng về phía lối vào (chỗ xuất phát của người chơi). */
function toward(w: World, b: BossBase): Vec {
  const s = heroStart(w);
  const dx = s.x - b.home.x;
  const dy = s.y - b.home.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

/** Ô nền gần điểm p nhất mà đi tới được từ chỗ xuất phát. */
function spotNear(w: World, p: Vec): Vec {
  const all = reachable(w, heroStart(w), 0, 40, null);
  let best = all[0] ?? heroStart(w);
  for (const c of all) if (dist(c, p) < dist(best, p)) best = c;
  return best;
}

// ───────────────────────── CANH-02 · Gương dẫn sáng (Cua Pha Lê) ─────────────────────────
export const MIRROR = { shells: 3, shotEveryMs: 9000, warnMs: 1500, guardTiles: 1.6, repairMs: 2000, bonus: 1.3 };

TRIALS.set('SQ-CANH-02', (w, b) => {
  // Gương trong đấu trường: cách chỗ boss đứng 3,5 ô về phía lối vào (không đặt trong hành lang vào phòng).
  const t = toward(w, b);
  const pos = spotNear(w, { x: b.home.x + t.x * 3.5 * TILE, y: b.home.y + t.y * 3.5 * TILE });
  let shells = MIRROR.shells;
  let nextShot = -1;
  let landAt = -1;
  let repairSince = -1;
  // Che gương / dựng lại gương: BẤT KỲ bé còn đứng ở đủ gần là được (không cộng dồn).
  const guarded = () => w.heroes.some((h) => h.state !== 'down' && dist(h.pos, pos) <= MIRROR.guardTiles * TILE);
  return {
    update(world, boss) {
      const now = world.time;
      if (nextShot < 0) nextShot = now + MIRROR.shotEveryMs / 2;
      if (shells > 0 && landAt < 0 && now >= nextShot) {
        landAt = now + MIRROR.warnMs;
        boss.warn(world, { type: 'circle', from: { ...pos }, radius: TILE * 0.5 }, MIRROR.warnMs);
        world.emit({ type: 'bossFx', fx: 'mirror_threat', x: pos.x, y: pos.y });
      }
      if (landAt >= 0 && now >= landAt) {
        landAt = -1;
        nextShot = now + MIRROR.shotEveryMs;
        if (guarded()) world.emit({ type: 'bossFx', fx: 'mirror_guard', x: pos.x, y: pos.y });
        else {
          shells--;
          world.emit({ type: 'bossFx', fx: shells > 0 ? 'mirror_crack' : 'mirror_break', x: pos.x, y: pos.y });
        }
      }
      if (shells === 0) {
        const near = world.heroes.some((h) => h.state !== 'down' && dist(h.pos, pos) <= TILE * 0.9);
        if (!near) repairSince = -1;
        else {
          if (repairSince < 0) repairSince = now;
          if (now - repairSince >= MIRROR.repairMs) {
            shells = MIRROR.shells;
            repairSince = -1;
            nextShot = now + MIRROR.shotEveryMs;
            world.emit({ type: 'bossFx', fx: 'mirror_fix', x: pos.x, y: pos.y });
          }
        }
      }
    },
    props(world, boss) {
      const out: BossProp[] = [{ kind: 'emirror', x: pos.x, y: pos.y, on: shells > 0, p: shells / MIRROR.shells }];
      if (shells > 0 && boss.alive) out.push({ kind: 'beam', x: pos.x, y: pos.y, w: boss.pos.x, h: boss.pos.y });
      if (landAt >= 0) out.push({ kind: 'guard', x: pos.x, y: pos.y, w: MIRROR.guardTiles * TILE, on: guarded() });
      if (shells === 0) out.push({ kind: 'pad', x: pos.x, y: pos.y, p: repairSince < 0 ? 0 : Math.min(1, (world.time - repairSince) / MIRROR.repairMs) });
      return out;
    },
    tip() {
      if (landAt >= 0) return 'Mảnh pha lê bay về gương — đứng sát gương để che!';
      if (shells === 0) return 'Gương vỡ vỏ — đứng cạnh gương 2 giây để dựng lại tia sáng.';
      return null;
    },
    botHint(world) {
      if (landAt >= 0 || shells === 0) {
        // Che: đứng ngay cạnh gương (ngoài vòng cam); sửa: đứng lên gương khi không có mảnh đang bay.
        const goal = shells === 0 && landAt < 0 ? pos : spotNear(world, { x: pos.x + TILE, y: pos.y });
        return { goal, hold: true };
      }
      return null;
    },
    damageMul: () => (shells > 0 ? MIRROR.bonus : 1),
    onReset() {
      landAt = -1;
      nextShot = -1;
      repairSince = -1;
    },
  };
});

// ───────────────────────── CANH-03 · Mái nấm đổi chỗ (Nấm Khổng Lồ) ─────────────────────────
export const SHELTER = { everyMs: 14000, warnMs: 3000, radiusTiles: 1.3, count: 2 };

TRIALS.set('SQ-CANH-03', () => {
  let shelters: Vec[] = [];
  let rainAt = -1;
  let nextWarn = -1;
  const inside = (p: Vec) => shelters.some((s) => dist(p, s) <= SHELTER.radiusTiles * TILE);
  return {
    update(world, boss) {
      const now = world.time;
      if (nextWarn < 0) nextWarn = now + SHELTER.everyMs / 2;
      if (rainAt < 0 && now >= nextWarn) {
        // Mái mới mọc ở chỗ đi tới được (3–6 ô quanh người chơi, xa boss) — chọn theo rng của mô phỏng (tất định).
        const focus = boss.target(world); // mái mọc quanh bé đang bị nhắm; bé khác chạy tới (mưa rơi trúng mọi bé ngoài mái)
        const cands = reachable(world, focus.pos, 3, 6, boss.pos);
        const pool = cands.length ? cands : reachable(world, focus.pos, 1, 8, null);
        shelters = [];
        for (let i = 0; i < SHELTER.count && pool.length; i++) {
          const k = Math.floor(world.rng.next() * pool.length);
          shelters.push(pool.splice(k, 1)[0]!);
        }
        rainAt = now + SHELTER.warnMs;
        world.emit({ type: 'bossFx', fx: 'spore_warn', x: focus.pos.x, y: focus.pos.y });
      }
      if (rainAt >= 0 && now >= rainAt) {
        rainAt = -1;
        nextWarn = now + SHELTER.everyMs;
        const f2 = boss.target(world);
        world.emit({ type: 'bossFx', fx: 'spore_rain', x: f2.pos.x, y: f2.pos.y });
        for (const h of world.heroes) if (h.state !== 'down' && !inside(h.pos)) world.damageHero(boss.atk, { x: h.pos.x, y: h.pos.y - 1 }, 0, h);
      }
    },
    props(world) {
      return shelters.map((s) => ({ kind: 'shelter', x: s.x, y: s.y, w: SHELTER.radiusTiles * TILE, on: rainAt < 0, p: rainAt < 0 ? 1 : 1 - (rainAt - world.time) / SHELTER.warnMs }));
    },
    tip() {
      return rainAt >= 0 ? 'Mưa bào tử sắp rơi — chạy vào dưới mái nấm đang nhấp nháy!' : null;
    },
    botHint(_world, _boss, h) {
      if (rainAt < 0 || !shelters.length) return null;
      let best = shelters[0]!;
      for (const s of shelters) if (dist(s, h.pos) < dist(best, h.pos)) best = s;
      return { goal: best, hold: true };
    },
    damageMul: () => 1,
    onReset() {
      rainAt = -1;
      nextWarn = -1;
      shelters = [];
    },
  };
});

// ───────────────────────── CANH-04 · Cửa cho hình nhân (Hiệp Sĩ Máy) ─────────────────────────
export const DUMMY = { everyMs: 10000, speed: 0.9 * TILE, plateMs: 1000, openMs: 5000, guardMs: 4000, bonus: 1.5, max: 2 };

TRIALS.set('SQ-CANH-04', (w, b) => {
  // Trong đấu trường: cửa ở một bên tường (lệch 5 ô sang ngang, 2 ô về phía lối vào), hình nhân xuất phát ở bên đối diện;
  // tấm gạt nằm giữa cửa và chỗ boss.
  const t = toward(w, b);
  const side = { x: -t.y, y: t.x };
  const at = (s: number, f: number) => ({ x: b.home.x + side.x * s * TILE + t.x * f * TILE, y: b.home.y + side.y * s * TILE + t.y * f * TILE });
  const gate = spotNear(w, at(5, 2));
  const from = spotNear(w, at(-5, 2));
  const plate = spotNear(w, { x: gate.x + (b.home.x - gate.x) * 0.35, y: gate.y + (b.home.y - gate.y) * 0.35 });
  let dummies: { pos: Vec; t: number; dir: Vec; moving: boolean }[] = [];
  let nextDummy = -1;
  let openUntil = -1;
  let plateSince = -1;
  let guardUntil = -1;
  return {
    update(world) {
      const now = world.time;
      const dt = 1 / 60;
      if (nextDummy < 0) nextDummy = now + 2000;
      if (now >= nextDummy && dummies.length < DUMMY.max) {
        dummies.push({ pos: { ...from }, t: now, dir: { x: 1, y: 0 }, moving: false });
        nextDummy = now + DUMMY.everyMs;
        world.emit({ type: 'bossFx', fx: 'dummy_spawn', x: from.x, y: from.y });
      }
      const open = now < openUntil;
      for (const d of dummies) {
        const dx = gate.x - d.pos.x;
        const dy = gate.y - d.pos.y;
        const len = Math.hypot(dx, dy);
        const stopAt = open ? 0 : TILE * 0.9;
        d.moving = false;
        if (len <= stopAt + 1) continue;
        d.moving = true;
        d.dir = { x: dx / len, y: dy / len };
        const step = Math.min(len - stopAt, DUMMY.speed * dt);
        d.pos = { x: d.pos.x + (dx / len) * step, y: d.pos.y + (dy / len) * step };
      }
      const through = dummies.filter((d) => open && dist(d.pos, gate) <= 2);
      if (through.length) {
        dummies = dummies.filter((d) => !through.includes(d));
        guardUntil = now + DUMMY.guardMs;
        world.emit({ type: 'bossFx', fx: 'dummy_pass', x: gate.x, y: gate.y });
      }
      const onPlate = world.heroes.some((h) => h.state !== 'down' && dist(h.pos, plate) <= TILE * 0.6);
      if (!onPlate || open) plateSince = -1;
      else {
        if (plateSince < 0) plateSince = now;
        if (now - plateSince >= DUMMY.plateMs) {
          openUntil = now + DUMMY.openMs;
          plateSince = -1;
          world.emit({ type: 'bossFx', fx: 'gate_open', x: gate.x, y: gate.y });
        }
      }
    },
    props(world) {
      const open = world.time < openUntil;
      const out: BossProp[] = [
        { kind: 'egate', x: gate.x, y: gate.y, on: open, p: open ? (openUntil - world.time) / DUMMY.openMs : 0 },
        { kind: 'switch', x: plate.x, y: plate.y, on: open, p: plateSince < 0 ? 0 : Math.min(1, (world.time - plateSince) / DUMMY.plateMs) },
      ];
      for (const d of dummies) out.push({ kind: 'dummy', x: d.pos.x, y: d.pos.y, on: dist(d.pos, gate) <= TILE, dir: d.dir, p: d.moving ? 1 : 0 });
      if (world.time < guardUntil) out.push({ kind: 'zone', x: gate.x, y: gate.y, w: TILE * 1.2, on: true });
      return out;
    },
    tip(world) {
      const waiting = dummies.some((d) => dist(d.pos, gate) <= TILE);
      if (world.time < guardUntil) return 'Hiệp sĩ quay sang canh lối mở — đánh ngay!';
      if (waiting && world.time >= openUntil) return 'Hình nhân chờ ở cửa — đứng lên tấm gạt 1 giây để mở.';
      return null;
    },
    botHint(world) {
      const waiting = dummies.some((d) => dist(d.pos, gate) <= TILE);
      return waiting && world.time >= openUntil ? { goal: plate, hold: true } : null;
    },
    damageMul: (world) => (world.time < guardUntil ? DUMMY.bonus : 1),
    onReset() {
      dummies = [];
      nextDummy = -1;
      openUntil = -1;
      plateSince = -1;
      guardUntil = -1;
    },
  };
});
