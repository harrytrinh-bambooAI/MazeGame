// Quái hỗ trợ nhiều vùng (hành vi `support`): Trụ Cộng Hưởng (ward, Mỏ) / Nấm Đèn & Xà Long (heal, Đầm & Lâu Đài) / Thợ Vặn Ốc (repair, Thành Cổ).
// Tách từ `src/sim/enemyAttacks.ts` (refactor thuần). Dùng chung: `./shared`.
import { Grid, TILE } from '../grid';
import { common, dirTo, dist, moveToward, registerBehavior } from '../enemy';
import { keepDistance } from './shared';

// ---------------------------------------------------------------- hỗ trợ: khiên / hồi / tia sửa (không gây sát thương)

registerBehavior('support', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const sp = e.def.support;
  const h = w.targetOf(e);
  if (!sp) return;
  const R = sp.radiusTiles * TILE;
  const allies = () => w.enemies.filter((o) => o !== e && o.targetable && dist(o.pos, e.pos) <= R && (sp.kind !== 'repair' || w.grid.lineOfSight(e.pos.x, e.pos.y, o.pos.x, o.pos.y)));
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    const list = allies();
    if (sp.kind === 'ward') {
      for (const o of list) {
        o.ward = 1;
        o.wardBy = e.uid;
        w.emit({ type: 'enemyFx', uid: o.uid, fx: 'ward_on', x: o.pos.x, y: o.pos.y });
      }
      e.setState('recover', w.time, 300);
    } else if (sp.kind === 'heal') {
      for (const o of list) o.hp = Math.min(o.maxHp, o.hp + Math.round(o.maxHp * (sp.healPct ?? 0.2)));
      w.emit({ type: 'enemyFx', uid: e.uid, fx: 'heal_ring', x: e.pos.x, y: e.pos.y, radius: R });
      e.setState('recover', w.time, 300);
    } else {
      // Nối tia tới đồng đội mất máu nhiều nhất trong 3 s.
      const t = list.sort((p, q) => p.hp / p.maxHp - q.hp / q.maxHp)[0];
      if (t) {
        e.linkUid = t.uid;
        w.emit({ type: 'enemyFx', uid: e.uid, fx: 'repair_on', x: e.pos.x, y: e.pos.y, x2: t.pos.x, y2: t.pos.y });
        e.setState('attack', w.time, 3000);
        e.nextBurstAt = w.time + 500;
      } else e.setState('recover', w.time, 300);
    }
    return;
  }
  if (e.state === 'attack') {
    const t = w.enemies.find((o) => o.uid === e.linkUid);
    const ok = !!t && t.alive && dist(t.pos, e.pos) <= R * 1.3 && w.grid.lineOfSight(e.pos.x, e.pos.y, t.pos.x, t.pos.y);
    if (ok && w.time >= e.nextBurstAt) {
      t!.hp = Math.min(t!.maxHp, t!.hp + Math.round((t!.maxHp * (sp.healPct ?? 0.1)) / 2));
      e.nextBurstAt = w.time + 500;
    }
    if (!ok || w.time >= e.stateUntil) {
      e.linkUid = -1;
      w.emit({ type: 'enemyFx', uid: e.uid, fx: 'repair_off', x: e.pos.x, y: e.pos.y });
      e.setState('recover', w.time, 300);
    }
    return;
  }
  if (e.state === 'recover') {
    if (w.time >= e.stateUntil) {
      e.cooldownUntil = w.time + sp.intervalMs * e.cdMul;
      e.setState('chase', w.time);
    }
    return;
  }
  // Có đồng đội cần → nạp (ngân / đèn sáng dần / cờ lê lách cách); vòng tím/xanh, không phải vùng cam.
  const list = allies();
  const need = sp.kind === 'ward' ? list.some((o) => o.ward === 0) : list.some((o) => o.hp < o.maxHp);
  if (w.time >= e.cooldownUntil && need) {
    e.setState('telegraph', w.time, sp.chargeMs);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: `${sp.kind}_charge`, x: e.pos.x, y: e.pos.y, radius: R, ms: sp.chargeMs });
    return;
  }
  // Đứng sau đồng đội gần nhất (phía xa người chơi); không có ai thì giữ khoảng cách như quái đánh xa.
  const buddy = w.enemies
    .filter((o) => o !== e && o.targetable && o.def.support === undefined && dist(o.pos, e.pos) < 6 * TILE)
    .sort((p, q) => dist(p.pos, e.pos) - dist(q.pos, e.pos))[0];
  if (buddy) {
    const back = dirTo(h.pos, buddy.pos);
    const spot = { x: buddy.pos.x + back.x * TILE * 1.2, y: buddy.pos.y + back.y * TILE * 1.2 };
    e.state = 'chase';
    if (dist(spot, e.pos) > TILE * 0.4 && !w.grid.isSolid(Grid.tileOf(spot.x), Grid.tileOf(spot.y))) moveToward(e, w, spot, e.def.speed, dt, false);
    else e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
    return;
  }
  keepDistance(e, w, dt, w.grid.lineOfSight(e.pos.x, e.pos.y, h.pos.x, h.pos.y));
});
