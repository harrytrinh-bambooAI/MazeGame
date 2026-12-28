// Động cơ LAN (US-091-3): đòn trúng → nhảy tới quái gần nhất CHƯA trúng, mỗi nhảy là một kích hoạt xếp hàng (không đệ quy).
// Sát thương nhảy k = nhảy k−1 × growMul × (1 − decay); số nhảy bị chặn bởi `jumps` nên hữu hạn.
import { TILE } from '../grid';
import { registerEngine } from './index';
import type { LaneParams } from './types';

const factor = (p: LaneParams) => (p.growMul ?? 1) * (1 - (p.decay ?? 0));

registerEngine('spread', {
  onHit(en, _w, e, seat, dmg, _killed, lane) {
    const jumps = lane.params.jumps ?? 0;
    if (jumps <= 0) return;
    en.enqueue({ seat, kind: 'spread', uid: e.uid, x: e.pos.x, y: e.pos.y, depth: 0, power: dmg * factor(lane.params), hit: [e.uid], left: jumps });
  },
  run(en, w, act, lane) {
    if (!lane) return;
    const next = en.query(w, act.x, act.y, (lane.params.range ?? 3) * TILE).find((c) => !act.hit!.includes(c.uid));
    if (!next) return;
    en.damage(w, next, act.power, act.seat, { x: act.x, y: act.y });
    act.hit!.push(next.uid);
    if (act.left! > 1) en.enqueue({ ...act, uid: next.uid, x: next.pos.x, y: next.pos.y, power: act.power * factor(lane.params), left: act.left! - 1 }, act);
  },
});
