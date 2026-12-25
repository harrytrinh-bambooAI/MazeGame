// Vùng 3 · Đầm Sương (M4-REGIONS §3.1): Nấm Pháo Bào Tử (`lob`: nạp hồng rồi bắn quả bào tử bay chậm, chạm tường vỡ 6 hạt),
// Nấm Búa Thép = Nấm Lao Sương trong code (`burrow`; tinh anh = Nấm Ảo Sương, chỉ ẩn trong mảng sương chưa xua),
// Nấm Khiên Mũ = Nấm Chiến Giáp (`shield_ram`: húc khiên như `rammer`, viền lóe trắng suốt lúc báo trước).
// Nấm Đèn (support/heal) ở `support.ts`. Khuôn `ambush` chép từ `./shared` sang đây để đổi riêng tinh anh Đầm (S3-a).
import { TILE, type Vec } from '../grid';
import { common, dirTo, dist, getBehavior, moveToward, registerBehavior, type Enemy } from '../enemy';
import { MIST_ID, type MistInstance } from '../mechanisms/mist';
import { center, type World } from '../world';
import { keepDistance, reach, ready, recover, strike, tele, telegraph, warnE } from './shared';

/** Số hạt khi quả bào tử vỡ (chạm tường / hết tầm), AC-M4SWAMP-10-2. */
export const SPORE_BURST = 6;

// ---------------------------------------------------------------- Nấm Pháo Bào Tử: nạp nòng rồi bắn quả bào tử bay chậm

registerBehavior('lob', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  const h = w.targetOf(e);
  const pr = a.projectileRadius ?? 8;
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    w.emit({ type: 'enemyAttack', uid: e.uid });
    // Quả bào tử bay chậm theo đường thẳng đã báo; vệt hồng vẽ theo đạn `spore` (lớp hình). Không để vũng/mây.
    w.fireProjectile(e, e.attackDir, 'spore', 1, SPORE_BURST);
    e.setState('recover', w.time, a.recoverMs);
    return;
  }
  if (recover(e, w)) return;
  const canSee = w.grid.clearPath(e.pos, h.pos, pr);
  if (canSee && dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h)) {
    e.attackDir = dirTo(e.pos, h.pos);
    e.attackOrigin = { ...e.pos };
    e.face(e.attackDir.x, e.attackDir.y);
    const ms = tele(e);
    const range = (a.projectileRangeTiles ?? 8) * TILE;
    warnE(e, w, { type: 'lane', from: { ...e.pos }, dir: { ...e.attackDir }, length: reach(w, e.pos, e.attackDir, range), width: (pr + 8) * 2 }, ms);
    // Nòng sáng hồng suốt lúc nạp (PD-412: 1,0 s).
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'spore_charge', x: e.pos.x, y: e.pos.y, dir: { ...e.attackDir }, ms });
    telegraph(e, w, ms);
    return;
  }
  keepDistance(e, w, dt, canSee);
});

// ---------------------------------------------------------------- Nấm Khiên Mũ: húc khiên, viền lóe trắng lúc báo trước

registerBehavior('shield_ram', (e, w, dt) => {
  const was = e.state;
  getBehavior('rammer')(e, w, dt);
  // Viền lóe trắng đúng bằng thời gian báo trước húc (PD-413: 0,7 s); chặn đòn trước / điểm yếu sau lưng do `def.shield`.
  if (was !== 'telegraph' && e.state === 'telegraph') {
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'shield_flash', x: e.pos.x, y: e.pos.y, dir: { ...e.attackDir }, ms: e.stateUntil - w.time });
  }
});

// ---------------------------------------------------------------- Nấm Búa Thép / tinh anh Nấm Ảo Sương

/** Điểm p nằm trong mảng sương chưa bị đèn xua (mechanism `mist`). Không có sương → false. */
export function inFog(w: World, p: Vec): boolean {
  const m = w.mechs.find((x) => x.id === MIST_ID)?.inst as MistInstance | undefined;
  if (!m) return false;
  return w.level.spawns.some(
    (s) => s.kind === 'fog' && !m.cleared.has(s.id) && Math.hypot(center(s).x - p.x, center(s).y - p.y) <= Number(s.data?.r ?? 2) * TILE,
  );
}

/** Tinh anh (Ảo Sương) chỉ ẩn khi đứng trong sương; quái thường giữ hành vi chui đất cũ (golden). */
const canHide = (e: Enemy, w: World) => !e.elite || inFog(w, e.pos);

registerBehavior('burrow', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  const h = w.targetOf(e);
  const R = (a.radiusTiles ?? 1.2) * TILE;
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    const p = { ...e.target };
    w.grid.resolve(p, e.radius);
    e.pos = p;
    e.prev = { ...p };
    e.hidden = false;
    w.emit({ type: 'enemyAttack', uid: e.uid });
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'emerge', x: p.x, y: p.y, radius: R });
    strike(e, w, { type: 'circle', from: e.target, radius: R }, e.target);
    e.setState('recover', w.time, a.recoverMs); // đứng thở — dồn sát thương lúc này
    return;
  }
  if (recover(e, w)) return;
  const d = dist(e.pos, h.pos);
  const hide = canHide(e, w);
  // Không ẩn được (sương đã xua): đập tại chỗ khi Bé áp sát, vẫn báo vòng cam như cũ.
  const trigger = hide ? a.triggerTiles * TILE : R;
  // Chỉ trồi lên chỗ đi tới được (cùng khoang, không xuyên tường).
  if (d <= trigger && ready(e, w, h) && w.grid.clearPath(e.pos, h.pos, e.radius)) {
    e.target = hide ? { ...h.pos } : { ...e.pos };
    const ms = tele(e) + 200;
    if (hide) {
      w.emit({ type: 'enemyFx', uid: e.uid, fx: 'burrow', x: e.pos.x, y: e.pos.y, x2: e.target.x, y2: e.target.y, ms });
      e.hidden = true;
    }
    warnE(e, w, { type: 'circle', from: { ...e.target }, radius: R }, ms);
    telegraph(e, w, ms);
    return;
  }
  e.state = 'chase';
  moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
});
