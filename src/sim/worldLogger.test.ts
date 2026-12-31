import { writeFileSync } from 'node:fs';
import { getContent } from '@/content';
import { SessionLog } from '@/core/sessionLog';
import { baseStats } from '@/domain/character/stats';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { partyScaleVersion } from './party';
import type { HeroInput, SimEvent } from './types';
import { World } from './world';
import { WorldLogger, type WorldLoggerOptions } from './worldLogger';

const content = getContent();

function rec(profile: 'full' | 'low' = 'full') {
  const log = new SessionLog({ flushMs: 0 });
  log.enabled = true;
  log.keepAll = true;
  log.begin({ app: 'me-cung-anh-sang', ver: 'test', mode: 'test', profile }, 'test.ndjson');
  return log;
}
const parsed = (log: SessionLog) => log.kept.map((l) => JSON.parse(l) as { n: number; k: string; t?: number; [f: string]: unknown });
const kinds = (log: SessionLog) => new Set(parsed(log).map((l) => l.k));

function forest(seed: string) {
  const l = content.levels.get('forest_01')!;
  const level = parseAsciiLevel(l.id, l.regionId, l.level, l.rows);
  const region = content.regionById.get(l.regionId)!;
  return new World(level, content, { seed, heroStats: baseStats(content.classes.get('guardian')!, content.progression, region.levelRange![0]) });
}

function play(w: World, ticks: number, logger: WorldLogger | null) {
  const bot = new Bot(w);
  const seen: string[] = [];
  logger?.describe();
  for (let i = 0; i < ticks; i++) {
    const input = bot.input();
    w.step(input);
    const evs = w.drainEvents();
    logger?.afterStep(evs, input);
    for (const e of evs) seen.push(e.type);
    if (evs.some((e) => e.type === 'exitReached')) break;
  }
  return seen;
}

describe('WorldLogger: không ảnh hưởng mô phỏng', () => {
  it('cùng seed, bật/tắt logger → snapshot, thời gian, chỉ số và dãy sự kiện giống hệt', () => {
    const a = forest('det-1');
    const b = forest('det-1');
    const evA = play(a, 60 * 120, null);
    const log = rec();
    const evB = play(b, 60 * 120, new WorldLogger(b, log));
    expect(evB).toEqual(evA);
    expect(b.time).toBe(a.time);
    expect(JSON.stringify(b.snapshot())).toBe(JSON.stringify(a.snapshot()));
    expect(b.hero.pos).toEqual(a.hero.pos);
    expect(b.hero.hp).toBe(a.hero.hp);
    expect(b.enemies.map((e) => [e.pos.x, e.pos.y, e.hp, e.state])).toEqual(a.enemies.map((e) => [e.pos.x, e.pos.y, e.hp, e.state]));
    expect(log.kept.length).toBeGreaterThan(50);
  });
});

describe('WorldLogger: ánh xạ sự kiện', () => {
  it('đủ loại sự kiện chính, NDJSON hợp lệ, n tăng dần, t không giảm', () => {
    const w = forest('map-1');
    const log = rec();
    play(w, 60 * 150, new WorldLogger(w, log));
    const lines = parsed(log);
    const ns = lines.map((l) => l.n);
    expect(ns).toEqual([...ns].sort((x, y) => x - y));
    expect(new Set(ns).size).toBe(ns.length);
    let lastT = -1;
    for (const l of lines) if (l.t !== undefined) (expect(l.t).toBeGreaterThanOrEqual(lastT), (lastT = l.t));
    const k = kinds(log);
    for (const need of ['hdr', 'lvl.world', 'en.list', 'h', 'in', 'atk', 'hit', 'en.st', 'e', 'vis']) expect(k, need).toContain(need);
    const world = lines.find((l) => l.k === 'lvl.world')!;
    expect(world).toMatchObject({ level: 'forest_01', grid: expect.any(Array) });
    const hs = lines.filter((l) => l.k === 'h');
    expect(hs[0]).toMatchObject({ x: expect.any(Number), y: expect.any(Number), tx: expect.any(Number), st: expect.any(String), hp: expect.any(Number) });
    const hit = lines.find((l) => l.k === 'hit')!;
    expect(hit).toMatchObject({ id: expect.any(String), dmg: expect.any(Number), via: expect.any(String) });
  });

  it('tần suất mẫu: full ≈ 8 Hz hero tối đa, low thưa hơn', () => {
    const count = (p: 'full' | 'low') => {
      const w = forest('rate-1');
      const log = rec(p);
      const lg = new WorldLogger(w, log, { profile: p });
      for (let i = 0; i < 60 * 20; i++) {
        const input: HeroInput = { mx: 1, my: 0, attack: false, interact: false };
        w.step(input);
        lg.afterStep(w.drainEvents(), input);
      }
      return parsed(log).filter((l) => l.k === 'h').length;
    };
    const full = count('full');
    const low = count('low');
    expect(full).toBeLessThanOrEqual(8 * 20 + 2);
    expect(full).toBeGreaterThan(low);
  });

  it('K-741: hit / bhit của cỗ máy ghi eng: 1; đòn thường không có trường eng', () => {
    const w = forest('eng-log');
    const log = rec();
    const lg = new WorldLogger(w, log);
    const at = { damage: 5, x: 0, y: 0, killed: false };
    const evs: SimEvent[] = [
      { type: 'enemyHit', uid: 1, ...at, eng: true },
      { type: 'enemyHit', uid: 1, ...at },
      { type: 'bossHit', exposed: false, ...at, eng: true },
      { type: 'bossHit', exposed: false, ...at },
    ];
    w.step({ mx: 0, my: 0 } as HeroInput);
    lg.afterStep(evs, { mx: 0, my: 0 } as HeroInput);
    const hits = parsed(log).filter((l) => l.k === 'hit' || l.k === 'bhit');
    expect(hits.map((l) => [l.k, 'eng' in l ? l['eng'] : 'vắng'])).toEqual([['hit', 1], ['hit', 'vắng'], ['bhit', 1], ['bhit', 'vắng']]);
  });

  it('boss: awake / state / mẫu b / bhit / phase / dead, kèm skill và nguồn sát thương', () => {
    const lvl = content.regionById.get('crystal_mine')!.levelRange![1];
    const level = bossArena('crystal_mine', lvl)!.level;
    const w = new World(level, content, { seed: 'boss-log', heroStats: referenceHeroStats(content, 'guardian', lvl, 'uncommon') });
    const log = rec();
    const lg = new WorldLogger(w, log);
    lg.describe();
    const bot = new Bot(w);
    let done = false;
    for (let i = 0; i < 60 * 60 * 10 && !done; i++) {
      const input = bot.input();
      w.step(input);
      const evs = w.drainEvents();
      lg.afterStep(evs, input);
      done = evs.some((e: SimEvent) => e.type === 'exitReached');
    }
    lg.summary(done ? 'complete' : 'timeout');
    const k = kinds(log);
    for (const need of ['boss.awake', 'boss.state', 'b', 'bhit', 'boss.dead', 'lvl.sum']) expect(k, need).toContain(need);
    const sum = parsed(log).find((l) => l.k === 'lvl.sum')!;
    expect((sum['dealt'] as Record<string, number>)['basic'] ?? 0).toBeGreaterThan(0);
  });
});

function corridor() {
  const level = parseAsciiLevel('t', 'forest', 1, ['##########', '#P...#..X#', '##########']);
  return new World(level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 5) });
}
function drive(w: World, lg: WorldLogger, input: HeroInput, n: number) {
  for (let i = 0; i < n; i++) {
    w.step(input);
    lg.afterStep(w.drainEvents(), input);
  }
}
const IDLE: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const warns = (log: SessionLog) => parsed(log).filter((l) => l.k === 'warn');
const codes = (log: SessionLog) => warns(log).map((l) => l['code']);

describe('WorldLogger: bất biến (WARN khi trạng thái xấu được tiêm vào)', () => {
  const mkLg = (o: WorldLoggerOptions = {}) => {
    const w = corridor();
    const log = rec();
    return { w, log, lg: new WorldLogger(w, log, o) };
  };

  it('trạng thái sạch → không WARN', () => {
    const { w, log, lg } = mkLg();
    drive(w, lg, { mx: 1, my: 0, attack: false, interact: false }, 120);
    drive(w, lg, IDLE, 120);
    expect(codes(log)).toEqual([]);
  });

  it('NaN vị trí, hp > max, hp âm, mana âm', () => {
    const { w, log, lg } = mkLg();
    drive(w, lg, IDLE, 5);
    w.hero.hp = w.hero.maxHp * 3;
    drive(w, lg, IDLE, 2);
    w.hero.hp = -5;
    w.hero.mana = -1;
    drive(w, lg, IDLE, 2);
    w.hero.pos.x = Number.NaN;
    drive(w, lg, IDLE, 20);
    expect(codes(log)).toEqual(expect.arrayContaining(['hp_over_max', 'negative_value', 'nan_pos']));
    // NaN được ghi thành chuỗi (JSON hợp lệ).
    expect(warns(log).find((l) => l['code'] === 'nan_pos')).toMatchObject({ who: 'hero', x: 'NaN' });
  });

  it('anh hùng trong tường, ra ngoài bản đồ', () => {
    const { w, log, lg } = mkLg();
    drive(w, lg, IDLE, 5);
    w.hero.pos = { x: 5.5 * TILE, y: 1.5 * TILE }; // ô '#'
    drive(w, lg, IDLE, 30);
    expect(codes(log)).toContain('hero_in_wall');
    w.hero.pos = { x: 99 * TILE, y: 1.5 * TILE };
    drive(w, lg, IDLE, 30);
    expect(codes(log)).toContain('out_of_map');
  });

  it('giữ phím di chuyển mà đứng yên > ngưỡng → hero_stuck, rồi hero.unstuck', () => {
    const { w, log, lg } = mkLg({ stuckMs: 1500 });
    drive(w, lg, { mx: 1, my: 0, attack: false, interact: false }, 60 * 6); // đi tới bức tường ở cột 5
    const st = warns(log).filter((l) => l['code'] === 'hero_stuck');
    expect(st).toHaveLength(1);
    expect(st[0]!['solidNESW']).toBeDefined();
    drive(w, lg, { mx: -1, my: 0, attack: false, interact: false }, 30);
    expect(kinds(log)).toContain('hero.unstuck');
  });

  it('đạn không bao giờ kết thúc → proj_stale', () => {
    const { w, log, lg } = mkLg({ projMaxMs: 2000 });
    w.projectiles.push({ id: 777, ownerUid: -1, pos: { x: 3 * TILE, y: 1.5 * TILE }, prev: { x: 3 * TILE, y: 1.5 * TILE }, vel: { x: 0, y: 0 }, radius: 4, damage: 1, knockback: 0, rangeLeft: 1e9 });
    drive(w, lg, IDLE, 60 * 4);
    expect(codes(log)).toContain('proj_stale');
  });

  it('sát thương lạ: một đòn > 50% máu tối đa, và sát thương NaN', () => {
    const { w, log, lg } = mkLg();
    drive(w, lg, IDLE, 3);
    w.emit({ type: 'heroHurt', damage: Math.round(w.hero.maxHp * 0.8), x: w.hero.pos.x, y: w.hero.pos.y });
    w.emit({ type: 'enemyHit', uid: 1, damage: Number.NaN, x: 0, y: 0, killed: false });
    drive(w, lg, IDLE, 2);
    expect(codes(log)).toEqual(expect.arrayContaining(['dmg_outlier', 'dmg_invalid']));
  });

  it('mỗi mã WARN bị chặn ở warnCap dòng (còn lại chỉ đếm)', () => {
    const { w, log, lg } = mkLg({ warnCap: 3 });
    for (let i = 0; i < 10; i++) lg.warn('x_test', { i });
    expect(warns(log)).toHaveLength(3);
    expect(lg.totals.warns['x_test']).toBe(10);
    void w;
  });

  it('mất máu không có sự kiện → ghi hero.hp untracked_damage', () => {
    const { w, log, lg } = mkLg();
    drive(w, lg, IDLE, 20);
    w.hero.hp -= 7;
    drive(w, lg, { mx: 1, my: 0, attack: false, interact: false }, 30);
    expect(parsed(log).find((l) => l.k === 'hero.hp')).toMatchObject({ cause: 'untracked_damage', delta: -7 });
  });
});

describe('Bot chơi thường với logger: không có WARN', () => {
  // Đã biết: không có. Nếu sau này xuất hiện WARN hợp lệ, ghi vào Docs/engineering/LOGGING.md mục "WARN đã biết" và lọc ở đây.
  const KNOWN: string[] = [];
  const ids = [...content.levels.keys()].slice(0, 3);
  it.each(ids)('%s', (id) => {
    const l = content.levels.get(id)!;
    const level = parseAsciiLevel(l.id, l.regionId, l.level, l.rows);
    const region = content.regionById.get(l.regionId)!;
    const w = new World(level, content, { seed: 'warnfree', heroStats: baseStats(content.classes.get('guardian')!, content.progression, region.levelRange![0]) });
    const log = rec();
    play(w, 60 * 60 * 6, new WorldLogger(w, log));
    const bad = warns(log).filter((x) => !KNOWN.includes(String(x['code'])));
    expect(bad.map((x) => `${x['code']}@${x['t']}`)).toEqual([]);
  });
});

describe.each(['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])('Bot đấu boss %s với logger: không có WARN', (region) => {
  it('sạch', () => {
    const lvl = content.regionById.get(region)!.levelRange![1];
    const w = new World(bossArena(region, lvl)!.level, content, { seed: 'bw', heroStats: referenceHeroStats(content, 'guardian', lvl, 'uncommon') });
    const log = rec();
    play(w, 60 * 60 * 10, new WorldLogger(w, log));
    // Đã biết: bot ép vào tường khi đấu boss Đầm Lầy (hero_stuck ~3 s ở ô (10,5)) — hành vi bot, xem Docs/engineering/LOGGING.md.
    const KNOWN = region === 'mist_swamp' ? ['hero_stuck'] : [];
    expect(warns(log).filter((x) => !KNOWN.includes(String(x['code']))).map((x) => `${x['code']}@${x['t']} ${JSON.stringify(x)}`)).toEqual([]);
  });
});

// Chạy `UPDATE_LOG_FIXTURE=1 npx vitest run src/sim/worldLogger.test.ts -t fixture` để sinh lại tools/fixtures/sample-session.ndjson.
describe('WorldLogger: chơi chung — ghi theo chỗ', () => {
  const partyForest = (n: number) => {
    const l = content.levels.get('forest_01')!;
    const level = parseAsciiLevel(l.id, l.regionId, l.level, l.rows);
    const st = baseStats(content.classes.get('guardian')!, content.progression, 3);
    return new World(level, content, { seed: 'party-log', party: Array.from({ length: n }, () => ({ stats: st })) });
  };
  it('lvl.world + lvl.sum có party.n, phiên bản partyScale; đếm ngã / được cứu / cứu / Giúp / rớt theo từng chỗ', () => {
    const w = partyForest(3);
    const log = rec();
    const lg = new WorldLogger(w, log);
    lg.describe();
    const world = parsed(log).find((x) => x.k === 'lvl.world')!;
    expect(world['party']).toMatchObject({ n: 3, scale: partyScaleVersion(content.combat) });
    expect((world['party'] as { seats: unknown[] }).seats).toHaveLength(3);
    w.emit({ type: 'heroDown', seat: 2 });
    w.emit({ type: 'heroDown', seat: 2 });
    w.emit({ type: 'heroDown', seat: 0 });
    w.emit({ type: 'heroRevived', seat: 2, by: 1, hp: 40, x: 10, y: 10 });
    w.emit({ type: 'helpOk', from: 0, to: 1, heal: 30.4 });
    w.emit({ type: 'helpOk', from: 0, to: 2, heal: 12 });
    w.emit({ type: 'seatLost', seat: 1 });
    w.emit({ type: 'seatBack', seat: 1 });
    lg.afterStep(w.drainEvents(), IDLE);
    expect(lg.seats!.map((s) => [s.seat, s.downs, s.revived, s.revives, s.helpGiven, s.helpGot, s.helpHeal, s.lost, s.back])).toEqual([
      [0, 1, 0, 0, 2, 0, 42, 0, 0],
      [1, 0, 0, 1, 0, 1, 0, 1, 1],
      [2, 2, 1, 0, 0, 1, 0, 0, 0],
    ]);
    expect(lg.totals.downs).toBe(3);
    const downs = parsed(log).filter((x) => x.k === 'hero.down');
    expect(downs.map((x) => x['seat'])).toEqual([2, 2, 0]);
    for (const k of ['party.revive', 'party.help', 'party.lost', 'party.back']) expect(kinds(log).has(k)).toBe(true);
    lg.summary('leave');
    const sum = parsed(log).find((x) => x.k === 'lvl.sum')!;
    expect(sum['party']).toMatchObject({ n: 3, scale: partyScaleVersion(content.combat) });
    expect((sum['party'] as { seats: { downs: number }[] }).seats.map((s) => s.downs)).toEqual([1, 0, 2]);
  });
  it('chuyển quyền: lên host giữa ván ghi hostFromTick (và hostToTick khi thôi), mốc máu/vị trí đặt lại → không cảnh báo giả', () => {
    const w = partyForest(3);
    const log = rec();
    const lg = new WorldLogger(w, log);
    lg.describe();
    // Như World phản chiếu được dựng lên host: thời gian, vị trí, máu đổi "nhảy cóc" mà logger không thấy từng bước.
    w.time = 60_000;
    w.tick = 3600;
    w.hero.hp = Math.round(w.hero.maxHp / 2);
    lg.markHost(w.tick);
    for (let i = 0; i < 30; i++) {
      w.step(w.heroes.map(() => IDLE));
      lg.afterStep(w.drainEvents(), IDLE);
    }
    expect(warns(log).map((x) => x['code'])).toEqual([]);
    expect(parsed(log).filter((x) => x.k === 'hero.hp' && x['cause'] === 'untracked_damage')).toEqual([]); // máu "tụt" lúc lên host không bị tính là sát thương lạ
    expect(parsed(log).some((x) => x.k === 'party.host' && x['tick'] === 3600)).toBe(true);
    lg.markClient(w.tick);
    lg.summary('leave');
    expect(parsed(log).find((x) => x.k === 'lvl.sum')!['party']).toMatchObject({ hostFromTick: 3600, hostToTick: w.tick });
  });
  it('host từ đầu: hostFromTick = 0, không có hostToTick', () => {
    const w = partyForest(2);
    const log = rec();
    const lg = new WorldLogger(w, log);
    lg.summary('leave');
    const p = parsed(log).find((x) => x.k === 'lvl.sum')!['party'] as Record<string, unknown>;
    expect(p['hostFromTick']).toBe(0);
    expect('hostToTick' in p).toBe(false);
  });
  it('một mình: nhật ký giữ dạng cũ (không có party, hero.down không có seat)', () => {
    const w = forest('solo-log');
    const log = rec();
    const lg = new WorldLogger(w, log);
    lg.describe();
    w.emit({ type: 'heroDown' });
    lg.afterStep(w.drainEvents(), IDLE);
    lg.summary('leave');
    expect(lg.seats).toBeNull();
    const p = parsed(log);
    expect(p.find((x) => x.k === 'lvl.world')!['party']).toBeUndefined();
    expect(p.find((x) => x.k === 'lvl.sum')!['party']).toBeUndefined();
    expect(p.find((x) => x.k === 'hero.down')!['seat']).toBeUndefined();
  });
  it('phiên bản partyScale ổn định và đổi khi bảng đổi', () => {
    const v = partyScaleVersion(content.combat);
    expect(v).toMatch(/^ps-[0-9a-f]{8}$/);
    expect(partyScaleVersion(content.combat)).toBe(v);
    const t = structuredClone(content.combat.partyScale);
    t['2'].enemyHpMul += 0.01;
    expect(partyScaleVersion({ ...content.combat, partyScale: t })).not.toBe(v);
  });
});

describe('fixture', () => {
  it.runIf(process.env['UPDATE_LOG_FIXTURE'])('ghi mẫu nhật ký (bot chơi rừng + WARN tiêm)', () => {
    const w = forest('fixture');
    const log = rec();
    log.begin({ app: 'me-cung-anh-sang', ver: '0.1.0', mode: 'dev', profile: 'full', char: { id: 'c1', name: 'Mẫu', classId: 'guardian', level: 3 }, level: { id: 'forest_01', regionId: 'forest' }, device: { touch: false, vw: 1280, vh: 720, dpr: 1, res: '1' } }, 'fixture.ndjson');
    log.event('lvl.enter', { level: 'forest_01', name: 'Rừng Thì Thầm', region: 'forest', seed: 'fixture', res: 1 }, 0);
    const lg = new WorldLogger(w, log, { stuckMs: 1500 });
    play(w, 60 * 45, lg);
    w.hero.hp = w.hero.maxHp * 2;
    drive(w, lg, IDLE, 3);
    w.hero.hp = w.hero.maxHp;
    log.event('cmd', { cmd: 'shop.buy', params: { itemId: 'hp_potion' }, ok: 0, err: 'NOT_ENOUGH_GOLD', msg: 'Không đủ vàng.' }, w.time);
    lg.summary('leave');
    log.end('test');
    writeFileSync(new URL('../../tools/fixtures/sample-session.ndjson', import.meta.url), log.kept.join('\n') + '\n');
  });
});
