// Vùng 3 · Đầm Sương: Nấm Phun Bào Tử (lob + mây làm chậm), Nấm Lao Sương (burrow). Nấm Đèn (support/heal) ở `support.ts`.
// Tách từ `src/sim/enemyAttacks.ts` (refactor thuần). Dùng chung: `./shared`.
import { TILE } from '../grid';
import { common, dist, registerBehavior } from '../enemy';
import { ambush, keepDistance, ready, recover, strike, tele, telegraph, warnE } from './shared';

// ---------------------------------------------------------------- bào tử rơi + mây làm chậm

registerBehavior('lob', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  const h = w.targetOf(e);
  const R = (a.radiusTiles ?? 1.1) * TILE;
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    const t = e.target;
    w.emit({ type: 'enemyAttack', uid: e.uid });
    strike(e, w, { type: 'circle', from: t, radius: R }, t);
    const ms = a.lingerMs ?? 2500;
    w.heroSlowZones.push({ x: t.x, y: t.y, r: R, until: w.time + ms, mul: a.slowMul ?? 0.6 });
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'spore_cloud', x: t.x, y: t.y, radius: R, ms });
    e.setState('recover', w.time, a.recoverMs);
    return;
  }
  if (recover(e, w)) return;
  const canSee = w.grid.lineOfSight(e.pos.x, e.pos.y, h.pos.x, h.pos.y);
  if (canSee && dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h)) {
    e.target = { ...h.pos };
    e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
    const ms = tele(e);
    warnE(e, w, { type: 'circle', from: { ...e.target }, radius: R }, ms);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'spore_lob', x: e.pos.x, y: e.pos.y, x2: e.target.x, y2: e.target.y, ms });
    telegraph(e, w, ms);
    return;
  }
  keepDistance(e, w, dt, canSee);
});

registerBehavior('burrow', ambush('burrow'));
