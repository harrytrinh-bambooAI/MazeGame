// Vùng 2 · Mỏ Pha Lê: Golem Đấm Thạch (slam), Tinh Thể Phóng Mảnh (fan), tinh anh Golem Thạch Anh Tím (quartz).
// Trụ Cộng Hưởng (support/ward) ở `support.ts`. Dùng chung: `./shared` (khuôn slam chép sang đây cho Thạch Anh Tím, không sửa shared).
import { common, dist, moveToward, registerBehavior, type Enemy } from '../enemy';
import { Grid, TILE, type Vec } from '../grid';
import type { TelegraphShape } from '../types';
import type { World } from '../world';
import { aroundSelf, MIN_TELEGRAPH_MS, ready, recover, shooterLike, strike, tele, telegraph, warnE } from './shared';

registerBehavior('slam', aroundSelf('slam'));
registerBehavior('fan', shooterLike('fan'));

// ---------------------------------------------------------------- Golem Thạch Anh Tím (US-M4MINE-12)

/** Nạp trước hàng gai (AC-M4MINE-12-2: 1,0 s; không dưới sàn 0,9 s). */
export const QUARTZ_CHARGE_MS = 1000;
/** Mỗi gai đứng như tường tạm (AC-M4MINE-12-2: 3,0 s). */
export const QUARTZ_SPIKE_MS = 3000;
/** Gai mọc dần: gai kế mọc sau gai trước bấy nhiêu ms (ô cam của gai đó vẫn sáng tới lúc mọc). */
export const QUARTZ_SPIKE_STEP_MS = 150;
/** Số mảnh vỏ tách ra khi biến hình (AC-M4MINE-12-1). */
export const QUARTZ_SHELLS = 4;

interface QuartzState {
  /** Đã phát 4 mảnh vỏ (một lần mỗi trận). */
  shelled: boolean;
  /** Đòn kế sau biến hình là hàng gai (xen kẽ với đấm đất). */
  spikeNext: boolean;
  /** Đang ra đòn hàng gai. */
  spiking: boolean;
  /** Tâm các ô của chuỗi gai (từ quái về phía Bé), hướng chuỗi. */
  chain: Vec[];
  dir: Vec;
  /** Số gai đã mọc trong đòn này. */
  risen: number;
}
const quartzState = new WeakMap<Enemy, QuartzState>();
function qs(e: Enemy): QuartzState {
  let s = quartzState.get(e);
  if (!s) quartzState.set(e, (s = { shelled: false, spikeNext: true, spiking: false, chain: [], dir: { x: 0, y: 1 }, risen: 0 }));
  return s;
}

/** Chuỗi ô từ quái về phía `to` (bước 1 ô), dừng ở ô đặc; tối đa `n` ô. */
function spikeChain(w: World, from: Vec, dir: Vec, n: number): Vec[] {
  const out: Vec[] = [];
  const seen = new Set<string>([`${Grid.tileOf(from.x)},${Grid.tileOf(from.y)}`]);
  for (let i = 1; out.length < n && i <= n + 1; i++) {
    const tx = Grid.tileOf(from.x + dir.x * TILE * i);
    const ty = Grid.tileOf(from.y + dir.y * TILE * i);
    if (w.grid.isSolid(tx, ty)) break;
    const k = `${tx},${ty}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });
  }
  return out;
}

/** Bắt đầu đòn hàng gai: nạp 1,0 s, chuỗi ô cam về phía Bé (ô xa sáng lâu hơn, tới lúc gai của ô đó mọc). */
function beginSpikes(e: Enemy, w: World, st: QuartzState, h: Vec): boolean {
  const len = Math.hypot(h.x - e.pos.x, h.y - e.pos.y) || 1;
  const dir = { x: (h.x - e.pos.x) / len, y: (h.y - e.pos.y) / len };
  // Chuỗi dừng ở ô Bé đang đứng (không mọc vượt qua Bé), tối đa `count` ô.
  const chain = spikeChain(w, e.pos, dir, Math.min(e.def.attack.count ?? 5, Math.max(1, Math.round(len / TILE))));
  if (chain.length === 0) return false;
  st.spiking = true;
  st.chain = chain;
  st.dir = dir;
  st.risen = 0;
  e.hitMask = 0;
  e.face(dir.x, dir.y);
  const ms = Math.max(MIN_TELEGRAPH_MS, QUARTZ_CHARGE_MS);
  w.emit({ type: 'enemyFx', uid: e.uid, fx: 'quartz_charge', x: e.pos.x, y: e.pos.y, ms, dir });
  chain.forEach((c, i) => warnE(e, w, { type: 'circle', from: { ...c }, radius: TILE * 0.5 }, ms + i * QUARTZ_SPIKE_STEP_MS));
  telegraph(e, w, ms);
  return true;
}

/** Gai mọc ở ô `i`: trúng Bé đứng trên ô đó, rồi đứng 3,0 s như tường tạm (chặn quái đi qua, chặn đạn và đòn bay ngang qua). */
function riseSpike(e: Enemy, w: World, st: QuartzState, i: number) {
  const c = st.chain[i]!;
  const shape: TelegraphShape = { type: 'circle', from: c, radius: TILE * 0.5 };
  if (strike(e, w, shape, c)) e.attackHit = true;
  const perp = { x: -st.dir.y, y: st.dir.x };
  const half = TILE * 0.45;
  w.barriers.push({
    id: -(e.uid * 32 + i + 1),
    a: { x: c.x - perp.x * half, y: c.y - perp.y * half },
    b: { x: c.x + perp.x * half, y: c.y + perp.y * half },
    until: w.time + QUARTZ_SPIKE_MS,
    fx: 'spike',
    ownerSeat: -1,
    blocksMove: true,
    blocksHits: true,
    half: TILE * 0.3,
  });
  w.emit({ type: 'enemyFx', uid: e.uid, fx: 'quartz_spike', x: c.x, y: c.y, ms: QUARTZ_SPIKE_MS, dir: st.dir });
}

/**
 * Golem Thạch Anh Tím (tinh anh Mỏ, M4-REGIONS §2.1): trước biến hình đấm đất như Golem Đấm Thạch. ≤ 50% máu biến hình (bất tử,
 * chung `common`) và tách 4 mảnh vỏ lộ lõi; sau đó xen kẽ: hàng gai (nạp 1,0 s → gai mọc dần theo chuỗi ô cam về phía Bé,
 * mỗi gai đứng 3,0 s chặn đạn) và đấm đất.
 */
registerBehavior('quartz', (e, w, dt) => {
  const st = qs(e);
  const busy = common(e, w, dt);
  if (e.transformed && !st.shelled) {
    st.shelled = true;
    for (let k = 0; k < QUARTZ_SHELLS; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      const dir = { x: Math.cos(a), y: Math.sin(a) };
      w.emit({ type: 'enemyFx', uid: e.uid, fx: 'quartz_shell', x: e.pos.x + dir.x * e.radius, y: e.pos.y + dir.y * e.radius, dir });
    }
  }
  if (busy) return;
  const a = e.def.attack;
  if (st.spiking) {
    if (e.state === 'telegraph') {
      if (w.time < e.stateUntil) return;
      w.emit({ type: 'enemyAttack', uid: e.uid });
      e.setState('attack', w.time, (st.chain.length - 1) * QUARTZ_SPIKE_STEP_MS);
    }
    if (e.state === 'attack') {
      while (st.risen < st.chain.length && w.time >= e.stateSince + st.risen * QUARTZ_SPIKE_STEP_MS) riseSpike(e, w, st, st.risen++);
      if (st.risen < st.chain.length) return;
      e.setState('recover', w.time, a.recoverMs);
    }
    // Hết đòn (hoặc bị ngắt): về nhịp thường, đòn kế là đấm đất.
    st.spiking = false;
    st.spikeNext = false;
    w.clearDangers(e);
    return;
  }
  // Đấm đất (chép khuôn `aroundSelf('slam')` ở shared.ts).
  const R = (a.radiusTiles ?? 1.5) * TILE;
  const shape: TelegraphShape = { type: 'circle', from: e.attackOrigin, radius: R };
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    w.emit({ type: 'enemyAttack', uid: e.uid });
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'shockwave', x: e.pos.x, y: e.pos.y, radius: R, ms: 300 });
    e.attackHit = strike(e, w, shape, e.pos);
    e.setState('recover', w.time, a.recoverMs);
    st.spikeNext = true;
    return;
  }
  if (recover(e, w)) return;
  const h = w.targetOf(e);
  if (e.transformed && st.spikeNext && ready(e, w, h) && dist(e.pos, h.pos) <= ((a.count ?? 5) + 0.5) * TILE && w.grid.lineOfSight(e.pos.x, e.pos.y, h.pos.x, h.pos.y)) {
    if (beginSpikes(e, w, st, h.pos)) return;
  }
  if (dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h) && w.grid.clearPath(e.pos, h.pos, e.radius)) {
    e.attackOrigin = { ...e.pos };
    e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
    const ms = tele(e);
    warnE(e, w, { type: 'circle', from: { ...e.pos }, radius: R }, ms);
    telegraph(e, w, ms);
    return;
  }
  e.state = 'chase';
  moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
});
