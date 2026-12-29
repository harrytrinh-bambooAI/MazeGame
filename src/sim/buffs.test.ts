// K-393 (PD-559): vật bổ trợ rơi khi hạ quái (cờ buffDrops) — tỉ lệ ~15 %, hiệu ứng + thời lượng, ván boss, cờ tắt giống từng bit.
import { getContent } from '@/content';
import { characterStats } from '@/domain/items/equipment';
import { BUFF_IDS, BUFFS, buffPool, type BuffId } from './buffs';
import { parseAsciiLevel } from './level';
import { NetEncoder, NetMirror, emptyFrame, mergeSnap } from './netSnapshot';
import { NO_INPUT } from './types';
import { World, type WorldOptions } from './world';

const content = getContent();
const ROWS = ['###########', '#.........#', '#.P.......#', '#.........#', '#...WBTWB.#', '#.........#', '###########'];
const BOSS_ROWS = ['###########', '#.........#', '#.P.......#', '#.........#', '#....G....#', '#.........#', '###########'];
const stats = characterStats(content, { classId: 'guardian', level: 10, equipment: {}, flags: {}, classKit: false }, new Map());

function mk(opts: Partial<WorldOptions> = {}, rows = ROWS, seed = 'bf') {
  return new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed, heroStats: stats, ...opts });
}
const fakeKill = (w: World, i: number) => (w as unknown as { maybeDropBuff(e: unknown): void }).maybeDropBuff({ spawnId: `enemy${i}`, pos: { x: 100, y: 100 } });
const drops = (w: World) => w.drainEvents().filter((e) => e.type === 'buffDrop').length;

describe('K-393 vật bổ trợ', () => {
  it('tỉ lệ rơi ~15 % trên nhiều hạt giống', () => {
    let n = 0;
    let tries = 0;
    for (let s = 0; s < 80; s++) {
      const w = mk({ buffDrops: true }, ROWS, `seed${s}`);
      for (let i = 0; i < 50; i++) fakeKill(w, i);
      n += w.buffDrops.length;
      tries += 50;
    }
    const rate = n / tries;
    expect(rate).toBeGreaterThan(0.13);
    expect(rate).toBeLessThan(0.17);
  });

  it('hạ quái thật rơi vật ở chỗ quái ngã; quái hồi (`:r`) không rơi; cùng hạt giống = cùng kết quả', () => {
    const run = (seed: string) => {
      const w = mk({ buffDrops: true }, ROWS, seed);
      for (const e of w.enemies) w.hitEnemy(e, 1e6, w.hero.pos, 0, 0, { noCrit: true });
      return w.buffDrops.map((d) => `${d.kind}@${d.x},${d.y}`).join('|');
    };
    let any = '';
    for (let s = 0; s < 40 && !any; s++) any = run(`k${s}`);
    expect(any).not.toBe('');
    expect(run('k7')).toBe(run('k7'));
    const w = mk({ buffDrops: true });
    for (let i = 0; i < 200; i++) (w as unknown as { maybeDropBuff(e: unknown): void }).maybeDropBuff({ spawnId: `enemy1:r${i}`, pos: { x: 0, y: 0 } });
    expect(w.buffDrops.length).toBe(0);
  });

  it('loại đi lần lượt theo bảng (không quay thưởng); ván boss không có Vô địch / Hồi chiêu ngay', () => {
    const w = mk({ buffDrops: true });
    for (let i = 0; i < 400; i++) fakeKill(w, i);
    const kinds = w.buffDrops.map((d) => d.kind);
    const pool = buffPool(false);
    const start = pool.indexOf(kinds[0]!);
    kinds.forEach((k, i) => expect(k).toBe(pool[(start + i) % pool.length]));
    expect(new Set(kinds).size).toBe(BUFF_IDS.length);

    for (let s = 0; s < 10; s++) {
      const b = mk({ buffDrops: true }, BOSS_ROWS, `boss${s}`);
      expect(b.boss).toBeTruthy();
      for (let i = 0; i < 200; i++) fakeKill(b, i);
      const bk = new Set(b.buffDrops.map((d) => d.kind));
      expect(bk.has('invincible')).toBe(false);
      expect(bk.has('cdReset')).toBe(false);
      expect(bk.size).toBe(BUFF_IDS.length - 2);
    }
  });

  it('nhặt: hiệu ứng đúng thời lượng (Vô địch 30 s), hết giờ tắt, nhặt lại làm mới hạn', () => {
    const w = mk({ buffDrops: true });
    const h = w.hero;
    w.step({ ...NO_INPUT });
    w.buffDrops.push({ id: 1, kind: 'invincible', x: h.pos.x, y: h.pos.y });
    w.step({ ...NO_INPUT });
    expect(w.buffDrops.length).toBe(0);
    expect(w.drainEvents().some((e) => e.type === 'buffTaken' && e.kind === 'invincible')).toBe(true);
    const t0 = w.time;
    expect(BUFFS.invincible.durationMs).toBe(30000);
    expect(h.buffUntil.invincible! - t0).toBeLessThanOrEqual(30000);
    expect(h.buffUntil.invincible! - t0).toBeGreaterThan(30000 - 40);
    const hp = h.hp;
    h.iframesUntil = 0;
    w.damageHero(999, { x: h.pos.x + 20, y: h.pos.y }, 0);
    expect(h.hp).toBe(hp);
    // nhặt lại sau 10 s → hạn tính lại từ lúc nhặt
    w.time += 10000;
    w.applyBuff(h, 'invincible');
    expect(h.buffUntil.invincible).toBe(w.time + 30000);
    // hết giờ → nhận sát thương như thường
    w.time = h.buffUntil.invincible! + 1;
    h.iframesUntil = 0;
    w.damageHero(5, { x: h.pos.x + 20, y: h.pos.y }, 0);
    expect(h.hp).toBeLessThan(hp);
  });

  it('mỗi loại đúng hiệu ứng', () => {
    const at = (_kind: BuffId) => {
      const w = mk({ buffDrops: true });
      w.step({ ...NO_INPUT });
      return { w, h: w.hero };
    };
    // tốc chạy
    {
      const a = at('speed');
      const b = at('speed');
      b.w.applyBuff(b.h, 'speed');
      const x0 = a.h.pos.x;
      for (let i = 0; i < 10; i++) {
        a.w.step({ ...NO_INPUT, mx: 1 });
        b.w.step({ ...NO_INPUT, mx: 1 });
      }
      expect((b.h.pos.x - x0) / (a.h.pos.x - x0)).toBeCloseTo(1 + BUFFS.speed.amount, 1);
    }
    // tốc đánh: đòn thường kết thúc sớm hơn
    {
      const endOf = (buff: boolean) => {
        const { w, h } = at('atkSpeed');
        if (buff) w.applyBuff(h, 'atkSpeed');
        w.step({ ...NO_INPUT, attack: true });
        const t0 = w.time;
        while (h.state === 'attack' && w.time - t0 < 5000) w.step({ ...NO_INPUT });
        return w.time - t0;
      };
      expect(endOf(true)).toBeLessThan(endOf(false) / (1 + BUFFS.atkSpeed.amount) + 40);
    }
    // hồi máu
    {
      const gain = (buff: boolean) => {
        const w = mk({ buffDrops: true }, ['#########', '#.......#', '#...P...#', '#.......#', '#########']);
        w.step({ ...NO_INPUT });
        w.step({ ...NO_INPUT });
        const h = w.hero;
        h.hp = 1;
        if (buff) w.applyBuff(h, 'regen');
        const t0 = w.time;
        while (w.time - t0 < 1000) w.step({ ...NO_INPUT });
        return { got: h.hp - 1, want: Math.floor(h.maxHp * BUFFS.regen.amount) };
      };
      expect(gain(false).got).toBe(0);
      const r = gain(true);
      expect(r.got).toBeGreaterThanOrEqual(r.want - 1);
      expect(r.got).toBeLessThanOrEqual(r.want + 1);
    }
    // sát thương (đòn cố định, không chí mạng; dao động 0.9–1.1 dùng chung rng → so cùng hạt giống)
    {
      const hit = (buff: boolean) => {
        const { w, h } = at('damage');
        if (buff) w.applyBuff(h, 'damage');
        const e = w.enemies[0]!;
        const hp0 = e.hp;
        w.hitEnemy(e, 10, h.pos, 0, 0, { noCrit: true });
        return hp0 - e.hp;
      };
      expect(hit(true)).toBeGreaterThan(hit(false));
    }
    // hồi chiêu ngay
    {
      const { w, h } = at('cdReset');
      h.cooldownUntil = { K: w.time + 9000, L: w.time + 9000, SPACE: w.time + 9000 };
      w.applyBuff(h, 'cdReset');
      expect(h.cooldownUntil).toEqual({});
      expect(h.buffUntil.cdReset).toBeUndefined();
    }
    // khiên + đèn lồng dùng lại cơ chế sẵn có
    {
      const { w, h } = at('shield');
      w.applyBuff(h, 'shield');
      expect(h.gearShield).toBe(Math.round(h.maxHp * BUFFS.shield.amount));
      w.applyBuff(h, 'lantern');
      expect(w.lanternActive(h)).toBe(true);
      expect(h.visionBonus).toBe(BUFFS.lantern.amount);
    }
    // hết giờ → tắt
    {
      const { w, h } = at('speed');
      w.applyBuff(h, 'speed');
      expect(h.buffOn('speed', w.time)).toBe(true);
      expect(h.buffOn('speed', w.time + BUFFS.speed.durationMs)).toBe(false);
    }
  });

  it('cờ tắt: không vật, không gọi RNG thêm, ảnh mạng không có bd/bf — giống từng bit với World không truyền cờ', () => {
    const a = mk({}, ROWS, 'same');
    const b = mk({ buffDrops: false }, ROWS, 'same');
    for (let i = 0; i < 300; i++) {
      const inp = { ...NO_INPUT, mx: i % 40 < 20 ? 1 : -1, attack: i % 3 === 0 };
      a.step(inp);
      b.step(inp);
    }
    for (const e of a.enemies) a.hitEnemy(e, 1e6, a.hero.pos, 0, 0);
    for (const e of b.enemies) b.hitEnemy(e, 1e6, b.hero.pos, 0, 0);
    expect(b.buffDrops.length).toBe(0);
    expect(drops(b)).toBe(0);
    expect(JSON.stringify(b.rng.state)).toBe(JSON.stringify(a.rng.state));
    expect(b.hero.pos).toEqual(a.hero.pos);
    const snap = new NetEncoder(b).full();
    expect('bd' in snap).toBe(false);
    expect(Object.values(snap.h ?? {}).some((r) => 'bf' in r)).toBe(false);
  });

  it('tổ đội: host gửi vật + hạn buff qua ảnh, khách thấy và mất vật khi đã nhặt', () => {
    const host = mk({ buffDrops: true });
    const guest = mk({ buffDrops: true });
    const enc = new NetEncoder(host);
    const mirror = new NetMirror(guest);
    host.buffDrops.push({ id: 5, kind: 'damage', x: 300, y: 300 });
    let f = mergeSnap(emptyFrame(), enc.snapshot() as unknown as Record<string, unknown>);
    mirror.apply(f, null, 0, f.t);
    expect(guest.buffDrops).toEqual([{ id: 5, kind: 'damage', x: 300, y: 300 }]);
    host.applyBuff(host.hero, 'speed');
    host.buffDrops.length = 0;
    host.step({ ...NO_INPUT });
    f = mergeSnap(f, enc.snapshot() as unknown as Record<string, unknown>);
    mirror.apply(f, null, 0, f.t);
    expect(guest.buffDrops.length).toBe(0);
    expect(guest.hero.buffUntil.speed).toBeCloseTo(host.hero.buffUntil.speed!, 0);
  });
});
