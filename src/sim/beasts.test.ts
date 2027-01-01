// GT-2 (TECH-099 §2): thú của Người Gọi Thú trong sim: `beast_rush` (thú chớp), `beast_call` (vật thú), trần, kéo, trói, dấu, hồi.
// Số trong bài là số THỬ; số chiêu thật đọc từ content (GT-5).
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { BOSS_ARENAS, bossArena } from './bossArenas';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World, type PartySeat } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const BIG = ['###################', '#.................#', '#.................#', '#.................#', '#........P........#', '#.................#', '#.................#', '#.................#', '###################'];
const seatOf: PartySeat = { stats };
const mk = (n: 1 | 2 | 3 = 1, opts: { elements?: boolean } = {}) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', ...opts, ...(n > 1 ? { party: Array.from({ length: n }, () => seatOf) } : { heroStats: stats }) });
  w.enemies.length = 0;
  for (const h of w.heroes) h.setFacing(1, 0);
  return w;
};
const skill = (behavior: string, params: Record<string, number | string> = {}, element?: string) => ({ id: 'x', key: 'K', behavior, params, castMs: 0, ...(element ? { element } : {}) }) as unknown as SkillDef;
const call = (w: World, params: Record<string, number | string>, seat = 0, element?: string) => getSkill('beast_call').release(w, skill('beast_call', { summon: 'bear', durationMs: 5000, radius: 160, aheadTiles: 0, ...params }, element), w.heroes[seat]!);
const rush = (w: World, params: Record<string, number | string> = {}, seat = 0, element?: string) => getSkill('beast_rush').release(w, skill('beast_rush', { damageMul: 2, projectileSpeed: 640, rangeTiles: 7, radius: 10, ...params }, element), w.heroes[seat]!);
const step = (w: World, n = 1) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(w.heroes.length > 1 ? w.heroes.map(() => NO_INPUT) : NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
};
const ms = (t: number) => Math.ceil(t / STEP_MS);
/** `def` chỉ đọc: gắn bản sao để không sửa dữ liệu chung. */
const setDef = (e: Enemy, o: Partial<Enemy["def"]>) => Object.assign(e, { def: { ...e.def, ...o } });
/** Quái đứng yên tại (dx, dy) px so với bé 0, máu rất lớn, giáp 0. */
function foe(w: World, dx: number, dy: number): Enemy {
  const h = w.heroes[0]!;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  setDef(e, { speed: 0, chaseSpeed: 0, sightTiles: 0.01 });
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y + dy;
  e.prev.x = e.pos.x;
  e.prev.y = e.pos.y;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
const lost = (e: Enemy) => e.maxHp - e.hp;
const hits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'enemyHit') as Extract<SimEvent, { type: 'enemyHit' }>[];

describe('trần vật thú (AC-099-2-6)', () => {
  it('bé gọi vật thú thứ ba: còn đúng 2, con cũ nhất mất và lực kéo của nó dừng cùng tick', () => {
    const w = mk();
    // Con 1 (gấu) đặt bên trái, kéo; con 2, 3 đặt bên phải, không kéo.
    w.hero.setFacing(-1, 0);
    call(w, { aheadTiles: 3, radius: 100, intervalMs: 500, pull: 200 });
    const first = w.beasts[0]!;
    const e = foe(w, -3 * TILE + 70, 0);
    const x0 = e.pos.x;
    step(w, ms(400));
    expect(e.pos.x).toBeLessThan(x0);
    w.hero.setFacing(1, 0);
    call(w, { aheadTiles: 3, radius: 100 });
    step(w, ms(300)); // qua nhịp kéo 700 ms của con 1: còn lực thì còn trôi
    call(w, { aheadTiles: 2, radius: 100 });
    expect(w.beasts.map((b) => b.id)).not.toContain(first.id);
    expect(w.beasts).toHaveLength(2);
    step(w, ms(200)); // hết đà của nhịp kéo cuối
    const x1 = e.pos.x;
    step(w, ms(1500));
    expect(e.pos.x).toBe(x1);
  });
  it('cả ván tối đa 4, bỏ con cũ nhất của ván; Rừng Thú không tính vào trần', () => {
    const w = mk(3);
    call(w, {}, 0);
    call(w, {}, 0);
    call(w, {}, 1);
    call(w, {}, 1);
    const ids = w.beasts.map((b) => b.id);
    call(w, { summon: 'grove' }, 2);
    expect(w.beasts).toHaveLength(5);
    call(w, {}, 2);
    expect(w.beasts.filter((b) => b.kind !== 'grove')).toHaveLength(4);
    expect(w.beasts.map((b) => b.id)).not.toContain(ids[0]);
    expect(w.beasts.map((b) => b.id)).toEqual(expect.arrayContaining(ids.slice(1)));
  });
});

describe('vòng đời vật thú (AC-099-2-4, 2-5, 2-7, 2-8)', () => {
  it('hết hạn: thú và tác dụng tắt cùng nhịp', () => {
    const w = mk();
    call(w, { summon: 'tiger', durationMs: 1000, intervalMs: 300, damageMul: 1, aheadTiles: 2, radius: 100 });
    const e = foe(w, 2 * TILE, 0);
    const ev = step(w, ms(2000));
    expect(hits(ev)).toHaveLength(3); // 200, 500, 800 ms
    expect(w.beasts).toHaveLength(0);
    expect(lost(e)).toBeGreaterThan(0);
  });
  it('bé ngã hoặc rời phòng: thú tắt ngay', () => {
    const w = mk(2);
    step(w);
    for (const h of w.heroes) h.pos.x += 5 * TILE; // rời dấu an toàn (ở đó ngã là dậy ngay)
    call(w, { intervalMs: 500 }, 0);
    call(w, { intervalMs: 500 }, 1);
    w.heroes[0]!.setState('down', w.time);
    w.heroes[0]!.hp = 0;
    w.heroes[0]!.downAt = w.time;
    w.heroes[0]!.downedUntil = w.time + 60_000;
    step(w);
    expect(w.beasts.map((b) => b.seat)).toEqual([1]);
    w.removeSeat(1);
    step(w);
    expect(w.beasts).toHaveLength(0);
  });
  it('đặt trúng tường thì đứng tại chỗ bé; thời hạn theo giờ sim (không bước thì không trôi)', () => {
    const w = mk();
    call(w, { aheadTiles: 12 });
    const b = w.beasts[0]!;
    expect([b.x, b.y]).toEqual([w.hero.pos.x, w.hero.pos.y]);
    expect(b.until - w.time).toBe(5000);
  });
  it('quái không nhắm thú; thú không nằm trong mục tiêu', () => {
    const w = mk();
    call(w, { aheadTiles: 3 });
    const e = foe(w, 3 * TILE, 0);
    expect(w.pickTarget(e.pos, e, e.uid)).toBe(w.hero);
  });
});

describe('kéo, trói (AC-099-5-9, 5-10, 5-11)', () => {
  it('gấu: kéo quái về, không trừ máu; quái cầm khiên không bị kéo', () => {
    const w = mk();
    call(w, { aheadTiles: 2, intervalMs: 500, pull: 200 });
    const e = foe(w, 2 * TILE + 100, 0);
    const s = foe(w, 2 * TILE, 100);
    setDef(s, { shield: {} as never });
    const [x0, sx0, sy0] = [e.pos.x, s.pos.x, s.pos.y];
    const at = [w.beasts[0]!.x, w.beasts[0]!.y];
    w.hero.pos.x -= 40; // gấu đứng yên dù bé đi chỗ khác
    step(w, ms(2000));
    expect([w.beasts[0]!.x, w.beasts[0]!.y]).toEqual(at);
    expect(e.pos.x).toBeLessThan(x0 - 20);
    expect([s.pos.x, s.pos.y]).toEqual([sx0, sy0]); // K928 P6: quái khiên đứng lệch theo trục y
    expect(lost(e)).toBe(0);
  });
  it('gấu kéo kèm trói (dạng c): vẫn kéo được', () => {
    const w = mk();
    call(w, { aheadTiles: 2, intervalMs: 500, pull: 200, stunMs: 200 });
    const e = foe(w, 2 * TILE + 100, 0);
    const x0 = e.pos.x;
    const ev = step(w, ms(2000));
    expect(ev.some((x) => x.type === 'enemyStunned')).toBe(true);
    expect(e.pos.x).toBeLessThan(x0 - 20);
  });
  it('thú không nhịp (thú cây): mỗi quái trúng đòn và bị trói đúng 1 lần, quái vào sau cũng vậy', () => {
    const w = mk();
    call(w, { summon: 'treant', durationMs: 3000, damageMul: 1, stunMs: 1200, aheadTiles: 2, radius: 100 });
    const a = foe(w, 2 * TILE, 0);
    const ev1 = step(w, ms(500));
    const b = foe(w, 2 * TILE, 40);
    const ev = [...ev1, ...step(w, ms(2000))];
    expect(hits(ev).filter((h) => h.uid === a.uid)).toHaveLength(1);
    expect(hits(ev).filter((h) => h.uid === b.uid)).toHaveLength(1);
    expect(ev.filter((x) => x.type === 'enemyStunned')).toHaveLength(2);
    expect(ev.filter((x) => x.type === 'strike').length).toBeLessThanOrEqual(2);
  });
});

// K-251231-937 P1: quái BIẾT CHẠY đuổi theo bé đứng bên kia gấu. Bài tốc độ 0 ở trên không thấy được lỗi này.
describe('gấu giữ quái biết chạy (AC-099-5-9, K928 P1)', () => {
  const WIDE = Array.from({ length: 21 }, (_, y) => (y === 0 || y === 20 ? '#'.repeat(30) : '#' + Array.from({ length: 28 }, (_, x) => (y === 10 && x === 14 ? 'P' : '.')).join('') + '#'));
  const BEAR = { durationMs: 5000, intervalMs: 500, aheadTiles: 2.5, radius: 160, pull: 200 };
  const FORMS = { a: BEAR, b: { ...BEAR, radius: 208, pull: 240 }, c: { ...BEAR, radius: 144, aheadTiles: 2, stunMs: 200 } };
  /** Giờ (ms) quái ra khỏi vòng 160 px quanh chỗ gấu; -1 = còn trong vòng sau 5 s. */
  function leftAt(id: string, form?: keyof typeof FORMS, elite = false) {
    const w = new World(parseAsciiLevel('t', 'forest', 1, WIDE), content, { seed: 's', heroStats: stats });
    w.enemies.length = 0;
    step(w);
    w.godMode = true;
    const h = w.hero;
    h.setFacing(1, 0);
    const bx = h.pos.x + 2.5 * TILE;
    if (form) call(w, FORMS[form]);
    h.pos.x -= 4 * TILE;
    const e = w.spawnEnemy(id, Math.floor((bx + 90) / TILE), Math.floor(h.pos.y / TILE));
    Object.assign(e.pos, { x: bx + 90, y: h.pos.y });
    Object.assign(e, { elite, hp: 1e7, maxHp: 1e7, aggro: true });
    let out = -1;
    for (let i = 0; i < 300 && out < 0; i++) {
      step(w);
      if (Math.abs(e.pos.x - bx) > 160 + e.radius) out = Math.round(i * STEP_MS);
    }
    expect(lost(e)).toBe(0);
    return out;
  }
  const FOES = ['moss_wolf', 'golem_dam', 'linh_cot', 'nam_bao_tu'];
  it.each(FOES)('%s: dạng a, b, c giữ đủ 5 s', (id) => {
    const t = { none: leftAt(id), a: leftAt(id, 'a'), b: leftAt(id, 'b'), c: leftAt(id, 'c') };
    console.log('GAU', id, JSON.stringify(t));
    expect([t.a, t.b, t.c]).toEqual([-1, -1, -1]);
  });
  it('tinh anh cũng bị giữ', () => {
    expect(leftAt('golem_dam', 'a', true)).toBe(-1);
  });
  it('quái đang ra đòn hoặc đang biến hình không bị khựng cắt ngang; quái cầm khiên không khựng', () => {
    const w = mk();
    call(w, { aheadTiles: 2, intervalMs: 500, pull: 200 });
    const es = [0, 1, 2].map((i) => foe(w, 2 * TILE + 60, i * 30 - 30));
    const s = foe(w, 2 * TILE, 100);
    setDef(s, { shield: {} as never });
    step(w, ms(200) - 1); // ngay trước nhịp kéo đầu (200 ms)
    Object.assign(es[1]!, { attackOrigin: { ...es[1]!.pos }, attackDir: { x: 0, y: 0 } }); // cú lao đứng tại chỗ, không tự hết vì đã đi đủ quãng
    (['telegraph', 'attack', 'transform'] as const).forEach((st, i) => es[i]!.setState(st, w.time, 60_000));
    const ev = step(w, 2);
    expect(ev.filter((x) => x.type === 'beastAct')).toHaveLength(1);
    expect(es.map((e) => e.state)).toEqual(['telegraph', 'attack', 'transform']);
    expect(s.state).not.toBe('hurt');
  });
  it('dạng c: khựng kéo dài qua hết trói để đà kéo chậm còn tác dụng', () => {
    const w = mk();
    call(w, { aheadTiles: 2, intervalMs: 500, pull: 200, stunMs: 200 });
    const e = foe(w, 2 * TILE + 100, 0);
    step(w, ms(200) + 1);
    expect(e.state).toBe('hurt');
    expect(e.stateUntil - e.stateSince).toBe(200 + content.combat.enemyHurtStunMs);
  });
});

describe('dấu của chim (AC-099-5-6, 8-6)', () => {
  const dmgOn = (w: World, e: Enemy) => {
    w.rng.next = () => 0.5;
    const before = e.hp;
    w.hitEnemy(e, 1000, w.hero.pos, 0, 0, { seat: 0 });
    return before - e.hp;
  };
  it('chim đi theo bé; chưa mở nút thì dấu không đổi số; 2 chim vẫn +6 %; đòn cỗ máy không ăn dấu', () => {
    const w = mk(2);
    const e = foe(w, 100, 0);
    const plain = dmgOn(w, e);
    call(w, { summon: 'bird', radius: 192 });
    expect(dmgOn(w, e)).toBe(plain);
    call(w, { summon: 'bird', radius: 192, markMul: 0.06 });
    call(w, { summon: 'bird', radius: 192, markMul: 0.06 }, 1);
    expect(dmgOn(w, e)).toBe(Math.round(plain * 1.06));
    const before = e.hp;
    w.hitEnemy(e, 1000, w.hero.pos, 0, 0, { seat: 0, engine: true });
    expect(before - e.hp).toBe(1000);
    w.hero.pos.x += 40;
    step(w);
    expect(w.beasts.filter((b) => b.kind === 'bird' && b.seat === 0).map((b) => b.x)).toEqual([w.hero.pos.x, w.hero.pos.x]);
  });
  it('chim dạng c: trói mỗi quái một lần, không trừ máu', () => {
    const w = mk();
    call(w, { summon: 'bird', radius: 192, rootMs: 800 });
    const e = foe(w, 100, 0);
    const ev = step(w, ms(2000));
    expect(ev.filter((x) => x.type === 'enemyStunned')).toHaveLength(1);
    expect(lost(e)).toBe(0);
  });
});

describe('hồi (AC-099-5-11, 5-14)', () => {
  it('hồi bé trong vùng theo nhịp, hai thú không cộng đôi; chủ rời thì tắt', () => {
    const w = mk(2);
    const h = w.heroes[1]!;
    const heal = { summon: 'treant', durationMs: 3000, radius: 160, healTeamPct: 0.1, healEveryMs: 500 };
    step(w); // tick đầu dấu an toàn hồi đầy: hạ máu sau đó
    call(w, heal);
    call(w, { ...heal, summon: 'lifetree' });
    h.pos = { ...w.heroes[0]!.pos };
    h.hp = 1;
    step(w, ms(1000));
    expect(h.hp).toBe(1 + 2 * Math.round(h.maxHp * 0.1));
    w.removeSeat(0);
    const hp = h.hp;
    step(w, ms(1000));
    expect(h.hp).toBe(hp);
  });
});

describe('thú chớp (AC-099-2-1, 2-2, 2-3, 2-7, 5-1, 5-2, 5-7)', () => {
  const shots = (w: World) => w.heroShots.length;
  it('lao tới quái gần nhất dù ở sau lưng; cắn đúng 1 lần rồi tan', () => {
    const w = mk();
    const far = foe(w, 250, 0);
    const near = foe(w, -150, 60);
    rush(w);
    expect(shots(w)).toBe(1);
    const ev = step(w, ms(1000));
    expect(hits(ev).map((h) => h.uid)).toEqual([near.uid]);
    expect(lost(far)).toBe(0);
    expect(shots(w)).toBe(0);
  });
  it('cùng khoảng cách: uid nhỏ hơn', () => {
    const w = mk();
    const a = foe(w, 0, 150);
    const b = foe(w, 0, -150);
    w.enemies.reverse();
    rush(w);
    expect(hits(step(w, ms(1000))).map((h) => h.uid)).toEqual([Math.min(a.uid, b.uid)]);
  });
  it('quái đang chạy vẫn bị cắn', () => {
    const w = mk();
    const e = foe(w, 250, 0);
    rush(w);
    let n = 0;
    for (let i = 0; i < 60; i++) {
      e.pos.y += 3;
      n += hits(step(w)).length;
    }
    expect(n).toBe(1);
  });
  it('không quái: lao theo hướng nhìn, hết tầm thì tan', () => {
    const w = mk();
    w.hero.setFacing(0, -1);
    rush(w, { rangeTiles: 2 });
    step(w);
    expect(w.heroShots[0]!.vel.x).toBe(0);
    expect(w.heroShots[0]!.vel.y).toBeLessThan(0);
    step(w, ms(1000));
    expect(shots(w)).toBe(0);
  });
  it('3 sói: sói k nhắm quái gần thứ k, thiếu quái thì quay vòng', () => {
    const w = mk();
    const a = foe(w, 150, 0);
    const b = foe(w, -200, 0);
    rush(w, { count: 3 });
    const ev = hits(step(w, ms(1000)));
    expect(ev.filter((h) => h.uid === a.uid)).toHaveLength(2);
    expect(ev.filter((h) => h.uid === b.uid)).toHaveLength(1);
  });
  it('sói con: quái đơn độc nhận đúng 2 đòn (1 sói + 1 sói con), sói con không đẻ tiếp', () => {
    const w = mk();
    const e = foe(w, 150, 0);
    w.rng.next = () => 0.5;
    rush(w, { damageMul: 2, cubMul: 1 });
    const ev = hits(step(w, ms(1500)));
    expect(ev.map((h) => h.uid)).toEqual([e.uid, e.uid]);
    expect(ev[1]!.damage).toBeLessThan(ev[0]!.damage);
    expect(Math.abs(ev[1]!.damage - ev[0]!.damage / 2)).toBeLessThanOrEqual(1);
    expect(shots(w)).toBe(0);
  });
  it('tường chặn', () => {
    const rows = BIG.map((r, i) => (i >= 1 && i <= 7 ? r.slice(0, 11) + '#' + r.slice(12) : r));
    const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 's', heroStats: stats });
    w.enemies.length = 0;
    w.hero.setFacing(1, 0);
    const e = foe(w, 3 * TILE, 0);
    rush(w);
    step(w, ms(1000));
    expect(lost(e)).toBe(0);
  });
});

describe('Hệ Sinh Vật (AC-099-3-2, 3-3)', () => {
  it('elements bật: thưởng hệ của bé áp cho đòn Sinh Vật; quái Ám × 1,25, Độc × 0,8', () => {
    const run = (element?: string, gear = 1) => {
      const w = mk(1, { elements: true });
      const e = foe(w, 150, 0);
      setDef(e, { element });
      w.hero.elementMul = gear;
      w.rng.next = () => 0.5;
      rush(w, {}, 0, 'sinhvat');
      step(w, ms(1000));
      return lost(e);
    };
    const plain = run();
    expect(Math.abs(run('am') - plain * 1.25)).toBeLessThanOrEqual(1);
    expect(Math.abs(run('doc') - plain * 0.8)).toBeLessThanOrEqual(1);
    expect(Math.abs(run(undefined, 1.08) - plain * 1.08)).toBeLessThanOrEqual(1);
  });
});

describe('thú đánh boss (AC-099-6-1)', () => {
  const regions = Object.keys(BOSS_ARENAS);
  it('đủ 5 boss', () => expect(regions).toHaveLength(5));
  const paths: [string, (w: World) => void][] = [
    ['thú chớp', (w) => rush(w)],
    ['vật thú theo nhịp', (w) => call(w, { summon: 'tiger', damageMul: 1, intervalMs: 500, radius: 200 })],
    ['vật thú không nhịp', (w) => call(w, { summon: 'treant', damageMul: 1, stunMs: 500, radius: 200 })],
  ];
  it.each(regions)('%s: 3 đường sát thương trừ máu boss; boss bất tử thì bị chặn', (region) => {
    for (const [name, cast] of paths) {
      for (const blocked of [false, true]) {
        const w = new World(bossArena(region, 10)!.level, content, { seed: 's', heroStats: stats });
        w.enemies.length = 0;
        const b = w.boss!;
        Object.defineProperty(b, 'invulnerable', { get: () => blocked });
        (b as unknown as { shieldBlocks: () => boolean }).shieldBlocks = () => false;
        (b as unknown as { update: () => void }).update = () => {};
        b.state = 'idle' as never;
        w.hero.pos = { x: b.pos.x - 100, y: b.pos.y };
        w.hero.setFacing(1, 0);
        const hp = b.hp;
        cast(w);
        step(w, ms(1000));
        if (blocked) expect(b.hp, `${name} bị chặn`).toBe(hp);
        else expect(b.hp, name).toBeLessThan(hp);
      }
    }
  });
});

describe('công hạ, gấu cạnh boss (AC-099-6-3, 5-10)', () => {
  it('đòn cuối do thú tính cho bé gọi', () => {
    const w = mk(2);
    const e = foe(w, 150, 0);
    e.hp = 1;
    rush(w, {}, 1);
    const ko = step(w, ms(1000)).find((x) => x.type === 'enemyDefeated');
    expect(ko).toMatchObject({ uid: e.uid, seat: 1 });
  });
  it('gấu đứng cạnh boss 5 s: boss không bị dời, không đổi mục tiêu', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 's', heroStats: stats });
    w.enemies.length = 0;
    const b = w.boss!;
    (b as unknown as { update: () => void }).update = () => {};
    b.state = 'idle' as never;
    w.hero.pos = { x: b.pos.x - 200, y: b.pos.y };
    w.hero.setFacing(1, 0);
    const before = [b.pos.x, b.pos.y, b.targetSeat, b.hp];
    call(w, { aheadTiles: 2, intervalMs: 500, pull: 200, stunMs: 200 });
    step(w, ms(5000));
    expect([b.pos.x, b.pos.y, b.targetSeat, b.hp]).toEqual(before);
  });
});

describe('tất định, không đụng bé khác, không rút rng (G4, G6, AC-099-10-10)', () => {
  const KINDS = ['bird', 'bear', 'treant', 'tiger', 'lifetree', 'grove'];
  it('6 loại thú trong phòng trống 10 s: rng như không gọi', () => {
    const a = mk();
    const b = mk();
    for (const summon of KINDS) {
      call(b, { summon, damageMul: 1, intervalMs: 500, durationMs: 9000, stunMs: 300, pull: 100, healTeamPct: 0.05, healEveryMs: 500 });
      step(a);
      step(b);
    }
    step(a, ms(10_000));
    step(b, ms(10_000));
    expect(b.rng.state).toEqual(a.rng.state);
  });
  it('hai ván cùng hạt giống, 3 bé gọi thú: trạng thái trùng', () => {
    const run = () => {
      const w = mk(3);
      for (let i = 0; i < 6; i++) foe(w, 100 + i * 30, (i % 3) * 40 - 40);
      for (let t = 0; t < 12; t++) {
        const seat = t % 3;
        call(w, { summon: KINDS[t % 6]!, damageMul: 1, intervalMs: t % 2 ? 500 : 0, stunMs: 100, pull: 100 }, seat);
        rush(w, { count: 2, cubMul: 1 }, seat);
        step(w, 30);
      }
      return createHash('sha256').update(JSON.stringify({ r: w.rng.state, b: w.beasts.map((x) => [x.id, x.x, x.y]), h: w.heroes.map((h) => [h.pos, h.hp]), e: w.enemies.map((e) => [e.uid, e.pos, e.hp]) })).digest('hex');
    };
    expect(run()).toBe(run());
  });
  it('thú không trói, không đẩy bé khác', () => {
    const w = mk(2);
    const o = w.heroes[1]!;
    o.pos = { x: w.hero.pos.x + 100, y: w.hero.pos.y };
    const before = [o.pos.x, o.pos.y, o.hp];
    call(w, { damageMul: 1, intervalMs: 300, stunMs: 200, pull: 300 });
    rush(w);
    step(w, ms(1500));
    expect([o.pos.x, o.pos.y, o.hp]).toEqual(before);
  });
});

// K-251231-937 (K928 mục 5): AC mà GT-2 mới chỉ kiểm mã, nay kiểm theo hành vi. 2-8 (tạm dừng) ở src/game/scenes/beastPause937.test.ts.
describe('vật thú không chặn bé, quái, đạn (AC-099-2-7)', () => {
  it('cùng ván có và không có đủ 6 loại thú không tác dụng: đường đi của bé, quái và đạn trùng từng nhịp', () => {
    const run = (on: boolean) => {
      const w = mk(2);
      step(w);
      for (const h of w.heroes) h.pos.x += 3 * TILE;
      w.hero.setFacing(1, 0);
      if (on) for (const summon of ['bird', 'bear', 'treant', 'tiger', 'lifetree', 'grove']) call(w, { summon, durationMs: 9000, radius: 60, aheadTiles: 1 });
      const e = w.spawnEnemy('leaf_beetle', 1, 1);
      Object.assign(e.pos, { x: w.hero.pos.x + 200, y: w.hero.pos.y });
      e.aggro = true;
      w.fireHeroShot({ x: 1, y: 0 }, { speed: 200, rangeTiles: 7, radius: 10, damageMul: 1, fx: 'a', pierce: 0, aoeRadius: 0, aoeMul: 1 });
      const trace: unknown[] = [];
      for (let i = 0; i < 180; i++) {
        w.step([{ ...NO_INPUT, mx: i < 60 ? 1 : 0 }, NO_INPUT]);
        w.drainEvents();
        trace.push([w.heroes.map((h) => [h.pos.x, h.pos.y, h.hp]), e.pos.x, e.pos.y, e.hp, w.heroShots.map((p) => [p.pos.x, p.pos.y])]);
      }
      return { trace, beasts: w.beasts.length };
    };
    const a = run(false);
    const b = run(true);
    expect(b.beasts).toBeGreaterThan(0);
    expect(b.trace).toEqual(a.trace);
  });
});

describe('thú và trùm, công hạ (AC-099-5-6, 6-1, 6-3)', () => {
  const regions = Object.keys(BOSS_ARENAS);
  /** Trùm đứng yên cách bé 0 100 px; `front` = khiên trước của trùm đang đỡ. */
  const arena = (region: string, n = 1, front = false) => {
    const w = new World(bossArena(region, 10)!.level, content, { seed: 's', ...(n > 1 ? { party: Array.from({ length: n }, () => seatOf) } : { heroStats: stats }) });
    w.enemies.length = 0;
    const b = w.boss!;
    (b as unknown as { shieldBlocks: () => boolean }).shieldBlocks = () => front;
    (b as unknown as { update: () => void }).update = () => {};
    b.state = 'idle' as never;
    for (const h of w.heroes) h.pos = { x: b.pos.x - 100, y: b.pos.y };
    for (const h of w.heroes) h.setFacing(1, 0);
    w.rng.next = () => 0.5;
    return { w, b };
  };
  const paths: [string, Record<string, number | string> | null][] = [
    ['thú chớp', null],
    ['vật thú theo nhịp', { summon: 'tiger', damageMul: 1, intervalMs: 5000, radius: 200 }],
    ['vật thú không nhịp', { summon: 'treant', damageMul: 1, stunMs: 500, radius: 200 }],
  ];
  const release = (w: World, p: (typeof paths)[number][1], seat: number) => (p ? call(w, p, seat) : rush(w, {}, seat));

  it.each(paths)('%s: ăn hệ số của đúng bé gọi; khiên trước của trùm chặn', (_n, p) => {
    const dmg = (mulSeat: number | null, front = false) => {
      const { w, b } = arena('forest', 2, front);
      if (mulSeat !== null) w.heroes[mulSeat]!.kitDmgMul = 1.5;
      const hp = b.hp;
      release(w, p, 1);
      step(w, ms(1000));
      return hp - b.hp;
    };
    const plain = dmg(null);
    expect(plain).toBeGreaterThan(0);
    expect(Math.abs(dmg(1) - plain * 1.5)).toBeLessThanOrEqual(2);
    expect(dmg(0)).toBe(plain);
    expect(dmg(null, true)).toBe(0);
  });
  it.each(regions)('%s: dấu chim tăng sát thương lên trùm đúng 6 %, 2 chim không cộng', (region) => {
    const dmg = (birds: number) => {
      const { w, b } = arena(region, 2);
      for (let s = 0; s < birds; s++) call(w, { summon: 'bird', radius: 192, markMul: 0.06 }, s);
      const hp = b.hp;
      rush(w);
      step(w, ms(1000));
      return hp - b.hp;
    };
    const plain = dmg(0);
    expect(dmg(1)).toBeGreaterThan(plain);
    expect(Math.abs(dmg(1) - plain * 1.06)).toBeLessThanOrEqual(2);
    expect(dmg(2)).toBe(dmg(1));
  });
  it.each(paths.slice(1))('%s: đòn cuối lên quái và trùm tính cho bé gọi (ghế 1)', (_n, p) => {
    const w = mk(2);
    const e = foe(w, 100, 0);
    e.hp = 1;
    w.heroes[1]!.pos = { ...w.hero.pos };
    call(w, p!, 1);
    expect(step(w, ms(1000)).find((x) => x.type === 'enemyDefeated')).toMatchObject({ uid: e.uid, seat: 1 });
    const boss = arena('forest', 2);
    boss.b.hp = 1;
    call(boss.w, p!, 1);
    const ev = step(boss.w, ms(1000));
    expect(ev.some((x) => x.type === 'bossDefeated')).toBe(true);
    expect(ev.filter((x) => x.type === 'bossHit').at(-1)).toMatchObject({ seat: 1 });
  });
});
