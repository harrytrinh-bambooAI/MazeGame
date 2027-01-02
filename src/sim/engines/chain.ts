// Động cơ CHUỖI (US-092-2): tung chiêu / hạ quái → XẾP HÀNG kích chiêu khác của chính bé (không gọi thẳng, không đệ quy).
// Chiêu kích qua chuỗi đi đúng cổng của tryCast (world.ts): khoá vũ khí classKit, hồi chiêu, mana → không có chiêu miễn phí.
// `depth` của `chain` luôn +1 (index.ts, EST-092 R1) nên vòng A → B → A dừng ở `maxDepth`. Không rút `rng`.
import { TILE } from '../grid';
import { getSkill } from '../skills';
import { registerEngine } from './index';

const KEYS = ['K', 'L', 'SPACE'] as const;

registerEngine('chain', {
  onCast(en, _w, h, skill, lane) {
    if (!((lane.params.onCast ?? 0) > 0)) return;
    // `threshold` (K-251229-354): kích một lần sau mỗi `threshold` lần bé tự tung chiêu (đếm trong `layers` theo chỗ; Lối CHUỖI không dùng lớp khiên); vắng = mỗi lần.
    const need = lane.params.threshold ?? 1;
    if (need > 1) {
      const n = (en.layers[h.seat] ?? 0) + 1;
      en.layers[h.seat] = n >= need ? 0 : n;
      if (n < need) return;
    }
    const key = KEYS.find((k) => h.skills[k] === skill);
    if (key) en.enqueue({ seat: h.seat, kind: 'chain', uid: -1, x: h.pos.x, y: h.pos.y, depth: 0, power: 0, key });
  },
  onHit(en, w, e, seat, _dmg, killed, lane) {
    if (!killed || !((lane.params.onKill ?? 0) > 0)) return;
    if (en.query(w, e.pos.x, e.pos.y, (lane.params.range ?? 3) * TILE).some((c) => c !== e)) en.enqueue({ seat, kind: 'chain', uid: e.uid, x: e.pos.x, y: e.pos.y, depth: 0, power: 0 });
  },
  run(en, w, act, lane) {
    const h = w.heroes[act.seat];
    if (!lane || !h || h.removed || h.hp <= 0) return;
    // Chiêu đích: ô kế sau ô nguồn (K → L → SPACE, vòng), bỏ ô nguồn; nguồn hạ quái thì bắt đầu từ K.
    const start = act.key ? KEYS.indexOf(act.key) + 1 : 0;
    const key = [0, 1, 2].map((i) => KEYS[(start + i) % 3]!).find((k) => k !== act.key && h.skills[k]);
    const skill = key && h.skills[key];
    if (!key || !skill) return;
    let aim: { x: number; y: number } | null = null;
    if (!act.key) {
      const next = en.query(w, act.x, act.y, (lane.params.range ?? 3) * TILE)[0];
      if (!next) return; // hết quái kề: không bắn (AC-092-2-4)
      aim = next.pos;
    }
    // Cổng như tryCast: khoá vũ khí (classKit), hồi chiêu, mana.
    if (w.classKit && 'line' in skill) {
      const own = (skill as { weapon?: string }).weapon ?? w.content.classes.get(skill.classId)?.starterWeapon;
      if (own && own !== h.weapon) return;
    }
    if (w.time < (h.cooldownUntil[key] ?? 0)) return;
    const cost = h.skillCost(skill);
    if (h.mana < cost) return;
    h.mana -= cost;
    h.cooldownUntil[key] = w.time + h.skillCooldown(skill);
    if (aim) {
      const dx = aim.x - h.pos.x, dy = aim.y - h.pos.y, d = Math.hypot(dx, dy);
      if (d > 0) h.setFacing(dx / d, dy / d);
    }
    w.emit({ type: 'skillCast', key, skillId: skill.id, behavior: skill.behavior, seat: h.seat });
    // `burstMul` (K-251229-354): hệ số sát thương của chiêu kích qua chuỗi theo tầng; vắng = 1 (nguyên chiêu). Chiêu không có `damageMul` số giữ nguyên.
    // `bossBurstMul` (PD-699): chiêu chuỗi không đi qua trần Giáp, nên khi có Giáp và boss đã thức thì dùng số riêng. Giáp chỉ có khi `t4Live`.
    const mul = (w.engines?.armor && w.boss?.alive && w.boss.state !== 'dormant' ? lane.params.bossBurstMul : undefined) ?? lane.params.burstMul ?? 1;
    const dm = skill.params['damageMul'];
    getSkill(skill.behavior).release(w, mul !== 1 && typeof dm === 'number' ? { ...skill, params: { ...skill.params, damageMul: dm * mul } } : skill, h);
    // Chiêu đích cũng là "tung chiêu": nối tiếp vòng với `from` = kích hoạt này (depth + 1).
    if ((lane.params.onCast ?? 0) > 0) en.enqueue({ seat: h.seat, kind: 'chain', uid: -1, x: h.pos.x, y: h.pos.y, depth: 0, power: 0, key }, act);
  },
});
