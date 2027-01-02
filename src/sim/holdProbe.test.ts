// US-102 thẻ C14: bot giữ cổng và bài đo BALANCE 2.6. Ván thử luôn chạy; bảng đo đầy đủ CHỈ chạy khi HOLD_PROBE=1:
//   HOLD_PROBE=1 HOLD_OUT=/tmp/hold.jsonl npx vitest run src/sim/holdProbe.test.ts --pool=forks --maxWorkers=1 --testTimeout=1800000
// Mỗi ván ghi một dòng JSON ngay khi xong. HOLD_ONLY=1:5,3:40 (số bé:cấp) để chạy riêng vài ô; HOLD_SEEDS (mặc định 9);
// HOLD_BOTS=normal,child,forget,still (mặc định cả bốn, BALANCE 2.9). Đo đủ bảng thì chấm đạt / không theo `gradeHold`.
import { appendFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsFor } from '@/domain/character/classKit';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { holdLevelId, type HoldMode } from '@/domain/race';
import { Bot } from './bot';
import { Grid, TILE } from './grid';
import { holdLayoutOf, type Cell } from './holdMap';
import { holdOf } from './mechanisms/hold';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const CLASSES: readonly [ClassId, string][] = [['guardian', 'sword'], ['ranger', 'bow'], ['mage', 'wand'], ['assassin', 'dagger'], ['alchemist', 'flask'], ['beastmaster', 'whistle']];
/** Vùng quái theo cấp bé thấp nhất (BALANCE 2.3). */
const regionOf = (lv: number) => ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'][Math.min(4, Math.floor((lv - 1) / 10))]!;
/** Ghế `i` của hạt giống `k`: các nghề trong đội cách đều nhau, xoay theo hạt giống. */
const classesOf = (n: number, k: number) => Array.from({ length: n }, (_, i) => CLASSES[(k + i * (n === 2 ? 3 : 2)) % CLASSES.length]!);
const seatOf = ([cls, weapon]: readonly [ClassId, string], lv: number): PartySeat => ({
  stats: referenceHeroStats(content, cls, lv, undefined, undefined, true),
  gear: referenceHeroGear(content, cls, lv),
  weapon: weapon as PartySeat['weapon'],
  hasShield: cls === 'guardian',
  skills: kitSkillsFor(content, cls, lv, undefined, weapon as never),
  kit: kitCombat(content, cls, lv),
});

/** `still` = đứng yên ở chỗ vào: không đi, không đánh; đội trưởng bấm ▶ mỗi quãng chuẩn bị (không thì ván không bắt đầu). */
export type Persona = 'normal' | 'child' | 'forget' | 'still' | 'stick';

/** `at` = đặt mọi bé ở ô này lúc vào ván (đo chỗ vào của Giữ Đèn); chỗ dậy sau khi ngã không đổi. */
export function playHold(n: number, lv: number, k: number, who: Persona = 'normal', capMs = 10 * 60_000, mode: HoldMode = 'gate', at?: Cell) {
  const seed = `giu-${k}`;
  const classes = classesOf(n, k);
  const level = resolveLevel(content, holdLevelId(regionOf(lv), seed, mode), lv).level;
  // Cờ như `MazeScene.makeWorld` của ván chơi chung; không pet, không cỗ máy thiên phú, bot không uống bình.
  const w = new World(level, content, { seed, party: classes.map((c) => seatOf(c, lv)), foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true });
  const bots = w.heroes.map((_, i) => new Bot(w, who === 'child' || who === 'forget' || who === 'stick' ? { holdPersona: who } : {}, i));
  // LỖI CÓ SẴN ngoài thẻ (skills.ts, chiêu lướt): phần lướt còn lại cỡ 1e-14 px làm `while (moved < total)` lặp mãi (gặp ở
  // 3 bé cấp 5, hạt giống 5, Sát Thủ). Bài đo bỏ mọi bước đi dưới 0,01 px để vòng đó thoát; bỏ dòng này khi mã game đã sửa.
  const move = w.moveHero.bind(w);
  w.moveHero = (dx, dy, hero) => (Math.hypot(dx, dy) < 0.01 ? undefined : move(dx, dy, hero)) as ReturnType<typeof move>;
  const h = holdOf(w);
  const downs = w.heroes.map(() => 0);
  const hurt = w.heroes.map(() => 0);
  let lowest = h.hp;
  if (at) for (const hero of w.heroes) hero.pos = { x: (at.tx + 0.5) * TILE, y: (at.ty + 0.5) * TILE };
  // Chỉ Giữ Đèn: quái của từng phía (A trái, B phải theo chỗ thấy lần đầu), con nào tới được chỗ đánh Đèn; mốc bé bị kéo quái, trúng, ngã.
  const lampX = (holdLayoutOf(level.id).face.tx + 0.5) * TILE;
  const foeSide = new Map<number, number>();
  const arrived = new Set<number>();
  const pulled = new Set<number>();
  const first: { pull?: number; hurt?: number; down?: number } = {};
  while (h.ph !== 'won' && h.ph !== 'lost' && w.time < capMs) {
    if (who === 'still' && h.ph === 'prep') h.go(w);
    w.step(bots.map((b) => (who === 'still' ? NO_INPUT : b.input())));
    for (const e of w.drainEvents()) {
      if (e.type === 'heroDown') (downs[e.seat ?? 0]!++, (first.down ??= w.time));
      else if (e.type === 'heroHurt') (hurt[e.seat ?? 0]! += e.damage / w.heroes[e.seat ?? 0]!.maxHp), (first.hurt ??= w.time);
    }
    if (mode === 'lamp')
      for (const e of w.enemies) {
        if (!e.alive) continue;
        if (!foeSide.has(e.uid)) foeSide.set(e.uid, Grid.tileOf(e.pos.x) * TILE < lampX ? 0 : 1);
        if (h.arrivedAt(e.uid) !== undefined) arrived.add(e.uid);
        if (e.aggro) (pulled.add(e.uid), (first.pull ??= w.time));
      }
    lowest = Math.min(lowest, h.hp);
  }
  const mins = w.time / 60_000;
  return {
    who,
    n,
    lv,
    k,
    classes: classes.map((c) => c[0]),
    result: h.ph === 'won' ? 'thắng' : h.ph === 'lost' ? 'thua' : 'treo',
    wave: h.wave + 1,
    gate: h.hp,
    secs: Math.round(w.time / 1000),
    downs,
    hurtPctPerMin: hurt.map((x) => Math.round((x / mins) * 100)),
    rescued: h.rescued,
    alive: w.enemies.filter((e) => e.alive).length,
    // Chỉ thêm cột cho Giữ Đèn: dòng của Giữ Cổng giữ nguyên từng chữ.
    ...(mode === 'lamp' && {
      reach: [0, 1].map((s) => {
        const ids = [...foeSide].filter(([, v]) => v === s).map(([uid]) => uid);
        return [ids.filter((uid) => arrived.has(uid)).length, ids.length] as const;
      }),
      pulled: pulled.size,
      firstPull: first.pull === undefined ? null : Math.round(first.pull / 1000),
      firstHurt: first.hurt === undefined ? null : Math.round(first.hurt / 1000),
      firstDown: first.down === undefined ? null : Math.round(first.down / 1000),
    }),
  };
}

type Row = Pick<ReturnType<typeof playHold>, 'who' | 'n' | 'lv' | 'result' | 'secs' | 'downs' | 'gate'>;
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

/** Ngưỡng máy BALANCE 2.9 (chỉ để bắt lùi), Giữ Đèn dùng cùng bộ (PD-1052). Bot nào không đo thì không có dòng. */
export function gradeHold(rows: readonly Row[], mode: HoldMode = 'gate') {
  const vat = mode === 'lamp' ? 'Đèn' : 'cổng';
  const out: { name: string; got: string; ok: boolean }[] = [];
  const of = (who: Persona) => rows.filter((r) => r.who === who);
  /** Một dòng mỗi tiêu chí: giá trị xấu nhất trong các ô (số bé:cấp). */
  const cells = (who: Persona, name: string, value: (rs: Row[]) => number, ok: (v: number) => boolean) => {
    if (!of(who).length) return;
    const by = new Map<string, Row[]>();
    for (const r of of(who)) by.set(`${r.n}:${r.lv}`, [...(by.get(`${r.n}:${r.lv}`) ?? []), r]);
    const got = [...by].map(([c, rs]) => [c, value(rs)] as const);
    const bad = got.filter(([, v]) => !ok(v));
    out.push({ name, ok: !bad.length, got: bad.length ? bad.map(([c, v]) => `${c}=${v}`).join(' ') : `${Math.min(...got.map((g) => g[1]))}..${Math.max(...got.map((g) => g[1]))}` });
  };
  const wins = (rs: Row[]) => rs.filter((r) => r.result === 'thắng').length;
  cells('normal', 'thường: thắng ≥ 7 / 9 mỗi ô', wins, (v) => v >= 7);
  cells('normal', 'thường: thời gian giữa 138..300 giây (2,3–5 phút)', (rs) => median(rs.map((r) => r.secs)), (v) => v >= 138 && v <= 300);
  cells('normal', 'thường: ngã giữa ≤ 3 mỗi bé', (rs) => Math.max(...rs[0]!.downs.map((_, i) => median(rs.map((r) => r.downs[i]!)))), (v) => v <= 3);
  cells('child', 'bé nhỏ: thắng ≥ 5 / 9 mỗi ô', wins, (v) => v >= 5);
  // BALANCE 2.6, chỉ Giữ Đèn: đội 2, 3 bé đi một chỗ.
  cells('stick', 'dính nhau: thắng ≥ 5 / 9 mỗi ô', wins, (v) => v >= 5);
  const hit = of('forget').filter((r) => r.gate < 100).length;
  if (of('forget').length) out.push({ name: `quên ${vat}: ≥ 5 / 81 ván ${vat} < 100`, got: `${hit} / ${of('forget').length}`, ok: hit >= 5 });
  const zero = of('still').filter((r) => r.gate <= 0).length;
  if (of('still').length) out.push({ name: `đứng yên: ${vat} về 0 ở mọi ván`, got: `${zero} / ${of('still').length}`, ok: zero === of('still').length });
  return out;
}

describe('ngưỡng máy BALANCE 2.9 (PD-1037, 1039, 1040)', () => {
  /** 81 ván mỗi bot, mọi ván vừa đúng ngưỡng. */
  const edge = () =>
    (['normal', 'child', 'forget', 'still'] as const).flatMap((who) =>
      [1, 2, 3].flatMap((n) =>
        [5, 20, 40].flatMap((lv) =>
          Array.from({ length: 9 }, (_, k) => ({ who, n, lv, result: k < (who === 'child' ? 5 : 7) ? 'thắng' : 'thua', secs: 138, downs: Array(n).fill(3) as number[], gate: who === 'still' ? 0 : who === 'forget' && n === 1 && lv === 5 && k < 5 ? 99 : 100 })),
        ),
      ),
    );
  const failed = (rows: ReturnType<typeof edge>) => gradeHold(rows).filter((g) => !g.ok).map((g) => g.name);

  it('đúng ngưỡng thì đạt; không còn đòi cổng 40–95 hay «quên cổng» ≤ 70', () => {
    expect(failed(edge())).toEqual([]);
  });
  const cell = (who: Persona, r: { who: Persona; n: number; lv: number }) => r.who === who && r.n === 2 && r.lv === 40;
  it.each([
    ['thường thắng 6 / 9 một ô', 'normal', { result: 'thua' }, 3, 'thường: thắng'],
    ['thời gian giữa 137 giây', 'normal', { secs: 137 }, 9, 'thường: thời gian'],
    ['thời gian giữa 301 giây', 'normal', { secs: 301 }, 9, 'thường: thời gian'],
    ['ngã giữa 4', 'normal', { downs: [4, 4] }, 9, 'thường: ngã'],
    ['bé nhỏ thắng 4 / 9 một ô', 'child', { result: 'thua' }, 1, 'bé nhỏ: thắng'],
    ['đứng yên còn cổng ở một ván', 'still', { gate: 1 }, 1, 'đứng yên'],
  ] as const)('%s → không đạt', (_name, who, patch, count, want) => {
    let left: number = count;
    const rows = edge().map((r) => (cell(who, r) && left-- > 0 ? { ...r, ...patch, downs: [...('downs' in patch ? patch.downs : r.downs)] } : r));
    expect(failed(rows)).toHaveLength(1);
    expect(failed(rows)[0]).toContain(want);
  });
  it('«quên cổng» chỉ 4 / 81 ván cổng < 100 → không đạt', () => {
    let left = 1;
    const rows = edge().map((r) => (r.who === 'forget' && r.gate < 100 && left-- > 0 ? { ...r, gate: 100 } : r));
    expect(failed(rows)).toEqual([expect.stringContaining('quên cổng')]);
  });
});

describe('C14 bot giữ cổng', () => {
  it('một bé: bot tự ra ô vai, chơi hết ván tới có kết quả, không quái kẹt', () => {
    const got = playHold(1, 5, 0);
    expect(got.result).not.toBe('treo');
    expect([got.secs > 30, got.rescued]).toEqual([true, 0]);
  });

  it('bot «đứng yên» thua, bot «bé nhỏ» không dùng chiêu, bot «quên cổng» chơi hết ván', () => {
    expect(playHold(1, 5, 0, 'still').result).toBe('thua');
    expect(playHold(1, 5, 0, 'child').result).not.toBe('treo');
    expect(playHold(1, 5, 0, 'forget').result).not.toBe('treo');
  });

  it('Giữ Đèn: vào vòng sáng thì đợt bắt đầu, chơi hết ván, hai phía đều có quái, không quái kẹt', () => {
    const got = playHold(2, 20, 0, 'normal', undefined, 'lamp');
    expect([got.result === 'treo', got.secs > 30, got.rescued]).toEqual([false, true, 0]);
    expect(got.reach!.every(([, spawned]) => spawned > 0)).toBe(true);
  });

  it('tất định: hai lần cùng hạt giống ra cùng kết quả', () => {
    expect(playHold(2, 20, 1)).toEqual(playHold(2, 20, 1));
  });

  it('các đội có đủ sáu nghề ở mỗi cỡ đội', () => {
    for (const n of [1, 2, 3]) expect(new Set(Array.from({ length: 9 }, (_, k) => classesOf(n, k).map((c) => c[0])).flat()).size, `${n} bé`).toBe(6);
  });
});

describe.runIf(process.env.HOLD_PROBE === '1')('C14 bảng đo BALANCE 2.9', () => {
  const mode = (process.env.HOLD_MODE ?? 'gate') as HoldMode;
  // Ván thử số mới: đè khoá `lamp` chỉ trong tiến trình đo này, `hold.json` không đổi.
  if (process.env.HOLD_PATCH) Object.assign(content.hold.lamp!, JSON.parse(process.env.HOLD_PATCH));
  const stand = process.env.HOLD_AT?.split(',').map(Number);
  const only = process.env.HOLD_ONLY?.split(',');
  const cells = [1, 2, 3].flatMap((n) => [5, 20, 40].map((lv) => [n, lv] as const)).filter(([n, lv]) => !only || only.includes(`${n}:${lv}`));
  const bots = (process.env.HOLD_BOTS?.split(',') ?? ['normal', 'child', 'forget', 'still']) as Persona[];
  const rows: ReturnType<typeof playHold>[] = [];
  for (const [who, n, lv] of bots.flatMap((b) => cells.map(([n, lv]) => [b, n, lv] as const))) {
    it.runIf(who !== 'stick' || n > 1)(`${who}: ${n} bé, cấp ${lv}`, () => {
      for (let k = 0; k < Number(process.env.HOLD_SEEDS ?? 9); k++) {
        const got = playHold(n, lv, k, who, undefined, mode, stand && { tx: stand[0]!, ty: stand[1]! });
        rows.push(got);
        const line = JSON.stringify(got);
        if (process.env.HOLD_OUT) appendFileSync(process.env.HOLD_OUT, `${line}\n`);
        console.log(line);
      }
    }, 1_800_000);
  }
  // Chấm chỉ khi đo đủ bảng: ngưỡng đếm trên 9 ô × 9 hạt giống.
  it.runIf(!only && Number(process.env.HOLD_SEEDS ?? 9) === 9)('bảng đạt / không theo BALANCE 2.9', () => {
    const table = gradeHold(rows, mode);
    for (const g of table) console.log(`${g.ok ? 'ĐẠT' : 'KHÔNG'} · ${g.name} · ${g.got}`);
    expect(table.filter((g) => !g.ok)).toEqual([]);
  });
});
