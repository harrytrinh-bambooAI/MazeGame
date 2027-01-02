// Kỹ năng chủ động của anh hùng (SkillRegistry). Kỹ năng mới = dữ liệu skills.json + (nếu cơ chế mới) 1 hành vi ở đây.
import type { SkillDef } from '@/content';
import { addBeast, BEAST_FIRST_BEAT_MS, BEAST_KINDS, rushTargets, type BeastKind } from './beasts';
import { Grid, TILE } from './grid';
import type { PoisonSpec } from './buffs';
import type { Hero } from './hero';
import type { World } from './world';

export interface SkillBehavior {
  /** Gọi khi hết thời gian vung/nạp (castMs) — tạo hiệu lực. */
  /** `h` = anh hùng ra chiêu (đội nhiều anh hùng: mỗi chỗ một chủ). */
  release(w: World, skill: SkillDef, h: Hero): void;
}

const registry = new Map<string, SkillBehavior>();
export function registerSkill(key: string, b: SkillBehavior) {
  registry.set(key, b);
}
export function getSkill(key: string): SkillBehavior {
  const b = registry.get(key);
  if (!b) throw new Error(`Hành vi kỹ năng chưa đăng ký: ${key}`);
  return b;
}

const num = (s: SkillDef, k: string, d = 0) => (typeof s.params[k] === 'number' ? (s.params[k] as number) : d);

/**
 * Tham số chung mọi kỹ năng (Ấn / bậc do domain `skillsFor` ghi vào params):
 * - `stunMs`: quái trúng/chịu hiệu lực bị choáng chừng ấy ms (boss miễn nhiễm).
 * - `healPct`: đòn gây sát thương hồi % máu tối đa cho anh hùng, tối đa 1 lần/giây.
 */
const elOf = (s: SkillDef) => (s.element ? { element: s.element } : {});
/** `chainMax` > 1 (Dịch Bùng Phát): một chuỗi cho CẢ lần dùng (AC-097-7-10), nên `poisonMods` chỉ gọi một lần mỗi `release`. `chainMax` = 1 giữ chuỗi theo từng quái (AC-097-7-6). */
const oneChain = (p: PoisonSpec): PoisonSpec => ((p.chainMax ?? 1) > 1 ? { ...p, chain: { left: p.chainMax!, done: new Set<number>(), spec: p } } : p);
/**
 * S97-13 chiêu Độc của Dược Sĩ (TECH-DUOC-SI-097 §3): tham số tuỳ chọn, vắng = đường cũ y nguyên.
 * `poisonStacks` (lớp mỗi lần trúng) + `poisonMs` (mặc định 5000) + `poisonMax` (trần lớp riêng của chiêu); nổ khi đủ lớp: `burstAt` / `burstMul` / `burstRadius` / `chainMax`;
 * `slowMs` + `slowMul`: chậm theo quái (💤 chỉ là hình, không choáng; boss không chậm).
 */
const poisonMods = (s: SkillDef): { poison?: PoisonSpec; slow?: { ms: number; mul: number } } => ({
  ...(num(s, 'poisonStacks') > 0
    ? {
        poison: oneChain({
          stacks: num(s, 'poisonStacks'),
          ms: num(s, 'poisonMs', 5000),
          ...(num(s, 'poisonMax') > 0 ? { max: num(s, 'poisonMax') } : {}),
          ...(s.element ? { element: s.element } : {}),
          ...(num(s, 'burstAt') > 0 && num(s, 'burstRadius') > 0 ? { burstAt: num(s, 'burstAt'), burstMul: num(s, 'burstMul', 1), burstRadius: num(s, 'burstRadius'), chainMax: num(s, 'chainMax', 1), fx: String(s.params['fx'] ?? 'light') } : {}),
        }),
      }
    : {}),
  ...(num(s, 'slowMs') > 0 ? { slow: { ms: num(s, 'slowMs'), mul: num(s, 'slowMul', 0.5) } } : {}),
});
const mods = (s: SkillDef) => ({ stunMs: num(s, 'stunMs'), healPct: num(s, 'healPct'), ...elOf(s), ...(num(s, 'shadow') > 0 ? { shadow: true } : {}), ...poisonMods(s) });

/** Điểm trước mặt `d` px; rơi vào tường thì về chỗ anh hùng. */
function ahead(w: World, h: Hero, d: number) {
  const pos = { x: h.pos.x + h.facing.x * d, y: h.pos.y + h.facing.y * d };
  return w.grid.isSolid(Grid.tileOf(pos.x), Grid.tileOf(pos.y)) || !w.grid.lineOfSight(h.pos.x, h.pos.y, pos.x, pos.y, true) ? { ...h.pos } : pos;
}

/** Khiên Sao · Nhập môn: chặn mọi đòn phía trước trong thời gian ngắn (chưa phản công). */
registerSkill('shield', {
  release(w, s, h) {
    h.starShieldUntil = w.time + num(s, 'durationMs', 2000);
    h.starShieldArcDeg = num(s, 'frontArcDeg', 170);
    h.starShieldFx = String(s.params['shieldFx'] ?? s.params['fx'] ?? '');
    h.starCounterMul = num(s, 'counterMul', 0);
    h.starCounterRange = num(s, 'counterRangeTiles', 7);
    h.starCounterFx = String(s.params['counterFx'] ?? 'arrow_pierce');
    h.starCounterStunMs = num(s, 'stunMs');
    h.starCounterHealPct = num(s, 'healPct');
    h.starCounterElement = s.element;
    // Hộ Thần (chiêu mốc 50): hồi % máu tối đa cho mọi bạn còn đứng (không dùng chung khoá 1 giây của Ấn Hồi). Vắng tham số → không hồi.
    const team = num(s, 'healTeamPct');
    if (team > 0) for (const o of w.heroes) if (!o.removed) w.skillHeal(team, o, true);
    w.emit({ type: 'shieldOn', untilMs: h.starShieldUntil, seat: h.seat });
  },
});

/** Núi Chắn (chiêu mốc 50 của Hộ vệ): dựng khiên rồi nện quanh mình trong một chiêu (dùng lại hành vi shield + slam). */
registerSkill('shield_slam', {
  release(w, s, h) {
    getSkill('shield').release(w, s, h);
    getSkill('slam').release(w, s, h);
  },
});

/**
 * Bắn mạnh (Tên Xuyên Lá, Tia Lửa, Cầu Lửa): nhắm hỗ trợ, có thể xuyên/nổ vùng.
 * `count` > 1 (Tên Chẻ Ba): bắn hình quạt, mỗi mũi lệch `spreadDeg` độ so với mũi bên cạnh.
 */
registerSkill('power_shot', {
  release(w, s, h) {
    const dir = w.aimRanged(num(s, 'rangeTiles', 7), h);
    const n = Math.max(1, Math.round(num(s, 'count', 1)));
    const spread = (num(s, 'spreadDeg', 15) * Math.PI) / 180;
    const m = mods(s); // một lần mỗi lần dùng: các viên chung chuỗi nổ
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * spread;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      w.fireHeroShot({ x: dir.x * c - dir.y * sn, y: dir.x * sn + dir.y * c }, {
        speed: num(s, 'projectileSpeed', 500),
        rangeTiles: num(s, 'rangeTiles', 7),
        radius: num(s, 'radius', 9),
        damageMul: num(s, 'damageMul', 2),
        fx: String(s.params['fx'] ?? 'arrow'),
        ...(num(s, 'backstab') > 0 ? { stealthed: true } : {}),
        pierce: num(s, 'pierce', 0),
        aoeRadius: num(s, 'aoeRadius', 0),
        aoeMul: num(s, 'aoeMul', 0),
        ...(num(s, 'bounces') > 0 ? { bounces: num(s, 'bounces'), bounceMul: num(s, 'bounceMul', 0.7), bounceRangeTiles: num(s, 'bounceRangeTiles', 4) } : {}), // S97-13 (Độc Truyền Nhiễm): vắng = không nảy như cũ
        ...(num(s, 'poisonMiddleOnly') > 0 && i !== Math.floor((n - 1) / 2) ? (({ poison: _p, ...r }) => r)(m) : m), // S97-15 (K1): chùm Ống Phun chỉ bong bóng giữa mang độc; vắng = mọi viên như cũ
      }, h);
    }
  },
});

/** Lửa Nảy: một viên, trúng quái thì nảy sang quái gần nhất chưa trúng (tối đa `bounces` lần, mỗi lần `bounceMul`). */
registerSkill('bounce_shot', {
  release(w, s, h) {
    const dir = w.aimRanged(num(s, 'rangeTiles', 8), h);
    w.fireHeroShot(dir, {
      speed: num(s, 'projectileSpeed', 480),
      rangeTiles: num(s, 'rangeTiles', 8),
      radius: num(s, 'radius', 11),
      damageMul: num(s, 'damageMul', 2),
      fx: String(s.params['fx'] ?? 'fire_bolt'),
      pierce: 0,
      aoeRadius: 0,
      aoeMul: 0,
      bounces: num(s, 'bounces', 3),
      bounceMul: num(s, 'bounceMul', 0.7),
      bounceRangeTiles: num(s, 'bounceRangeTiles', 4),
      ...mods(s),
    }, h);
  },
});

/** Khiên Neo: cắm tường khiên trước mặt (vuông góc hướng nhìn), chặn đạn và đòn bay qua nó; không phản đòn. */
registerSkill('anchor_shield', {
  release(w, s, h) {
    w.addBarrier({ ahead: num(s, 'aheadTiles', 1) * TILE, width: num(s, 'widthTiles', 1.6) * TILE, ms: num(s, 'durationMs', 4000), fx: 'anchor', blocksMove: false, blocksHits: true }, h);
  },
});

/**
 * Tường Băng: tường 3 ô vuông góc hướng nhìn, cách 2 ô. Chỉ chặn quái (đi và bắn) — anh hùng đi xuyên được,
 * không sửa ô lưới → không bao giờ nhốt người chơi hay bít lối duy nhất. Boss không bị chặn.
 */
registerSkill('ice_wall', {
  release(w, s, h) {
    const bar = w.addBarrier({ ahead: num(s, 'aheadTiles', 2) * TILE, width: num(s, 'widthTiles', 3) * TILE, ms: num(s, 'durationMs', 4000), fx: s.params['fx'] === 'anchor' ? 'anchor' : s.params['fx'] === 'rock' ? 'rock' : 'ice', blocksMove: true, blocksHits: false }, h); // fx 'anchor' = hình khiên (Tường Đá chiêu mốc); vắng = băng như cũ
    // Tường Băng (chiêu mốc): đòn một lần lên quái đứng trên tường lúc dựng; vắng damageMul = không (Tường Đá, đường cũ).
    const dmg = Math.round(h.atk * num(s, 'damageMul', 0));
    if (dmg <= 0) return;
    const healPct = num(s, 'healPct');
    const reach = (p: { x: number; y: number }) => {
      const dx = bar.b.x - bar.a.x;
      const dy = bar.b.y - bar.a.y;
      const t = Math.max(0, Math.min(1, ((p.x - bar.a.x) * dx + (p.y - bar.a.y) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p.x - (bar.a.x + dx * t), p.y - (bar.a.y + dy * t));
    };
    for (const e of w.enemies) if (e.alive && reach(e.pos) <= e.radius + bar.half) w.hitEnemy(e, dmg, h.pos, 0, 60, { healPct, seat: h.seat, ...elOf(s) });
  },
});

/** Sấm Rền: nện tại chỗ, choáng quái trong `radius` px `stunMs` ms (+ sát thương nhỏ); boss chỉ nhận sát thương. */
registerSkill('slam', {
  release(w, s, h) {
    const r = num(s, 'radius', 96);
    const stun = num(s, 'stunMs', 1000);
    const dmg = Math.round(h.atk * num(s, 'damageMul', 0));
    const healPct = num(s, 'healPct');
    for (const e of w.enemies) {
      if (!e.alive || Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) > r + e.radius) continue;
      if (!w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) continue;
      if (dmg > 0) w.hitEnemy(e, dmg, h.pos, 0, 60, { healPct, seat: h.seat, ...elOf(s) });
      w.stunEnemy(e, stun); // nện đất: choáng cả quái cầm khiên
    }
    const b = w.boss;
    if (dmg > 0 && b?.alive && !b.invulnerable && Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y) <= r + b.radius) {
      const exposed = b.exposed;
      const cm = w.critMulFor(h.seat);
      const got = b.takeHit(w, Math.round(dmg * cm * h.kitDmgMul * w.elementGearMul({ element: s.element, seat: h.seat })), h.seat);
      if (got > 0) w.skillHeal(healPct, h);
      w.emit(got > 0 || !b.alive ? { type: 'bossHit', damage: got, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: h.seat, ...(cm > 1 ? { crit: true } : {}), ...(b.backstab ? { backstab: true } : {}) } : { type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
      if (got > 0 && w.engines?.armor) w.engines.onHit(w, b, h.seat, got, !b.alive);
    }
    w.emit({ type: 'zoneOn', x: h.pos.x, y: h.pos.y, radius: r, ms: 400, fx: String(s.params['fx'] ?? 'slam') });
  },
});

/** Dây Trói: bẫy nhỏ trước mặt; quái đầu tiên chạm bị trói `rootMs` (+ Ấn Choáng), bẫy mất. Tồn tại tối đa `durationMs`. */
registerSkill('root_zone', {
  release(w, s, h) {
    const p = ahead(w, h, num(s, 'aheadTiles', 2) * TILE);
    // Dây Trói (chiêu mốc): damageMul = đòn một lần lúc bẫy sập lên quái bị trói; vắng = không (Dây Trói cũ).
    w.addRoot(p.x, p.y, num(s, 'radius', 44), num(s, 'durationMs', 6000), num(s, 'rootMs', 2000) + num(s, 'stunMs'), Math.round(h.atk * num(s, 'damageMul', 0)), h.seat, num(s, 'healPct'), s.element);
  },
});

/**
 * Hóa Bóng (Sát Thủ): tàng hình `durationMs` (mặc định 3000). Quái bỏ mục tiêu ở tick kế tiếp (`World.pickTarget`, `updateAggro`); hết ẩn khi đủ giờ,
 * khi đánh / gây sát thương, hoặc khi bị trúng (`World.breakStealth`). Cast không tự làm hết ẩn.
 */
registerSkill('stealth', {
  release(w, s, h) {
    h.stealthUntil = w.time + num(s, 'durationMs', 3000);
    // Hóa Bóng b / c: bóng ném `throwCount` phi tiêu / cào vùng `burstRadius`; đòn của bóng không đòn hiểm, không làm hết ẩn.
    const n = num(s, 'throwCount');
    if (n > 0) getSkill('power_shot').release(w, { ...s, params: { rangeTiles: num(s, 'rangeTiles', 7), count: n, spreadDeg: num(s, 'spreadDeg', 12), damageMul: num(s, 'damageMul', 1), fx: s.params['fx'] ?? 'arrow', shadow: 1 } }, h);
    const r = num(s, 'burstRadius');
    if (r > 0) w.strikes.push({ at: w.time, x: h.pos.x, y: h.pos.y, r, dmg: Math.round(h.atk * num(s, 'damageMul', 1)), fx: String(s.params['fx'] ?? 'slash'), seat: h.seat, shadow: true, ...elOf(s) });
  },
});

/**
 * Lướt sau lưng (`behind: 1`): chọn quái sống gần nhất trong tầm lướt (có đường nhìn; hòa theo thứ tự mảng), lướt tới điểm CÁCH quái 1 ô ngược hướng quái nhìn.
 * Điểm đó đặc / bị tường chắn → lướt thường tới quái. Boss còn sống, đã thức cũng là mục tiêu (PD-800; bằng khoảng cách thì ưu tiên boss, uid −1), đích nằm ngoài thân boss.
 * Không có mục tiêu trong tầm → null.
 */
export function behindPlan(w: World, h: Hero, reach: number): { dir: { x: number; y: number }; len: number; face: { x: number; y: number }; q: (typeof w.enemies)[number] | NonNullable<World['boss']> } | null {
  let q: (typeof w.enemies)[number] | NonNullable<World['boss']> | null = null;
  let qd = Infinity;
  for (const e of w.enemies) {
    if (!e.alive || !e.targetable) continue;
    const d = Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y);
    if (d > reach + e.radius || d >= qd || !w.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) continue;
    q = e;
    qd = d;
  }
  const b = w.boss;
  if (b?.alive && b.state !== 'dormant') {
    const d = Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y);
    if (d <= reach + b.radius && d <= qd && w.grid.lineOfSight(h.pos.x, h.pos.y, b.pos.x, b.pos.y)) {
      q = b;
      qd = d;
    }
  }
  if (!q) return null;
  const look = w.lookDirOf(q); // K-590 M4: quái có mục tiêu nhìn về mục tiêu, không thì hướng đi cuối
  const gap = q === w.boss ? Math.max(TILE, q.radius + h.radius) : TILE;
  const dest = { x: q.pos.x - look.x * gap, y: q.pos.y - look.y * gap };
  const norm = (dx: number, dy: number) => {
    const l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l };
  };
  const face = norm(q.pos.x - dest.x, q.pos.y - dest.y);
  if (!w.grid.isSolid(Grid.tileOf(dest.x), Grid.tileOf(dest.y)) && w.grid.clearPath(h.pos, dest, h.radius)) {
    return { dir: norm(dest.x - h.pos.x, dest.y - h.pos.y), len: Math.hypot(dest.x - h.pos.x, dest.y - h.pos.y), face, q };
  }
  return { dir: norm(q.pos.x - h.pos.x, q.pos.y - h.pos.y), len: Math.max(0, qd - q.radius - h.radius), face: norm(q.pos.x - h.pos.x, q.pos.y - h.pos.y), q };
}

/** Bước Chân Sấm: lao ngắn theo hướng nhìn, dừng trước tường; đẩy quái dọc đường sang hai bên. */
registerSkill('dash', {
  release(w, s, h) {
    let total = num(s, 'tiles', 3) * TILE;
    let f = { ...h.facing };
    let faceAfter: { x: number; y: number } | null = null;
    let behindQ: NonNullable<ReturnType<typeof behindPlan>>['q'] | null = null; // lướt sau lưng: đòn tính khi tới nơi (đứng sau lưng), không tính giữa đường
    if (num(s, 'behind') > 0) {
      const plan = behindPlan(w, h, total);
      if (plan) {
        f = plan.dir;
        total = plan.len;
        faceAfter = plan.face;
        behindQ = plan.q;
      }
    }
    const push = num(s, 'pushRadius', 70);
    const force = num(s, 'pushForce', 380);
    const stun = num(s, 'stunMs');
    const stunned = new Set<number>();
    total *= Math.max(1, Math.round(num(s, 'repeat', 1))); // Chẻ Đôi / Liên Hoàn: lướt `repeat` lần liền, mỗi lần `tiles` ô
    const ranged = num(s, 'throwCount') > 0 || num(s, 'burstRadius') > 0; // dạng b / c: sát thương `damageMul` thuộc phần ném / xé cuối, không thuộc đoạn lướt
    const dashDmg = ranged ? 0 : Math.round(h.atk * num(s, 'damageMul', 0)); // Lao Kim (chiêu mốc): sát thương mỗi quái trên đường, 1 lần; vắng = không (Bước Chân Sấm cũ)
    const maxT = num(s, 'maxTargets', 0); // Lướt Liên Hoàn a: trúng tối đa `maxTargets` quái (0 = không giới hạn)
    const struck = new Set<number>();
    const hitBoss = (stealthed: boolean) => {
      const b = w.boss!;
      const exposed = b.exposed;
      const cm = w.critMulFor(h.seat);
      const got = b.takeHit(w, Math.round(dashDmg * cm * h.kitDmgMul * w.elementGearMul({ element: s.element, seat: h.seat })), h.seat, false, stealthed);
      w.emit(got > 0 || !b.alive ? { type: 'bossHit', damage: got, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: h.seat, ...(cm > 1 ? { crit: true } : {}), ...(b.backstab ? { backstab: true } : {}) } : { type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
      if (got > 0 && w.engines?.armor) w.engines.onHit(w, b, h.seat, got, !b.alive);
    };
    let moved = 0;
    while (moved < total) {
      const step = Math.min(16, total - moved);
      const before = { ...h.pos };
      w.moveHero(f.x * step, f.y * step, h);
      const real = Math.hypot(h.pos.x - before.x, h.pos.y - before.y);
      if (real < step * 0.5) break; // chạm tường
      const was = moved;
      moved += real;
      for (const e of w.enemies) {
        if (!e.alive || Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) > push + e.radius) continue;
        // Đẩy sang bên (vuông góc hướng lao), phía quái đang đứng.
        const side = Math.sign((e.pos.x - h.pos.x) * -f.y + (e.pos.y - h.pos.y) * f.x) || 1;
        e.knock = { vx: -f.y * side * force, vy: f.x * side * force, until: w.time + 220 };
        if (dashDmg > 0 && !behindQ && !struck.has(e.uid) && (maxT <= 0 || struck.size < maxT)) {
          struck.add(e.uid);
          w.hitEnemy(e, dashDmg, h.pos, 0, 60, { seat: h.seat, ...elOf(s) });
        }
        if (stun > 0 && !stunned.has(e.uid)) {
          stunned.add(e.uid);
          w.stunEnemy(e, stun);
        }
      }
      // Lao Kim trúng boss 1 lần khi lao ngang qua (boss không bị đẩy / choáng).
      const b = w.boss;
      if (dashDmg > 0 && !behindQ && b?.alive && !b.invulnerable && !struck.has(-1) && (maxT <= 0 || struck.size < maxT) && Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y) <= push + b.radius) {
        struck.add(-1);
        hitBoss(false);
      }
      if (moved === was) break; // K-260101-214: bước nhỏ hơn sai số dấu phẩy động, cộng thêm không đổi → lặp vô hạn
    }
    if (faceAfter) h.setFacing(faceAfter.x, faceAfter.y); // lướt sau lưng: quay mặt về quái để đánh ngay
    // K-602 BUG-05: hướng quái đã chốt lúc bắt đầu lướt (behindPlan) → mọi đòn của lần lướt này tính là đánh sau lưng, không đọc lại hướng nhìn sau khi đã đứng sau lưng
    if (behindQ?.alive && dashDmg > 0) {
      if (behindQ === w.boss) hitBoss(true);
      else w.hitEnemy(behindQ as (typeof w.enemies)[number], dashDmg, h.pos, 0, 60, { seat: h.seat, stealthed: true, ...elOf(s) });
    }
    const n = num(s, 'throwCount');
    if (n > 0) getSkill('power_shot').release(w, { ...s, params: { rangeTiles: num(s, 'rangeTiles', 7), count: n, spreadDeg: num(s, 'spreadDeg', 12), damageMul: num(s, 'damageMul', 1), fx: s.params['fx'] ?? 'arrow', ...(behindQ ? { backstab: 1 } : {}) } }, h);
    const br = num(s, 'burstRadius');
    if (br > 0) w.strikes.push({ at: w.time, x: h.pos.x, y: h.pos.y, r: br, dmg: Math.round(h.atk * num(s, 'damageMul', 1)), fx: String(s.params['fx'] ?? 'slash'), seat: h.seat, ...(behindQ ? { behind: true } : {}), ...elOf(s) });
    h.prev = { ...h.pos };
    h.iframesUntil = Math.max(h.iframesUntil, w.time + 350);
    w.emit({ type: 'zoneOn', x: h.pos.x, y: h.pos.y, radius: 48, ms: 300, fx: 'dash' });
  },
});

/** Vùng làm chậm (Bẫy Dây Leo, Vòng Băng): quái trong vùng đi chậm; boss không bị ảnh hưởng. */
registerSkill('slow_zone', {
  release(w, s, h) {
    const d = num(s, 'aheadTiles', 2.5) * TILE;
    const pos = { x: h.pos.x + h.facing.x * d, y: h.pos.y + h.facing.y * d };
    const here = w.grid.isSolid(Grid.tileOf(pos.x), Grid.tileOf(pos.y)) ? { ...h.pos } : pos;
    const ms = num(s, 'durationMs', 4000);
    const stun = num(s, 'stunMs');
    if (stun > 0) for (const e of w.enemies) if (e.alive && Math.hypot(e.pos.x - here.x, e.pos.y - here.y) <= num(s, 'radius', 96) + e.radius) w.stunEnemy(e, stun);
    // Chiêu mốc có sát thương (Vòng Băng, Bẫy Dây Leo, Lưới Điện, Sóng Nước, Lốc Xoáy, Rừng Gai): đòn một lần lúc đặt vùng; vắng damageMul = không (đường cũ).
    const dmg = Math.round(h.atk * num(s, 'damageMul', 0));
    const pz = poisonMods(s); // S97-13: chiêu Độc (vắng = {} → đường cũ)
    if (dmg > 0) {
      const r = num(s, 'radius', 96);
      const healPct = num(s, 'healPct');
      for (const e of w.enemies) {
        if (!e.alive || Math.hypot(e.pos.x - here.x, e.pos.y - here.y) > r + e.radius) continue;
        if (!w.grid.lineOfSight(here.x, here.y, e.pos.x, e.pos.y)) continue;
        w.hitEnemy(e, dmg, here, 0, 60, { healPct, seat: h.seat, ...elOf(s), ...pz });
      }
      const b = w.boss;
      if (b?.alive && !b.invulnerable && Math.hypot(b.pos.x - here.x, b.pos.y - here.y) <= r + b.radius) {
        const exposed = b.exposed;
        const cm = w.critMulFor(h.seat);
        const got = b.takeHit(w, Math.round(dmg * cm * h.kitDmgMul * w.elementGearMul({ element: s.element, seat: h.seat })), h.seat);
        if (pz.poison && b.alive) w.applyPoison(b, pz.poison, h.seat); // boss: độc có sát thương, không chậm
        if (got > 0) w.skillHeal(healPct, h);
        w.emit(got > 0 || !b.alive ? { type: 'bossHit', damage: got, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: h.seat, ...(cm > 1 ? { crit: true } : {}), ...(b.backstab ? { backstab: true } : {}) } : { type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
        if (got > 0 && w.engines?.armor) w.engines.onHit(w, b, h.seat, got, !b.alive);
      }
    }
    const every = num(s, 'poisonEveryMs');
    const healEvery = num(s, 'healEveryMs'); // S97-17 Vùng Hồi: vùng hồi theo nhịp; vắng = đường cũ
    const heal = healEvery > 0 && num(s, 'healTeamPct') > 0 ? { heal: { pct: num(s, 'healTeamPct'), every: healEvery, from: w.time } } : {};
    if (healEvery > 0 && num(s, 'healTeamPct') > 0) w.anyHealZone = true;
    w.slowZones.push({ ...heal, seat: h.seat, x: here.x, y: here.y, r: num(s, 'radius', 96), until: w.time + ms, mul: num(s, 'slowMul', 0.5), ...(num(s, 'veil') > 0 ? { veil: true } : {}), ...(pz.poison && num(s, 'slowMul', 0.5) < 1 ? { drowsy: true } : {}), ...(num(s, 'follow') > 0 ? { follow: h.seat } : {}), ...(every > 0 && pz.poison ? { poison: { spec: pz.poison, seat: h.seat, every, nextAt: w.time + every } } : {}) });
    if (every > 0 && pz.poison) w.anyPoison = true; // vòng nhịp độc chạy để thêm lớp theo chu kỳ
    w.emit({ type: 'zoneOn', x: here.x, y: here.y, radius: num(s, 'radius', 96), ms, fx: String(s.params['fx'] ?? 'ice') });
  },
});

/** Mưa Sao / Bão Ánh Sáng: vài đợt đòn xuống vùng trước mặt (hoặc quái gần nhất), cách nhau intervalMs. */
registerSkill('rain', {
  release(w, s, h) {
    const dir = w.aimRanged(8, h);
    const d = num(s, 'aheadTiles', 4) * TILE;
    const c = { x: h.pos.x + dir.x * d, y: h.pos.y + dir.y * d };
    const center = w.grid.isSolid(Grid.tileOf(c.x), Grid.tileOf(c.y)) ? { ...h.pos } : c;
    const waves = num(s, 'waves', 3);
    const m = mods(s);
    for (let i = 0; i < waves; i++) {
      w.strikes.push({ at: w.time + 200 + i * num(s, 'intervalMs', 400), x: center.x, y: center.y, r: num(s, 'radius', 100), dmg: Math.round(h.atk * num(s, 'damageMul', 2)), fx: String(s.params['fx'] ?? 'light'), seat: h.seat, ...(num(s, 'pull') > 0 ? { pull: num(s, 'pull') } : {}), ...m });
    }
    w.emit({ type: 'zoneOn', x: center.x, y: center.y, radius: num(s, 'radius', 100), ms: 200 + waves * num(s, 'intervalMs', 400), fx: 'telegraph' });
  },
});

/**
 * Bóng Đánh Theo / Phân Thân Bóng (S96-10, TECH-SAT-THU-096 §8.2-8.3). Bóng KHÔNG phải thực thể: chỉ xếp việc vào `hero.shadowJobs` (World.updateShadows)
 * và `strikes`. `spacingTiles` có = Phân Thân Bóng (2 bóng đứng cố định, nổ lúc t0 + durationMs); vắng = Bóng Đánh Theo (đánh quái gần Sát Thủ, nhát k lúc t0 + k × durationMs / hits).
 */
registerSkill('shadow', {
  release(w, s, h) {
    const t0 = w.time;
    const dur = num(s, 'durationMs', 6000);
    const hits = Math.max(0, Math.round(num(s, 'hits', 3)));
    const rangePx = num(s, 'rangeTiles', 1.5) * TILE;
    const dmg = Math.round(h.atk * num(s, 'damageMul', 1));
    const job = (k: number, ox: number, oy: number, fromHero: boolean, rank: number) =>
      h.shadowJobs.push({ at: t0 + (k * dur) / hits, ox, oy, fromHero, rank, rangePx, radius: num(s, 'radius', 0), dmg, fx: String(s.params['fx'] ?? 'kit_assassin_am_30'), ...elOf(s) });
    if (s.params['spacingTiles'] === undefined) {
      const n = Math.max(1, Math.round(num(s, 'count', 1)));
      for (let k = 1; k <= hits; k++) for (let r = 0; r < n; r++) job(k, 0, 0, true, r);
      h.shadowUntil = t0 + dur; // TECH §8.2 / K-602 BUG-06: hạn bóng (snapshot `sdu`)
      return;
    }
    const half = (num(s, 'spacingTiles', 3) * TILE) / 2;
    const p = { x: -h.facing.y, y: h.facing.x };
    const pts: { x: number; y: number }[] = [];
    for (const sign of [1, -1]) {
      const cand = { x: h.pos.x + p.x * half * sign, y: h.pos.y + p.y * half * sign };
      const at = w.grid.lineOfSight(h.pos.x, h.pos.y, cand.x, cand.y, true) ? cand : { ...h.pos };
      pts.push({ x: at.x, y: at.y });
      for (let k = 1; k <= hits; k++) job(k, at.x, at.y, false, 0);
      w.strikes.push({ at: t0 + dur, x: at.x, y: at.y, r: num(s, 'burstRadius', 160), dmg: Math.round(h.atk * num(s, 'burstMul', 0)), fx: String(s.params['fx'] ?? 'kit_assassin_am_50'), seat: h.seat, stunMs: num(s, 'stunMs'), shadow: true, ...elOf(s) });
    }
    w.emit({ type: 'shadowOn', pts, ms: dur, seat: h.seat });
  },
});

/**
 * Bình buff của Dược Sĩ (S97-13, PD-668, TECH §11 B5). Người nhận chốt LÚC THẢ (bình bay chỉ là hình). Chỉ nhận bé (không pet), còn sống, không `removed`.
 * `pick`: `nearest` = 1 bạn gần nhất KHÁC mình trong `rangeTiles` và thấy được (hoà → ghế nhỏ hơn), không có thì chính mình (không rút `rng`);
 * `self_zone` = mọi bé (gồm mình) trong `radius` quanh mình; `cone` = mọi bé trừ mình trong `rangeTiles` và trong nón `spreadDeg` quanh hướng nhìn (không ai → không buff).
 * Buff theo nguồn (ghế × chiêu): `buffDamage` / `buffSpeed` / `buffDef` (mức) trong `buffMs`; cộng dồn có trần ở `Hero.alchAmt`.
 */
registerSkill('potion', {
  release(w, s, h) {
    const pick = String(s.params['pick'] ?? 'nearest');
    const live = (o: Hero) => !o.removed && o.state !== 'down';
    const dist = (o: Hero) => Math.hypot(o.pos.x - h.pos.x, o.pos.y - h.pos.y);
    let to: Hero[] = [];
    if (pick === 'self_zone') {
      const r = num(s, 'radius', 144);
      to = w.heroes.filter((o) => live(o) && dist(o) <= r);
    } else if (pick === 'cone') {
      const range = num(s, 'rangeTiles', 4) * TILE;
      const cos = Math.cos((num(s, 'spreadDeg', 30) * Math.PI) / 360);
      to = w.heroes.filter((o) => {
        const d = dist(o);
        return o !== h && live(o) && d <= range && (d === 0 || ((o.pos.x - h.pos.x) * h.facing.x + (o.pos.y - h.pos.y) * h.facing.y) / d >= cos);
      });
    } else if (pick === 'zone') {
      // S97-15 (Mưa Thuốc Thần a, c): vùng bán kính `radius` đặt trước mặt `aheadTiles`; mọi bé trong vùng (gồm mình) nhận. Vắng pick này = đường cũ.
      const at = ahead(w, h, num(s, 'aheadTiles', 2) * TILE);
      const r = num(s, 'radius', 192);
      to = w.heroes.filter((o) => live(o) && Math.hypot(o.pos.x - at.x, o.pos.y - at.y) <= r);
    } else {
      const range = num(s, 'rangeTiles', 7) * TILE;
      let best: Hero | null = null;
      let bd = Infinity;
      for (const o of w.heroes) {
        if (o === h || !live(o)) continue;
        const d = dist(o);
        if (d > range || d >= bd || !w.grid.lineOfSight(h.pos.x, h.pos.y, o.pos.x, o.pos.y)) continue;
        best = o;
        bd = d;
      }
      to = [best ?? h];
    }
    const until = w.time + num(s, 'buffMs', 6000);
    const src = `${h.seat}:${s.id}`;
    // S97-15 Phước Vô Tận (PD-669, B10): `perAlly` có → mức = buff × số bé trong vòng (gồm mình, không pet, trần `maxAllies`) chốt lúc ném; vòng `blessRadius` quanh bé được chọn (self_zone: chính vùng). Vắng = như cũ.
    let mul = 1;
    if (num(s, 'perAlly') > 0) {
      const ctr = pick === 'self_zone' ? h : to[0];
      if (!ctr) return;
      const ring = num(s, 'blessRadius') > 0 ? w.heroes.filter((o) => live(o) && Math.hypot(o.pos.x - ctr.pos.x, o.pos.y - ctr.pos.y) <= num(s, 'blessRadius')) : to;
      mul = Math.min(ring.length, num(s, 'maxAllies', 5));
      to = ring;
    }
    for (const o of to) {
      for (const [kind, key] of [['damage', 'buffDamage'], ['speed', 'buffSpeed'], ['def', 'buffDef']] as const) {
        const amt = num(s, key) * mul;
        if (amt > 0) o.addAlchBuff(src, kind, amt, until, w.time, w.elements && w.reactions ? until + (until - w.time) : undefined);
      }
    }
  },
});

/**
 * TECH-099 §2 thú chớp: `count` con, con thứ k lao vào mục tiêu gần thứ k (thiếu thì quay vòng), không mục tiêu thì theo hướng nhìn.
 * `cubMul` (hệ số × atk như `damageMul`): cắn trúng thì đẻ 1 con nhỏ. Chạm quái / boss đầu tiên là cắn rồi tan.
 */
registerSkill('beast_rush', {
  release(w, s, h) {
    const range = num(s, 'rangeTiles', 7);
    const targets = rushTargets(w, h.pos, range * TILE);
    const damageMul = num(s, 'damageMul', 2);
    const m = mods(s);
    const n = Math.max(1, Math.round(num(s, 'count', 1)));
    for (let i = 0; i < n; i++) {
      const t = targets.length ? targets[i % targets.length]! : null;
      const dir = t && t.d > 0 ? { x: (t.pos.x - h.pos.x) / t.d, y: (t.pos.y - h.pos.y) / t.d } : { ...h.facing };
      if (i === 0 && t) h.setFacing(dir.x, dir.y);
      const shot = w.fireHeroShot(dir, {
        speed: num(s, 'projectileSpeed', 640),
        rangeTiles: range,
        radius: num(s, 'radius', 10),
        damageMul,
        fx: String(s.params['fx'] ?? 'arrow'),
        pierce: 0,
        aoeRadius: 0,
        aoeMul: 0,
        ...m,
      }, h);
      shot.pierceLeft = 0; // nghề có đạn xuyên cũng không làm thú xuyên
      if (t) shot.home = t.uid;
      if (num(s, 'cubMul') > 0 && damageMul > 0) shot.cubMul = num(s, 'cubMul') / damageMul;
    }
  },
});

/**
 * TECH-099 §2.3 vật thú: đứng ở `aheadTiles` trước mặt (trúng tường thì tại chỗ bé; chim đi theo bé) trong `durationMs`.
 * `intervalMs` > 0 = đánh / kéo theo nhịp; không có = mỗi quái một lần khi vào vùng. Trói: `stunMs` (hoặc `rootMs`).
 */
registerSkill('beast_call', {
  release(w, s, h) {
    const kind = String(s.params['summon']) as BeastKind;
    if (!BEAST_KINDS.includes(kind)) throw new Error(`Chiêu ${s.id}: loại thú không có: ${kind}`);
    const d = kind === 'bird' ? 0 : num(s, 'aheadTiles', 2.5) * TILE;
    const pos = { x: h.pos.x + h.facing.x * d, y: h.pos.y + h.facing.y * d };
    const here = w.grid.isSolid(Grid.tileOf(pos.x), Grid.tileOf(pos.y)) ? { ...h.pos } : pos;
    const healEvery = num(s, 'healEveryMs');
    const healPct = num(s, 'healTeamPct');
    const heals = healEvery > 0 && healPct > 0;
    if (heals) w.anyHealZone = true;
    addBeast(w, {
      id: w.nextBeastId(),
      kind,
      form: num(s, 'form') as 0 | 1 | 2,
      seat: h.seat,
      x: here.x,
      y: here.y,
      r: num(s, 'radius', 96),
      from: w.time,
      until: w.time + num(s, 'durationMs', 5000),
      every: num(s, 'intervalMs'),
      nextAt: w.time + BEAST_FIRST_BEAT_MS,
      dmg: Math.round(h.atk * num(s, 'damageMul', 0)),
      pull: num(s, 'pull'),
      rootMs: num(s, 'stunMs') || num(s, 'rootMs'),
      markMul: num(s, 'markMul'),
      ...(heals ? { heal: { pct: healPct, every: healEvery, from: w.time } } : {}),
      rooted: new Set(),
      ...elOf(s),
      fx: String(s.params['fx'] ?? 'light'),
    });
  },
});
