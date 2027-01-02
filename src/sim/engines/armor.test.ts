// S97-19 C2 · Giáp Cỗ Máy lên TINH ANH (US-097G-1/2): bảng 1-3, 1-4, 1-5, 1-13, 2-1, 2-3, 2-5, 2-8, 2-9 + cờ ở `engineOptionsFor` (J2) + bất tử không tích (1-11 / 2-11).
// Đòn gọi thẳng `Engines.damage` (cửa duy nhất của Giáp); tick / time đặt tay, không chạy `step`.
import { buildContent, RAW_CONTENT } from '@/content';
import { Enemy } from '../enemy';
import { World } from '../world';
import { addEnemy, content, idle, mkWorld } from './testkit';
import { engineOptionsFor } from './lanes';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '../resolveLevel';
import type { BossBase } from '../boss/base';
import { getSkill } from '../skills';
import type { EngineLane } from './types';

const CFG = content.combat.engineArmor;
const DEF = [...content.enemies.values()].find((d) => d.role !== 'elite')!;
const FROM = { x: 0, y: 0 };
const withArmor = (seats = 1) => mkWorld({ lanes: [], armor: CFG }, seats);

function elite(w: World, M: number, uid = 900, asRole = false) {
  const def = asRole ? content.enemies.get('golem_thach_anh')! : DEF;
  const e = new Enemy(uid, `s${uid}`, def, 1, { x: 300, y: 300 }, !asRole);
  e.hp = e.maxHp = M;
  e.defense = 0;
  e.freezeUntil = 0;
  w.enemies.push(e);
  return e;
}
const plain = (w: World, M: number, uid = 901) => {
  const e = new Enemy(uid, `s${uid}`, DEF, 1, { x: 320, y: 300 }, false);
  e.hp = e.maxHp = M;
  e.defense = 0;
  e.freezeUntil = 0;
  w.enemies.push(e);
  return e;
};
/** Đổ `total` sát thương cỗ máy thành các đòn `chunk`. */
function flood(w: World, e: Enemy, total: number, chunk = 1000, seat = 0) {
  for (let left = total; left > 0; left -= chunk) w.engines!.damage(w, e, Math.min(chunk, left), seat, FROM);
}
const breaks = (w: World) => w.drainEvents().filter((x) => x.type === 'armorBreak').length;
const capOf = (M: number) => Math.floor(M * CFG.capPctElite);

describe('cờ: engineOptionsFor gắn armor CHỈ khi t4Live (J2)', () => {
  const seats = [{ classId: 'guardian' as const, flags: {} }];
  const mk = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
  it('t4Live=false: không có khoá armor, World.engines.armor = null', () => {
    const o = engineOptionsFor(mk(false), seats)!;
    expect('armor' in o).toBe(false);
    expect(mkWorld(o).engines!.armor).toBeNull();
  });
  it('t4Live=true: armor = combat.engineArmor', () => {
    const c = mk(true);
    const o = engineOptionsFor(c, seats)!;
    expect(o.armor).toBe(c.combat.engineArmor);
    expect(mkWorld(o).engines!.armor).not.toBeNull();
  });
});

describe('1-3 · trần tinh anh = floor(M × 0,10) trong một cửa sổ', () => {
  it.each([1000, 777, 123_457, 5_000_000, 10_000_000])('M = %i', (M) => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 600;
    flood(w, e, 10 * capOf(M), Math.max(1, Math.floor(capOf(M) / 3)));
    expect(M - e.hp).toBe(capOf(M));
  });
  it('1-13 · Golem Thạch Anh (role: elite, không cờ spawn) chịu trần như nhau; quái cùng kiểu không cờ là quái thường', () => {
    const w = withArmor();
    const g = elite(w, 100_000, 910, true);
    expect(g.elite).toBe(false);
    w.tick = 60;
    flood(w, g, 1_000_000, 5000);
    expect(100_000 - g.hp).toBe(10_000);
    const n = plain(w, 100_000);
    flood(w, n, 50_000, 5000);
    expect(100_000 - n.hp).toBe(50_000);
  });
});

describe('1-4 · cửa sổ cố định floor(tick/60), không mang số dư', () => {
  it('10 cửa sổ liên tục tổng 10 × cap; mỗi cửa sổ đúng cap', () => {
    const M = 1_000_000;
    const w = withArmor();
    const e = elite(w, M);
    for (let k = 0; k < 10; k++) {
      const before = e.hp;
      w.tick = 60 * (k + 3) + ((k * 7) % 60);
      flood(w, e, 5 * capOf(M), 20_000);
      expect(before - e.hp, `cửa sổ ${k}`).toBe(capOf(M));
    }
    expect(M - e.hp).toBe(10 * capOf(M));
  });
  it('biên: cap ở tick 59 và cap ở tick 60 đều hợp lệ (2 × cap trong 2 tick); cùng cửa sổ chỉ cap', () => {
    const M = 1_000_000;
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 59;
    flood(w, e, capOf(M), 5000);
    w.tick = 60;
    flood(w, e, capOf(M), 5000);
    expect(M - e.hp).toBe(2 * capOf(M));
    w.tick = 119;
    flood(w, e, 3 * capOf(M), 5000);
    expect(M - e.hp).toBe(2 * capOf(M));
  });
  it('cửa sổ sau không mang số dư của cửa sổ trước (tiêu ít rồi sang cửa sổ mới vẫn chỉ cap)', () => {
    const M = 1_000_000;
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 10;
    flood(w, e, 100, 100);
    w.tick = 70;
    flood(w, e, 3 * capOf(M), 5000);
    expect(M - e.hp).toBe(100 + capOf(M));
  });
});

describe('1-5 · quái thường: không trần, từng số bằng bản không Giáp', () => {
  it('cùng đầu vào, cùng số trừ máu và cùng sự kiện', () => {
    const inputs = [1, 7, 999, 25_000, 400_000];
    const run = (armor: boolean) => {
      const w = armor ? withArmor() : mkWorld({ lanes: [] });
      const e = plain(w, 10_000_000);
      const out: unknown[] = [];
      for (const d of inputs) {
        w.engines!.damage(w, e, d, 0, FROM);
        out.push(e.hp, w.drainEvents().map((x) => JSON.stringify(x)));
      }
      return out;
    };
    expect(run(true)).toEqual(run(false));
  });
});

describe('2-1 · d vs r: trừ đúng min(d, r), thanh += d − r', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  // [r còn lại trong cửa sổ, d]
  it.each([[cap, 1], [cap, cap - 1], [cap, cap], [cap, cap + 1], [1, 1], [1, 2], [1, 50_000], [0, 1], [0, 50_000], [cap / 2, cap / 2 + 3_000], [5, 4]])('r = %i, d = %i', (r, d) => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 120;
    if (cap - r > 0) w.engines!.damage(w, e, cap - r, 0, FROM); // dùng bớt trần để còn đúng r
    const before = e.hp;
    w.engines!.damage(w, e, d, 0, FROM);
    expect(before - e.hp).toBe(Math.min(d, r));
    expect(w.engines!.armor!.barOf(e.uid)).toBe(Math.max(0, d - r));
  });
  it('r = 0: hết trần thì 0 lần gọi hitEnemy, 0 sự kiện enemyHit mới (G4)', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 5;
    w.engines!.damage(w, e, cap, 0, FROM);
    w.drainEvents();
    w.engines!.damage(w, e, 500, 0, FROM);
    expect(w.drainEvents().filter((x) => x.type === 'enemyHit')).toHaveLength(0);
  });
  it('nhiều ghế cộng chung một trần của mục tiêu (G1)', () => {
    const w = withArmor(3);
    const e = elite(w, M);
    w.tick = 30;
    for (let s = 0; s < 3; s++) w.engines!.damage(w, e, cap, s, FROM);
    expect(M - e.hp).toBe(cap);
  });
});

describe('2-3 · vỡ giáp tinh anh khi thanh ≥ 3 × cap', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  it('thiếu 1 đơn vị thì không vỡ; đủ thì đúng 1 sự kiện, thanh về 0, choáng stunMs, không sát thương thêm', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 60;
    w.engines!.damage(w, e, cap + CFG.breakMul * cap - 1, 0, FROM);
    expect(breaks(w)).toBe(0);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(CFG.breakMul * cap - 1);
    const hp = e.hp;
    w.time = 5000;
    w.engines!.damage(w, e, 1, 0, FROM);
    const ev = w.drainEvents();
    expect(ev.filter((x) => x.type === 'armorBreak')).toHaveLength(1);
    expect(ev.filter((x) => x.type === 'enemyStunned')).toEqual([expect.objectContaining({ uid: e.uid, ms: CFG.stunMs })]);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    expect(e.freezeUntil).toBeGreaterThanOrEqual(5000 + CFG.stunMs);
    expect(e.hp).toBe(hp); // vỡ giáp không sát thương
  });
});

describe('2-5 · hồi vỡ giáp tính từ lúc vỡ; trong hồi thanh không tích', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  it('60 giây ngập sát thương: số lần vỡ ≤ ceil(60000 / breakCdMsElite) = 12, cách nhau ≥ breakCdMsElite, tổng choáng ≤ 12 000 ms', () => {
    const w = withArmor();
    const e = elite(w, M);
    const at: number[] = [];
    for (let i = 0; i < 3600; i++) {
      w.tick = i;
      w.time = (i * 1000) / 60;
      w.engines!.damage(w, e, 10 * cap, 0, FROM);
      for (const ev of w.drainEvents()) if (ev.type === 'armorBreak') at.push(w.time);
      e.hp = M; // không để chết: chỉ đo vỡ giáp
    }
    expect(at.length).toBeGreaterThanOrEqual(1);
    expect(at.length).toBeLessThanOrEqual(Math.ceil(60000 / CFG.breakCdMsElite));
    for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeGreaterThanOrEqual(CFG.breakCdMsElite);
    expect(at.length * CFG.stunMs).toBeLessThanOrEqual(12_000);
  });
  it('trong hồi, thanh dư không tăng', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 60;
    w.time = 1000;
    w.engines!.damage(w, e, cap + 3 * cap, 0, FROM);
    expect(breaks(w)).toBe(1);
    w.tick = 120;
    w.time = 1000 + CFG.breakCdMsElite - 1;
    w.engines!.damage(w, e, 5 * cap, 0, FROM);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    expect(breaks(w)).toBe(0);
    w.tick = 180;
    w.time = 1000 + CFG.breakCdMsElite;
    w.engines!.damage(w, e, 5 * cap, 0, FROM);
    expect(breaks(w)).toBe(1);
  });
});

describe('2-8 · mục tiêu chết thì xoá trạng thái (không rò)', () => {
  it('hạ tinh anh: map thanh / trần / hồi không còn uid', () => {
    const w = withArmor();
    const e = elite(w, 1_000_000);
    w.tick = 60;
    w.engines!.damage(w, e, 150_000, 0, FROM);
    expect(w.engines!.armor!.size()).toBe(1);
    e.hp = 1;
    w.tick = 120;
    w.engines!.damage(w, e, 5, 0, FROM);
    expect(e.alive).toBe(false);
    expect(w.engines!.armor!.size()).toBe(0);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
  });
});

describe('2-9 · tất định: cùng chuỗi đòn hai lần, cùng tick vỡ; không rút rng', () => {
  const script = () => {
    const w = withArmor();
    const e = elite(w, 500_000);
    const at: number[] = [];
    for (let i = 0; i < 1800; i++) {
      w.tick = i;
      w.time = (i * 1000) / 60;
      w.engines!.damage(w, e, 3000 + ((i * 37) % 9000), i % 1, FROM);
      for (const ev of w.drainEvents()) if (ev.type === 'armorBreak') at.push(ev.tick);
      e.hp = 500_000;
    }
    return { at, rng: [...w.rng.state] };
  };
  it('hai lần bằng nhau; rng bằng thế giới chưa có đòn nào', () => {
    const a = script();
    expect(script()).toEqual(a);
    expect(a.at.length).toBeGreaterThan(0);
    expect(a.rng).toEqual([...mkWorld({ lanes: [], armor: CFG }).rng.state]);
  });
});

describe('bất tử / khiên chặn: không trần, không tích thanh (AC 1-11, 2-11, J5)', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  it.each([
    ['invulUntil', (_w: World, e: Enemy) => void (e.invulUntil = 1e9)],
    ['biến hình', (_w: World, e: Enemy) => void e.setState('transform', 0, 99999)],
    ['khiên pha lê', (_w: World, e: Enemy) => void (e.ward = 3)],
  ])('%s, còn trần', (_n, setup) => {
    const w = withArmor();
    const e = elite(w, M);
    setup(w, e);
    w.tick = 60;
    const hp = e.hp;
    w.engines!.damage(w, e, 10 * cap, 0, FROM);
    expect(e.hp).toBe(hp);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    expect(breaks(w)).toBe(0);
  });
  it('bất tử lúc trần đã đầy: không tích thanh; hết bất tử thì chạy bình thường, thanh cũ giữ nguyên', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 60;
    w.engines!.damage(w, e, cap + 1000, 0, FROM); // thanh = 1000
    e.invulUntil = 1e9;
    w.engines!.damage(w, e, 100 * cap, 0, FROM);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(1000);
    e.invulUntil = 0;
    w.engines!.damage(w, e, 500, 0, FROM);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(1500);
  });
});

// ---- S97-19 C4 · Giáp lên BOSS (US-097G-1-2, 1-7, 1-8, 1-9, 3-2..3-6, M6) ----
describe('C4 · boss làm mục tiêu và nguồn kích', () => {
  const REG = [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30], ['gear_citadel', 40], ['sun_moon_castle', 50]] as const;
  type Diff = 'medium' | 'hard' | 'very_hard';
  function mkBoss(region: string, lv: number, d: Diff = 'medium', n = 1, lanes: EngineLane[] = [], armed = true) {
    const level = resolveLevel(content, d === 'medium' ? `boss:${region}` : `boss:${region}|d=${d}`, lv, undefined, n).level;
    const stats = referenceHeroStats(content, 'guardian', lv, undefined, undefined, true);
    const opts = { seed: 'c4', engines: { lanes, ...(armed ? { armor: CFG } : {}) }, ...(n === 1 ? { heroStats: stats } : { party: Array.from({ length: n }, () => ({ stats, petId: null })) }) };
    const w = new World(level, content, opts);
    const b = w.boss!;
    b.set('idle', 0);
    w.enemies.length = 0;
    w.tick = 600;
    // Bé đứng SAU LƯNG boss: khiên hiệp sĩ máy (gear_citadel) chỉ chặn phía trước.
    w.heroes.forEach((h) => (h.pos = { x: b.pos.x - b.facing.x * 60, y: b.pos.y - b.facing.y * 60 }));
    return { w, b };
  }
  const capB = (M: number, d: Diff = 'medium') => Math.max(1, Math.floor(M * CFG.capPctBoss * CFG.diff[d]));
  const bossHits = (w: World) => w.drainEvents().filter((x) => x.type === 'bossHit').length;

  it.each(REG)('1-2 · %s: ngập 10 × cap trong một cửa sổ → trừ đúng floor(M × 0,04)', (r, lv) => {
    const { w, b } = mkBoss(r, lv);
    const M = b.maxHp;
    w.engines!.damage(w, b, 10 * capB(M), 0, FROM);
    expect(M - b.hp).toBe(capB(M));
    expect(w.engines!.armor!.barOf(-1)).toBe(0); // dư 9 × cap ≥ ngưỡng: vỡ giáp (C5)
    expect(breaks(w)).toBe(1);
  });

  it('1-7 · trần đầy: 0 sự kiện bossHit mới, hp không đổi, phần chặn vào thanh', () => {
    const { w, b } = mkBoss('forest', 10);
    const cap = capB(b.maxHp);
    w.engines!.damage(w, b, cap, 0, FROM);
    w.drainEvents();
    const hp = b.hp;
    w.engines!.damage(w, b, 2 * cap, 0, FROM); // dưới ngưỡng vỡ 3 × cap
    expect(bossHits(w)).toBe(0);
    expect(b.hp).toBe(hp);
    expect(w.engines!.armor!.barOf(-1)).toBe(2 * cap);
  });

  it('1-8 · n = 1 và n = 2: cùng công thức trần (không miễn trần khi chơi một mình)', () => {
    for (const n of [1, 2]) {
      const { w, b } = mkBoss('forest', 10, 'medium', n);
      w.engines!.damage(w, b, 10 * capB(b.maxHp), 0, FROM);
      expect(b.maxHp - b.hp, `n=${n}`).toBe(capB(b.maxHp));
    }
  });

  it.each(['medium', 'hard', 'very_hard'] as const)('1-9 · mức %s × n = 1 và 3: cap = floor(maxHp thực × pct × diff)', (d) => {
    for (const n of [1, 3]) {
      const { w, b } = mkBoss('mist_swamp', 30, d, n);
      expect(b.difficulty).toBe(d);
      w.engines!.damage(w, b, 10 * capB(b.maxHp, d), 0, FROM);
      expect(b.maxHp - b.hp, `n=${n}`).toBe(capB(b.maxHp, d));
    }
  });

  it('1-12 · lộ lõi nhân trước khi kẹp trần (số trừ thật vẫn = cap)', () => {
    const { w, b } = mkBoss('forest', 10);
    b.liveExposedUntil = 1e12;
    const cap = capB(b.maxHp);
    w.engines!.damage(w, b, 10 * cap, 0, FROM);
    expect(b.maxHp - b.hp).toBe(cap);
    const { w: w2, b: b2 } = mkBoss('forest', 10);
    b2.liveExposedUntil = 1e12;
    b2.hp = b2.maxHp = 1e6; // trần 1 500 > đòn 100
    w2.engines!.damage(w2, b2, 100, 0, FROM);
    expect(b2.maxHp - b2.hp).toBe(Math.round(100 * b2.spec.exposedDamageMul));
  });

  it('3-5 · giáp tự bọc / ngủ / đổi pha: 0 trừ máu, không trần, không vào thanh', () => {
    for (const setup of [(b: BossBase) => void (b.armorOn = true), (b: BossBase) => b.set('dormant', 0), (b: BossBase) => b.set('phase_change', 0, 99999)]) {
      const { w, b } = mkBoss('forest', 10);
      setup(b);
      const hp = b.hp;
      w.engines!.damage(w, b, 10 * capB(b.maxHp), 0, FROM);
      expect(b.hp).toBe(hp);
      expect(w.engines!.armor!.barOf(-1)).toBe(0);
    }
  });

  it('1-11 / 3-5 · khiên chặn phía trước (hiệp sĩ máy): 0 trừ máu, không trần, không vào thanh', () => {
    const { w, b } = mkBoss('gear_citadel', 40);
    w.hero.pos = { x: b.pos.x + b.facing.x * 60, y: b.pos.y + b.facing.y * 60 };
    const hp = b.hp;
    w.engines!.damage(w, b, 10 * capB(b.maxHp), 0, FROM);
    expect(b.hp).toBe(hp);
    expect(w.engines!.armor!.barOf(-1)).toBe(0);
  });

  it('3-1 / PD-525 · không Giáp: boss không vào query, damage lên boss không làm gì', () => {
    const { w, b } = mkBoss('forest', 10, 'medium', 1, [], false);
    expect(w.engines!.armor).toBeNull();
    expect(w.engines!.query(w, b.pos.x, b.pos.y, 10)).toEqual([]);
    const hp = b.hp;
    w.engines!.damage(w, b, 1e6, 0, FROM);
    expect(b.hp).toBe(hp);
  });

  it('3-6 · tinh anh dưới trần: số trừ máu bật Giáp = tắt Giáp', () => {
    const dealt = [true, false].map((armed) => {
      const w = mkWorld({ lanes: [], ...(armed ? { armor: CFG } : {}) });
      const e = elite(w, 100_000);
      w.engines!.damage(w, e, capOf(100_000) - 1, 0, FROM);
      return 100_000 - e.hp;
    });
    expect(dealt).toEqual([capOf(100_000) - 1, capOf(100_000) - 1]);
  });

  const skillOf = (behavior: string, params: Record<string, number>) => ({ ...[...content.skills.values()].find((s) => s.behavior === behavior)!, params });
  const PATHS: [string, (w: World, b: BossBase) => void][] = [
    ['đòn thường', (w) => w['swordHit'](w.hero)],
    ['đạn', (w) => (getSkill('power_shot').release(w, skillOf('power_shot', { rangeTiles: 7, damageMul: 3 }), w.hero), idle(w, 20))],
    ['strike', (w, b) => (w.strikes.push({ at: w.time, x: b.pos.x, y: b.pos.y, r: 200, dmg: 300, fx: 'slash', seat: 0 }), idle(w))],
    ['slam', (w) => getSkill('slam').release(w, skillOf('slam', { radius: 200, damageMul: 3 }), w.hero)],
    ['dash', (w) => getSkill('dash').release(w, skillOf('dash', { tiles: 1, damageMul: 3, pushRadius: 70 }), w.hero)],
    ['slow_zone', (w) => getSkill('slow_zone').release(w, skillOf('slow_zone', { aheadTiles: 1, radius: 120, damageMul: 3 }), w.hero)],
  ];

  it.each(PATHS)('GA4 / 3-3 · %s: kích cỗ máy đúng 1 lần, kitDmgMul nhân đúng 1 lần', (_n, hit) => {
    const dealt = [1, 2].map((kit) => {
      const { w, b } = mkBoss('forest', 10);
      (b as unknown as { def: number }).def = 0;
      const h = w.hero;
      h.pos = { x: b.pos.x - 60, y: b.pos.y };
      h.facing = { x: 1, y: 0 };
      h.kitDmgMul = kit;
      const spy = vi.spyOn(w.engines!, 'onHit');
      const hp = b.hp;
      hit(w, b);
      expect(spy.mock.calls.filter((c) => c[1] === b)).toHaveLength(1);
      return hp - b.hp;
    });
    expect(dealt[0]).toBeGreaterThan(0);
    expect(Math.abs(dealt[1]! - 2 * dealt[0]!)).toBeLessThanOrEqual(2);
  });

  it.each(PATHS)('H4 · không Giáp · %s trúng boss: không gọi onHit (giống 0.9.6)', (_n, hit) => {
    const { w, b } = mkBoss('forest', 10, 'medium', 1, [], false);
    const h = w.hero;
    h.pos = { x: b.pos.x - 60, y: b.pos.y };
    h.facing = { x: 1, y: 0 };
    const spy = vi.spyOn(w.engines!, 'onHit');
    const hp = b.hp;
    hit(w, b);
    expect(b.hp).toBeLessThan(hp);
    expect(spy.mock.calls.filter((c) => c[1] === b)).toHaveLength(0);
  });

  it('3-3 · đòn cỗ máy KHÔNG nhân kitDmgMul', () => {
    const { w, b } = mkBoss('forest', 10);
    w.hero.kitDmgMul = 2;
    b.hp = b.maxHp = 1e6; // trần 1 500 > đòn 100
    const hp = b.hp;
    w.engines!.damage(w, b, 100, 0, FROM);
    expect(hp - b.hp).toBe(100);
  });

  it('H3 · bossHit của cỗ máy có eng: true, đòn của bé thì không', () => {
    const { w, b } = mkBoss('forest', 10);
    w.drainEvents();
    w.engines!.damage(w, b, 100, 0, FROM);
    w.hero.pos = { x: b.pos.x - 60, y: b.pos.y };
    w.hero.facing = { x: 1, y: 0 };
    w['swordHit'](w.hero);
    const hits = w.drainEvents().flatMap((x) => (x.type === 'bossHit' ? [x.eng] : []));
    expect(hits).toEqual([true, undefined]);
  });

  it('H6 · đòn cỗ máy lên boss nhân hệ số thử thách (trial.damageMul)', () => {
    const { w, b } = mkBoss('forest', 10);
    b.trial = { damageMul: () => 0.5 } as unknown as BossBase['trial'];
    b.hp = b.maxHp = 1e6; // trần 1 500 > đòn 100
    const hp = b.hp;
    w.engines!.damage(w, b, 100, 0, FROM);
    expect(hp - b.hp).toBe(50);
  });

  it('H6 · boss bất tử không là mục tiêu của cỗ máy', () => {
    const { w, b } = mkBoss('forest', 10);
    expect(w.engines!.query(w, b.pos.x, b.pos.y, 10)).toEqual([b]);
    b.armorOn = true;
    w.tick += 1; // lưới dựng lại theo nhịp
    expect(w.engines!.query(w, b.pos.x, b.pos.y, 10)).toEqual([]);
  });

  it('H6 · dọn trạng thái quái rời ván không xoá thanh dư của boss (uid −1)', () => {
    const { w, b } = mkBoss('forest', 10);
    b.hp = b.maxHp = 1e5; // thanh vỡ (3 × trần) phải lớn hơn phần dư 50
    const cap = capB(b.maxHp);
    w.engines!.damage(w, b, cap + 50, 0, FROM);
    w.engines!.tick(w);
    expect(w.engines!.armor!.barOf(-1)).toBe(50);
  });

  it('sàn 1: boss máu nhỏ (trần tính ra 0) vẫn mất 1 máu mỗi giây, không vỡ giáp từ đòn đầu', () => {
    const { w, b } = mkBoss('forest', 10);
    b.hp = b.maxHp = 100;
    w.drainEvents();
    w.engines!.damage(w, b, 2, 0, FROM);
    expect(b.maxHp - b.hp).toBe(1);
    expect(w.drainEvents().some((e) => e.type === 'armorBreak')).toBe(false);
    expect(w.engines!.armor!.barOf(-1)).toBe(1);
  });

  it('3-2 / 3-7 · LAN: đòn lên quái nhảy sang boss, có sát thương engine > 0 và ≤ cap', () => {
    const { w, b } = mkBoss('forest', 10, 'medium', 1, [{ kind: 'spread', params: { jumps: 1, range: 3 } }]);
    const e = addEnemy(w, 800, b.pos.x + 60, b.pos.y);
    const hp = b.hp;
    w.hitEnemy(e, 100, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat: 0 });
    idle(w, 3);
    expect(hp - b.hp).toBeGreaterThan(0);
    expect(hp - b.hp).toBeLessThanOrEqual(capB(b.maxHp));
  });

  it.each([
    ['đòn cỗ máy', (w: World, b: BossBase) => w.engines!.damage(w, b, 10 * capB(b.maxHp), 0, FROM)],
    ['đòn khác (độc, thường)', (w: World, b: BossBase) => void b.takeHit(w, 1e9)],
  ])('3-8 / 2-8 · TÍCH: dấu lên boss (uid −1), đủ lớp thì nổ ≤ cap; boss hạ bằng %s thì xoá dấu', (_n, kill) => {
    const { w, b } = mkBoss('forest', 10, 'medium', 1, [{ kind: 'stack', params: { threshold: 2, radius: 2, burstMul: 1 } }]);
    w.engines!.onHit(w, b, 0, 300, false);
    expect(w.engines!.stacks.get(-1)?.[0]).toBe(1);
    const hp = b.hp;
    w.engines!.onHit(w, b, 0, 300, false);
    idle(w, 2);
    expect(hp - b.hp).toBeGreaterThan(0);
    expect(hp - b.hp).toBeLessThanOrEqual(capB(b.maxHp));
    w.engines!.onHit(w, b, 0, 1, false);
    expect(w.engines!.stacks.has(-1)).toBe(true);
    b.hp = 1;
    w.tick += 60; // sang cửa sổ giây mới (cửa sổ trước đã đầy trần)
    kill(w, b);
    expect(b.alive).toBe(false);
    expect(w.engines!.stacks.has(-1)).toBe(false);
    expect(w.engines!.armor!.size()).toBe(0);
  });

  it('3-9 · CHUỖI: quái kề boss bị hạ → boss là mục tiêu hợp lệ, chiêu nối đánh trúng boss', () => {
    const { w, b } = mkBoss('forest', 10, 'medium', 1, [{ kind: 'chain', params: { onKill: 1, range: 3 } }]);
    const h = w.heroes[0]!;
    const sk = [...content.skills.values()].find((s) => s.behavior === 'slam')!;
    h.skills = { K: { ...sk, key: 'K', cooldownMs: 0, manaCost: 0, params: { radius: 200, damageMul: 1 } } };
    h.mana = h.maxMana = 1e6;
    const e = addEnemy(w, 801, b.pos.x + 60, b.pos.y, 10);
    w.drainEvents();
    const hp = b.hp;
    w.hitEnemy(e, 999, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat: 0 });
    idle(w, 3);
    expect(w.drainEvents().some((x) => x.type === 'skillCast')).toBe(true);
    expect(b.hp).toBeLessThan(hp);
  });
});

// ---- Review Ben (REVIEW-GIAP-C0C2: G1, G2, G6) ----
describe('review · trần đầy, sàn trần, dọn trạng thái', () => {
  it.each([
    ['biến hình', (e: Enemy) => void (e.state = 'transform')],
    ['bất tử', (e: Enemy) => void (e.invulUntil = 1e12)],
    ['khiên pha lê', (e: Enemy) => void (e.ward = 2)],
  ])('G1 · trần đầy + %s: phát blocked, không trừ máu, không tích', (_n, setup) => {
    const w = withArmor();
    const e = elite(w, 10_000);
    w.tick = 60;
    w.engines!.damage(w, e, capOf(10_000), 0, FROM);
    setup(e);
    w.drainEvents();
    w.engines!.damage(w, e, 500, 0, FROM);
    expect(w.drainEvents().filter((x) => x.type === 'blocked')).toHaveLength(1);
    expect(e.hp).toBe(10_000 - capOf(10_000));
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    if (e.ward) expect(e.ward).toBe(1); // khiên pha lê vỡ 1 lớp như 0.9.6
  });

  it.each([9, 19])('G2 · maxHp = %i, very_hard: trần = 1 (PD-685), không vỡ giáp mỗi đòn', (M) => {
    const w = mkWorld({ lanes: [], armor: CFG });
    w.boss = { difficulty: 'very_hard', uid: -1, alive: false } as unknown as BossBase;
    const e = elite(w, M);
    w.tick = 60;
    w.engines!.damage(w, e, 1, 0, FROM);
    expect(M - e.hp).toBe(1);
    expect(breaks(w)).toBe(0);
    w.engines!.damage(w, e, 1, 0, FROM);
    expect(M - e.hp).toBe(1);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(1);
  });

  it('G6 · tinh anh bị xoá khỏi World mà không chết: 1 tick sau hết trạng thái, con còn lại giữ nguyên', () => {
    const w = withArmor();
    const a = elite(w, 10_000, 900);
    const b = elite(w, 10_000, 902);
    w.tick = 60;
    for (const e of [a, b]) w.engines!.damage(w, e, capOf(10_000) + 50, 0, FROM);
    expect(w.engines!.armor!.size()).toBe(2);
    w.enemies.splice(w.enemies.indexOf(a), 1);
    w.engines!.tick(w);
    expect(w.engines!.armor!.barOf(a.uid)).toBe(0);
    expect(w.engines!.armor!.barOf(b.uid)).toBe(50);
    expect(w.engines!.armor!.size()).toBe(1);
  });
});

// ---- S97-19 C5 · vỡ giáp BOSS (US-097G-2-2, 2-4, 2-6): chỉ hình + thanh về 0, không choáng (PD-675) ----
describe('C5 · vỡ giáp boss', () => {
  function boss(seats = 1) {
    const level = resolveLevel(content, 'boss:forest', 10, undefined, seats).level;
    const stats = referenceHeroStats(content, 'guardian', 10, undefined, undefined, true);
    const w = new World(level, content, { seed: 'c5', engines: { lanes: [], armor: CFG }, ...(seats === 1 ? { heroStats: stats } : { party: Array.from({ length: seats }, () => ({ stats, petId: null })) }) });
    const b = w.boss!;
    b.set('idle', 0, 1e9);
    b.hp = b.maxHp = 10_000;
    w.enemies.length = 0;
    w.tick = 600;
    return { w, b, a: w.engines!.armor! };
  }
  const CAP = Math.floor(10_000 * CFG.capPctBoss);
  const NEED = CFG.breakMul * CAP;

  it('2-2 · thiếu 1 đơn vị không vỡ; đủ ngưỡng vỡ đúng 1 lần, thanh về 0', () => {
    const { w, b, a } = boss();
    w.engines!.damage(w, b, CAP + NEED - 1, 0, FROM);
    expect(breaks(w)).toBe(0);
    expect(a.barOf(-1)).toBe(NEED - 1);
    w.engines!.damage(w, b, 1, 0, FROM);
    expect(w.drainEvents().filter((x) => x.type === 'armorBreak')).toEqual([{ type: 'armorBreak', uid: -1, tick: 600 }]);
    expect(a.barOf(-1)).toBe(0);
  });

  it('2-4 · boss vỡ giáp không bị choáng: trạng thái và hẹn giờ giữ nguyên', () => {
    const { w, b } = boss();
    const before = [b.state, b.stateUntil];
    w.engines!.damage(w, b, CAP + NEED, 0, FROM);
    expect(breaks(w)).toBe(1);
    expect([b.state, b.stateUntil]).toEqual(before);
  });

  it.each([1, 3])('2-6 · n = %i: vỡ giáp không thêm sát thương lên boss hay bé, không kích onHit', (n) => {
    const { w, b } = boss(n);
    const spy = vi.spyOn(w.engines!, 'onHit');
    const heroHp = w.heroes.map((h) => h.hp);
    w.engines!.damage(w, b, CAP + NEED, 0, FROM);
    expect(breaks(w)).toBe(1);
    expect(10_000 - b.hp).toBe(CAP);
    expect(w.heroes.map((h) => h.hp)).toEqual(heroHp);
    expect(spy).not.toHaveBeenCalled();
  });

  it('2-5 · hồi breakCdMsBoss: trong hồi phần dư không tích, hết hồi thì tích lại', () => {
    const { w, b, a } = boss();
    w.engines!.damage(w, b, CAP + NEED, 0, FROM);
    w.time += CFG.breakCdMsBoss - 1;
    w.tick += 60;
    w.engines!.damage(w, b, CAP + NEED, 0, FROM);
    expect(a.barOf(-1)).toBe(0);
    w.time += 1;
    w.tick += 60;
    w.engines!.damage(w, b, CAP + 5, 0, FROM);
    expect(a.barOf(-1)).toBe(5);
  });

  it.each([
    ['giáp tự bọc', (b: BossBase) => void (b.armorOn = true)],
    ['đổi pha', (b: BossBase) => b.set('phase_change', 0, 1e9)],
  ])('2-11 · %s khi thanh gần đầy: không tích, không vỡ, thanh giữ nguyên', (_n, setup) => {
    const { w, b, a } = boss();
    w.engines!.damage(w, b, CAP + NEED - 1, 0, FROM);
    setup(b);
    w.engines!.damage(w, b, 5000, 0, FROM);
    expect(breaks(w)).toBe(0);
    expect(a.barOf(-1)).toBe(NEED - 1);
  });
});
