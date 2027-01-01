// US-102 thẻ C14: bot giữ cổng và bài đo BALANCE 2.6. Ván thử luôn chạy; bảng đo đầy đủ CHỈ chạy khi HOLD_PROBE=1:
//   HOLD_PROBE=1 HOLD_OUT=/tmp/hold.jsonl npx vitest run src/sim/holdProbe.test.ts --pool=forks --maxWorkers=1 --testTimeout=1800000
// Mỗi ván ghi một dòng JSON ngay khi xong. HOLD_ONLY=1:5,3:40 (số bé:cấp) để chạy riêng vài ô; HOLD_SEEDS (mặc định 9);
// HOLD_BOTS=normal,child,forget,still (mặc định cả bốn, BALANCE 2.9).
import { appendFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsFor } from '@/domain/character/classKit';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { holdLevelId } from '@/domain/race';
import { Bot } from './bot';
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
export type Persona = 'normal' | 'child' | 'forget' | 'still';

export function playHold(n: number, lv: number, k: number, who: Persona = 'normal', capMs = 10 * 60_000) {
  const seed = `giu-${k}`;
  const classes = classesOf(n, k);
  const level = resolveLevel(content, holdLevelId(regionOf(lv), seed), lv).level;
  // Cờ như `MazeScene.makeWorld` của ván chơi chung; không pet, không cỗ máy thiên phú, bot không uống bình.
  const w = new World(level, content, { seed, party: classes.map((c) => seatOf(c, lv)), foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true });
  const bots = w.heroes.map((_, i) => new Bot(w, who === 'child' || who === 'forget' ? { holdPersona: who } : {}, i));
  // LỖI CÓ SẴN ngoài thẻ (skills.ts, chiêu lướt): phần lướt còn lại cỡ 1e-14 px làm `while (moved < total)` lặp mãi (gặp ở
  // 3 bé cấp 5, hạt giống 5, Sát Thủ). Bài đo bỏ mọi bước đi dưới 0,01 px để vòng đó thoát; bỏ dòng này khi mã game đã sửa.
  const move = w.moveHero.bind(w);
  w.moveHero = (dx, dy, hero) => (Math.hypot(dx, dy) < 0.01 ? undefined : move(dx, dy, hero)) as ReturnType<typeof move>;
  const h = holdOf(w);
  const downs = w.heroes.map(() => 0);
  const hurt = w.heroes.map(() => 0);
  let lowest = h.hp;
  while (h.ph !== 'won' && h.ph !== 'lost' && w.time < capMs) {
    if (who === 'still' && h.ph === 'prep') h.go(w);
    w.step(bots.map((b) => (who === 'still' ? NO_INPUT : b.input())));
    for (const e of w.drainEvents()) {
      if (e.type === 'heroDown') downs[e.seat ?? 0]!++;
      else if (e.type === 'heroHurt') hurt[e.seat ?? 0]! += e.damage / w.heroes[e.seat ?? 0]!.maxHp;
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
  };
}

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

  it('tất định: hai lần cùng hạt giống ra cùng kết quả', () => {
    expect(playHold(2, 20, 1)).toEqual(playHold(2, 20, 1));
  });

  it('các đội có đủ sáu nghề ở mỗi cỡ đội', () => {
    for (const n of [1, 2, 3]) expect(new Set(Array.from({ length: 9 }, (_, k) => classesOf(n, k).map((c) => c[0])).flat()).size, `${n} bé`).toBe(6);
  });
});

describe.runIf(process.env.HOLD_PROBE === '1')('C14 bảng đo BALANCE 2.6', () => {
  const only = process.env.HOLD_ONLY?.split(',');
  const cells = [1, 2, 3].flatMap((n) => [5, 20, 40].map((lv) => [n, lv] as const)).filter(([n, lv]) => !only || only.includes(`${n}:${lv}`));
  const bots = (process.env.HOLD_BOTS?.split(',') ?? ['normal', 'child', 'forget', 'still']) as Persona[];
  for (const [who, n, lv] of bots.flatMap((b) => cells.map(([n, lv]) => [b, n, lv] as const))) {
    it(`${who}: ${n} bé, cấp ${lv}`, () => {
      for (let k = 0; k < Number(process.env.HOLD_SEEDS ?? 9); k++) {
        const line = JSON.stringify(playHold(n, lv, k, who));
        if (process.env.HOLD_OUT) appendFileSync(process.env.HOLD_OUT, `${line}\n`);
        console.log(line);
      }
    }, 1_800_000);
  }
});
