// Động cơ TÍCH (US-091-4): mỗi đòn trúng chồng 1 lớp (riêng từng bé) lên quái; đủ `threshold` thì nổ vùng một lần, xoá lớp.
import { TILE } from '../grid';
import { registerEngine } from './index';

registerEngine('stack', {
  onHit(en, _w, e, seat, dmg, killed, lane) {
    const p = lane.params;
    if (killed || !p.threshold || p.onBlock) return;
    const arr = en.stacks.get(e.uid) ?? [];
    let n = (arr[seat] ?? 0) + 1;
    if (p.cap !== undefined && n > p.cap) n = p.cap;
    if (n >= p.threshold) {
      n = 0;
      en.enqueue({ seat, kind: 'stack', uid: e.uid, x: e.pos.x, y: e.pos.y, depth: 0, power: dmg * (p.burstMul ?? 1) });
    }
    arr[seat] = n;
    en.stacks.set(e.uid, arr);
  },
  onBlock(en, _w, h, lane) {
    const p = lane.params;
    if (!p.onBlock || !p.threshold) return;
    let n = (en.layers[h.seat] ?? 0) + 1;
    if (p.cap !== undefined && n > p.cap) n = p.cap;
    if (n >= p.threshold) {
      n = 0;
      en.enqueue({ seat: h.seat, kind: 'stack', uid: -1, x: h.pos.x, y: h.pos.y, depth: 0, power: h.atk * (p.burstMul ?? 1) });
    }
    en.layers[h.seat] = n;
  },
  onKill(en, _w, e) {
    en.stacks.delete(e.uid);
  },
  run(en, w, act, lane) {
    if (!lane) return;
    for (const t of en.query(w, act.x, act.y, (lane.params.radius ?? 1) * TILE)) en.damage(w, t, act.power, act.seat, { x: act.x, y: act.y });
    en.stats.bursts++;
  },
});
