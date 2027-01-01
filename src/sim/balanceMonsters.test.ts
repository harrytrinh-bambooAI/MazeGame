// Cân bằng quái 0.8 (K-251227-190): đo như khi chơi thật (cờ classKit + setTier + creepLive bật), KHÔNG đụng golden (cờ live riêng).
// Đo: số đòn đánh thường hạ quái thường / tinh anh, số đòn quái hạ nhân vật, thời gian hạ quái khi đi đội, thời gian boss.
// Chạy lại: BAL_MONSTERS=1 BAL_OUT=/tmp/bal-sau.json npx vitest run src/sim/balanceMonsters   (BAL_BOSS=1 thêm đo boss bằng bot, vài phút)
// Bản TRƯỚC (cấu hình 0.7.x: quái cơ bản ×3, tinh anh không đổi, chơi chung chưa bật cờ): thêm BAL_BEFORE=1.
import { writeFileSync } from 'node:fs';
import { getContent, type ClassId } from '@/content';
import { clampEnemyLevel } from '@/domain/combat/enemyStats';
import { mitigate } from '@/domain/character/stats';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { Enemy } from './enemy';
import { parseAsciiLevel } from './level';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const ON = process.env.BAL_MONSTERS === '1';
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'sword', alchemist: 'wand', beastmaster: 'wand' } as const;
const CLS = ['guardian', 'ranger', 'mage'] as const;
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;
const LEVELS = [5, 10, 20, 23, 30] as const;
const W = 25;
const H = 13;
const ROWS = Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : '.')).join('') + '#'));

type Ev = Record<string, any>;
const BEFORE = process.env.BAL_BEFORE === '1';
// Bản trước 0.8: chỉ ×3/×3/1,25/1,25, không hệ số tinh anh, không sàn chênh cấp, chơi chung chưa bật cờ quái live.
if (BEFORE)
  Object.assign(content.combat, {
    // Bản 0.8 (nhánh feat/balance-0.8): ×3/×3/1,25/1,25, tinh anh 2,2/2,5, sàn 4 đòn / 6%, KHÔNG luật người chơi/boss/chí tử.
    creepLiveScale: { hp: 3, atk: 3, speed: 1.25, react: 1.25, eliteHp: 2.2, eliteAtk: 2.5, minHits: 4, minHitPct: 0.06 },
    liveRules: { regenMul: 1, regenOtherPct: 0, regenIdleMs: 0, gearShieldMax: 1, bossHp: 1, bossAtk: 1, bossPhaseMs: 0, lethalMs: 0, potionCdMs: 0, bossHitPct: 0, bossHitPctParty: 0, exposedMs: 0, bossPhaseLethalRadius: 220, heavyEnemies: [], heavyMul: 1, telegraphMs: {}, eliteLethalMs: 0, eliteLethalCdMs: 0, eliteLethalRadius: 120, eliteShieldMs: 0, eliteShieldAt: [] },
  });
// Thử số tạm: BAL_OVR='{"partyScale":{"2":{"enemyDamageMul":1}},"liveRules":{"heavyMul":1}}' (gộp nông theo khóa con) — chỉ để đo, không ghi vào dữ liệu.
if (process.env.BAL_OVR) {
  const cb = content.combat as unknown as Record<string, Record<string, unknown>>;
  for (const [k, v] of Object.entries(JSON.parse(process.env.BAL_OVR) as Record<string, Record<string, unknown>>))
    for (const [k2, v2] of Object.entries(v)) {
      const t = cb[k]![k2];
      if (v2 && typeof v2 === 'object' && t && typeof t === 'object') Object.assign(t, v2);
      else cb[k]![k2] = v2;
    }
}
const PARTY_LIVE = !BEFORE;

/** Một trận tay đôi trong phòng trống: quái 1 con ở cạnh nhân vật. `passive`: nhân vật đứng im (đo số đòn quái hạ nhân vật). */
export function duel(o: { cls: ClassId; level: number; region: string; def: string; elite?: boolean; n?: number; creepLive: boolean; }) {
  const def = content.enemies.get(o.def)!;
  const mLevel = clampEnemyLevel(content.regionById.get(o.region)!, o.level);
  const n = o.n ?? 1;
  const stats = referenceHeroStats(content, o.cls, o.level, undefined, undefined, true);
  const kit = kitCombat(content, o.cls, o.level);
  const seat = { stats, petId: null, kit };
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, {
    seed: 'duel',
    ...(n === 1 ? { heroStats: stats, heroKit: kit } : { party: Array.from({ length: n }, () => seat) }),
    classKit: true,
    creepLive: o.creepLive,
  });
  w.enemies.length = 0;
  for (const h of w.heroes) {
    h.weapon = WEAPON[o.cls];
    if (o.cls === 'guardian') h.hasShield = true;
    h.critRate = 0; // đo sạch, không nhiễu bởi bạo kích
  }
  const e = new Enemy(900, 'duel', def, mLevel, { x: w.hero.pos.x + 64, y: w.hero.pos.y }, !!o.elite);
  e.applyParty(w.scale, w.creep);
  w.enemies.push(e);
  w.heroes.forEach((h, i) => {
    h.pos = { x: w.hero.pos.x, y: w.hero.pos.y + (i - (n - 1) / 2) * 20 };
    h.setFacing(1, 0);
  });
  let hits = 0;
  let hurts = 0;
  let dmgSum = 0;
  let downAt = -1;
  let killAt = -1;
  const heroHp = w.hero.maxHp;
  for (let t = 0; t < 120000 && killAt < 0 && downAt < 0; t += STEP_MS) {
    // Người đánh: quay mặt và bám sát quái (quái bắn xa lùi ra thì đuổi theo), đánh liên tục.
    const ins = w.heroes.map((h) => {
      const dx = e.pos.x - h.pos.x;
      const dy = e.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      h.setFacing(dx / d, dy / d);
      return { ...NO_INPUT, mx: d > 70 ? dx / d : 0, my: d > 70 ? dy / d : 0, attack: true };
    });
    w.step(n === 1 ? ins[0]! : ins);
    for (const ev of w.drainEvents() as Ev[]) {
      if (ev.type === 'enemyHit' && ev.uid === 900) hits++;
      if (ev.type === 'heroHurt' && (ev.seat ?? 0) === 0) {
        hurts++;
        dmgSum += ev.damage;
      }
      if (ev.type === 'heroDown' && downAt < 0 && (ev.seat ?? 0) === 0) downAt = w.time;
      if (ev.type === 'enemyHit' && ev.uid === 900 && ev.killed && killAt < 0) killAt = w.time;
    }
  }
  const meanHit = hurts > 0 ? dmgSum / hurts : mitigate(e.atk, stats.def);
  return { mLevel, hits, hurts, toDown: heroHp / meanHit, secs: killAt >= 0 ? killAt / 1000 : NaN, downSecs: downAt >= 0 ? downAt / 1000 : NaN, hp: e.maxHp, atk: e.atk, heroHp, heroDef: stats.def, heroAtk: stats.atk };
}

/** Quái thường chiến đấu được (bỏ hỗ trợ không đánh, bỏ quái giáp chặn đòn trước mặt: đo đòn đánh thường sẽ lệch). */
export const meleeDefs = (region: string) => [...content.enemies.values()].filter((d) => d.regionId === region && d.atk.perLevel > 0 && d.role !== 'shield' && d.role !== 'support');

const mean = (xs: number[]) => {
  const f = xs.filter(Number.isFinite);
  return f.reduce((a, b) => a + b, 0) / Math.max(1, f.length);
};

/** Bảng solo: mỗi (nghề, cấp, vùng): đòn hạ quái thường / tinh anh (trung bình các quái vùng), đòn quái hạ người, giây hạ quái. */
export function soloTable(creepLive: boolean) {
  const rows: Record<string, number | string>[] = [];
  for (const cls of CLS)
    for (const level of LEVELS)
      for (const region of REGIONS) {
        const own = clampEnemyLevel(content.regionById.get(region)!, level);
        // Chỉ ghi vùng của chính cấp đó và Rừng (đi cày vùng thấp: đúng ca Harry báo).
        if (!(own === level || region === 'forest')) continue;
        const defs = meleeDefs(region);
        const norm = defs.map((d) => duel({ cls, level, region, def: d.id, creepLive }));
        const elite = defs.map((d) => duel({ cls, level, region, def: d.id, elite: true, creepLive }));
        rows.push({
          cls, level, region, mobLv: norm[0]!.mLevel,
          hitsNorm: +mean(norm.map((r) => r.hits)).toFixed(1), minNorm: Math.min(...norm.map((r) => r.hits)),
          hitsElite: +mean(elite.map((r) => r.hits)).toFixed(1),
          secNorm: +mean(norm.map((r) => r.secs)).toFixed(1),
          mobHitsToDown: +mean(norm.map((r) => r.toDown)).toFixed(1),
          mobHitsToDownElite: +mean(elite.map((r) => r.toDown)).toFixed(1),
        });
      }
  return rows;
}

/** Đội n người: giây hạ một quái thường (mọi người cùng đánh) so với solo, cùng cờ. */
export function partyTable(creepLive: boolean) {
  const rows: Record<string, number | string>[] = [];
  for (const [cls, level, region] of [['guardian', 5, 'forest'], ['guardian', 23, 'forest'], ['guardian', 23, 'mist_swamp'], ['ranger', 23, 'mist_swamp'], ['mage', 30, 'mist_swamp']] as const) {
    const defs = meleeDefs(region);
    for (const n of [1, 2, 3])
      rows.push({
        cls, level, region, n,
        secNorm: +mean(defs.map((d) => duel({ cls, level, region, def: d.id, n, creepLive }).secs)).toFixed(2),
        hitsEach: +mean(defs.map((d) => duel({ cls, level, region, def: d.id, n, creepLive }).hits / n)).toFixed(1),
      });
  }
  return rows;
}

/** Trận boss bằng bot: `d` mức độ khó (medium = Dễ), `n` người (ghép ba nghề theo thứ tự cls đầu tiên). Trả thắng, số lần bị hạ, giây. */
function bossFight(region: string, cls: ClassId, level: number, d: 'medium' | 'hard' | 'very_hard' = 'medium', n = 1) {
  const order: ClassId[] = [cls, ...CLS.filter((c) => c !== cls)].slice(0, n);
  const seats = order.map((c) => ({ stats: referenceHeroStats(content, c, level, undefined, undefined, true), petId: null, kit: kitCombat(content, c, level) }));
  const lv = resolveLevel(content, d === 'medium' ? `boss:${region}` : `boss:${region}|d=${d}`, level, undefined, n).level;
  const w = new World(lv, content, { seed: `bal-${cls}`, classKit: true, creepLive: true, ...(n === 1 ? { heroStats: seats[0]!.stats, heroKit: seats[0]!.kit } : { party: seats }) });
  w.heroes.forEach((h, i) => {
    h.weapon = WEAPON[order[i]!];
    if (order[i] === 'guardian') h.hasShield = true;
  });
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  let engaged = -1;
  let downs = 0;
  let done = false;
  for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
    const ins = bots.map((b) => b.input());
    w.step(n === 1 ? ins[0]! : ins);
    if (engaged < 0 && w.boss && w.boss.state !== 'dormant') engaged = w.time;
    for (const e of w.drainEvents()) {
      if (e.type === 'bossDefeated') done = true;
      if (e.type === 'heroDown') downs++;
    }
  }
  return { done, downs, secs: Math.round((w.time - Math.max(0, engaged)) / 1000) };
}

/** Ván bot đi hết màn một mình (hoặc đội n bot cùng đi): thắng = tới lối thoát trước khi bị hạ / hết 15 phút (BAL_MIN). */
export function botRun(region: string, cls: ClassId, level: number, seed: string, n = 1) {
  const order: ClassId[] = [cls, ...CLS.filter((c) => c !== cls)];
  const seats = order.slice(0, n).map((c) => ({ stats: referenceHeroStats(content, c, level, undefined, undefined, true), petId: null, kit: kitCombat(content, c, level) }));
  const lv = resolveLevel(content, `gen:${region}:${seed}`, level, undefined, n).level;
  const w = new World(lv, content, { seed, classKit: true, creepLive: true, ...(n === 1 ? { heroStats: seats[0]!.stats, heroKit: seats[0]!.kit } : { party: seats }) });
  w.heroes.forEach((h, i) => {
    h.weapon = WEAPON[order[i]!];
    if (order[i] === 'guardian') h.hasShield = true;
  });
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  let won = false;
  let downs = 0;
  let t = 0;
  for (; t < 60 * 60 * Number(process.env.BAL_MIN ?? 15) && !won; t++) {
    const ins = bots.map((b) => b.input());
    w.step(n === 1 ? ins[0]! : ins);
    for (const e of w.drainEvents()) {
      if (e.type === 'heroDown') downs++;
      if (e.type === 'exitReached' && w.allAtExit()) won = true;
    }
  }
  return { won, downs, secs: Math.round(t / 60) };
}

describe.runIf(ON)('đo quái 0.8', () => {
  it('bảng solo + đội (+ boss)', () => {
    const out: Record<string, unknown> = {};
    out.solo = soloTable(true);
    out.party = partyTable(PARTY_LIVE);
    // BAL_BOSSD="medium:3,hard:3,very_hard:3,hard:1" (mức:số người) — đo thời gian hạ boss theo mức (BOSS-DIFFICULTY §5 #7).
    if (process.env.BAL_BOSSD) {
      out.bossD = process.env.BAL_BOSSD.split(',').flatMap((it) => {
        const [d, n] = it.split(':') as ['medium' | 'hard' | 'very_hard', string];
        return [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30]].map(([r, l]) => ({ d, n: Number(n), region: r, ...bossFight(r as string, 'guardian', l as number, d, Number(n)) }));
      });
    }
    if (process.env.BAL_BOSS === '1') {
      out.boss = [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30]].flatMap(([r, l]) => CLS.map((c) => ({ region: r, level: l, cls: c, ...bossFight(r as string, c, l as number) })));
    }
    // Đợt mở rộng bot: BAL_SPEC="vùng:cấp:n,..." BAL_CLS=guardian,ranger,mage BAL_SEEDS=2 (mỗi hạt giống một nghề xoay vòng trong BAL_CLS)
    if (process.env.BAL_SPEC) {
      const cls = (process.env.BAL_CLS ?? 'guardian').split(',') as ClassId[];
      const seeds = Number(process.env.BAL_SEEDS ?? 2);
      out.botSpec = process.env.BAL_SPEC.split(',').map((it) => {
        const [r, l, n] = it.split(':') as [string, string, string];
        const runs = Array.from({ length: seeds }, (_, k) => ({ cls: cls[k % cls.length]!, ...botRun(r, cls[k % cls.length]!, Number(l), `bal${k}`, Number(n)) }));
        return { region: r, level: Number(l), n: Number(n), cls: cls.join('/'), wins: runs.filter((x) => x.won).length, runs: runs.length, downs: runs.reduce((a, x) => a + x.downs, 0), secs: Math.round(mean(runs.map((x) => x.secs))) };
      });
    }
    if (process.env.BAL_BOT === '1') {
      const cases: [string, number][] = [['forest', 23], ['mist_swamp', 23]];
      out.bot = cases.flatMap(([r, l]) =>
        [1, 3].map((n) => {
          const runs = ['a', 'b'].map((sd, k) => botRun(r, CLS[k]!, l, `bal${sd}`, n));
          return { region: r, level: l, n, wins: runs.filter((x) => x.won).length, runs: runs.length, downs: runs.reduce((a, x) => a + x.downs, 0), secs: Math.round(mean(runs.map((x) => x.secs))) };
        }),
      );
    }
    writeFileSync(process.env.BAL_OUT ?? '/dev/null', JSON.stringify(out, null, 1));
    expect(Object.keys(out).length).toBeGreaterThan(0);
  }, 3_600_000);
});
