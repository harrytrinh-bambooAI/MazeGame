// K-260101-260 · bài đo tạm (KHÔNG commit vào src). Chép vào worktree đo: src/sim/zzk260.test.ts. Không sửa dữ liệu trên đĩa.
// K260=1 K_ARMS=base,elem,react,cross:<id>,lane:<laneId>:<tier> K_CELLS=forest:10:1 (vùng:cấp:số bé) K_CLS=guardian,mage,ranger
// K_KIND=maze|boss K_SEEDS=3 K_SEED0=0 K_MIN=10 K_CAP=0.0015 K_OUT=tệp.jsonl
import { appendFileSync } from 'node:fs';
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsFor } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { laneOfLoadout } from './engines/lanes';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const env = process.env;
const content = getContent();
const CYC = [['lua', 'tho', 'kim', 'bang', 'thucvat'], ['gio', 'doc', 'sinhvat', 'am', 'set']];
const HE: Record<string, string> = { moss_wolf: 'sinhvat', leaf_beetle: 'thucvat', leaf_pangolin: 'kim', golem_dam: 'tho', tinh_the: 'kim', golem_khien: 'tho', tru_cong_huong: 'set', golem_thach_anh: 'am', nam_dam: 'doc', nam_den: 'lua', nam_bao_tu: 'thucvat', nam_lao: 'bang', linh_cot: 'kim', phao_banh_rang: 'kim', linh_khien: 'tho', tho_van_oc: 'set', linh_chot_bua: 'lua', long_giap: 'lua', long_phun: 'bang', long_vuot: 'kim', long_khien: 'tho', xa_long: 'set' };
const STRONG = Number(env.K_STRONG ?? 1.25);
const WEAK = Number(env.K_WEAK ?? 0.8);
const REACT_MUL = Number(env.K_REACT ?? 0.6);
/** Học chéo: số đề xuất [TẠM] (US-103-HOC-CHEO mục 4). */
const CROSS: Record<string, [string, number, number, Record<string, unknown>]> = {
  bong_doc: ['slow_zone', 22, 8000, { aheadTiles: 2.5, radius: 128, durationMs: 3000, slowMul: 0.5, damageMul: 0.8 }],
  mua_doc: ['rain', 44, 20000, { waves: 3, intervalMs: 380, radius: 192, damageMul: 1.1, aheadTiles: 3 }],
  phuoc_nho: ['potion', 20, 9000, { pick: 'nearest', buffDamage: 0.1, buffMs: 5000, rangeTiles: 6, radius: 64 }],
  thuoc_doi: ['potion', 40, 20000, { pick: 'zone', buffDamage: 0.1, buffDef: 0.1, buffMs: 5000, aheadTiles: 0, rangeTiles: 5, radius: 192 }],
  buoc_bong: ['stealth', 18, 8000, { durationMs: 1000, decoyMs: 0 }],
  man_dem: ['slow_zone', 38, 18000, { aheadTiles: 2, radius: 128, durationMs: 4000, slowMul: 0.8, damageMul: 0, veil: true }],
  chim_nho: ['beast_call', 20, 8000, { damageMul: 0, durationMs: 6000, radius: 160, summon: 'bird' }],
  soi_doi: ['beast_rush', 40, 18000, { damageMul: 2.4, projectileSpeed: 640, rangeTiles: 7, radius: 10 }],
};
const EL_OF: Record<string, string> = { bong_doc: 'doc', mua_doc: 'doc', buoc_bong: 'am', man_dem: 'am', chim_nho: 'sinhvat', soi_doi: 'sinhvat' };
const tally = { strong: 0, weak: 0, react: 0 };
let elemOn = false;
let reactOn = false;

const proto = World.prototype as any;
proto.elementMul = function (this: any, el: string | undefined, e: any): number {
  if (!this.elements || !el || !e.def.element) return 1;
  for (const c of CYC) {
    const a = c.indexOf(el);
    const d = c.indexOf(e.def.element);
    if (a < 0 || d < 0) continue;
    if (d === (a + 1) % 5) return tally.strong++, STRONG;
    if (a === (d + 1) % 5) return tally.weak++, WEAK;
  }
  return 1;
};
const PAIRS = ['bang+lua', 'gio+lua', 'bang+set', 'am+sinhvat', 'doc+gio'];
const mem = new WeakMap<object, { el: string; at: number; next: number }>();
const origHit = proto.hitEnemy;
proto.hitEnemy = function (this: any, e: any, atk: number, from: any, kb: number, hs: number, mods?: any) {
  origHit.call(this, e, atk, from, kb, hs, mods);
  const el = mods?.element;
  if (!reactOn || !el || e.hp <= 0) return;
  const m = mem.get(e) ?? { el, at: this.time, next: 0 };
  const key = [m.el, el].sort().join('+');
  if (m.el !== el && this.time - m.at <= 3000 && this.time >= m.next && PAIRS.includes(key)) {
    tally.react++;
    m.next = this.time + 2000;
    const extra = Math.round(atk * REACT_MUL);
    origHit.call(this, e, extra, from, 0, 0, { seat: mods.seat, noCrit: true });
    if (key === 'bang+lua') e.freezeUntil = Math.max(e.freezeUntil, this.time + 800);
  }
  m.el = el;
  m.at = this.time;
  mem.set(e, m);
};

function patch(elem: boolean) {
  if (!elem) return;
  for (const d of content.enemies.values()) (d as any).element = HE[d.id];
  for (const s of [...content.classKit.skills, ...content.classKit.weaponSkills] as any[]) s.element ??= s.line === 'yduoc' ? undefined : s.line;
}

function one(arm: string, cls: ClassId, region: string, level: number, n: number, seed: string, kind: string) {
  const [mode, a, t] = arm.split(':');
  (content.talents as any).t4Live = mode === 'lane';
  if (mode === 'lane' && env.K_CAP) (content.combat.engineArmor as any).capPctBoss = Number(env.K_CAP);
  elemOn = mode === 'elem' || mode === 'react';
  reactOn = mode === 'react';
  tally.strong = tally.weak = tally.react = 0;
  const order: ClassId[] = [cls, ...(['guardian', 'ranger', 'mage'] as ClassId[]).filter((c) => c !== cls), 'assassin', 'alchemist', 'beastmaster'].slice(0, n) as ClassId[];
  const seats = order.map((c) => ({ stats: referenceHeroStats(content, c, level, undefined, undefined, true), petId: null, kit: kitCombat(content, c, level) }));
  const lv = resolveLevel(content, kind === 'boss' ? `boss:${region}` : `gen:${region}:${seed}`, level, undefined, n).level;
  const engines = mode === 'lane' ? { lanes: order.map((_, i) => (i === 0 ? laneOfLoadout(content, { id: a!, t: Number(t), s: 0 }) : null)), armor: content.combat.engineArmor } : undefined;
  const w = new World(lv, content, { seed, classKit: true, creepLive: true, elements: elemOn, ...(engines ? { engines } : {}), ...(n === 1 ? { heroStats: seats[0]!.stats, heroKit: seats[0]!.kit } : { party: seats }) } as any);
  w.heroes.forEach((h, i) => {
    const c = order[i]!;
    h.weapon = content.classes.get(c)!.starterWeapon as typeof h.weapon;
    if (c === 'guardian') h.hasShield = true;
    h.skills = kitSkillsFor(content, c, level, {}, h.weapon);
  });
  if (mode === 'cross') {
    const [behavior, manaCost, cooldownMs, params] = CROSS[a!]!;
    w.hero.skills.K = { id: a!, classId: cls, name: a!, key: 'K', unlock: '', manaCost, cooldownMs, castMs: 250, behavior, params, desc: '', element: EL_OF[a!] } as any;
  }
  const t4skill = mode === 'lane' && Number(t) === 4 ? content.engines.lanes.find((l) => l.id === a)!.tiers[4]!.skill : null;
  if (t4skill) w.hero.skills.K = t4skill as any;
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  let won = false;
  let downs = 0;
  let lost = 0;
  let casts = 0;
  let turn = 0;
  let engaged = -1;
  const max = 60 * 60 * Number(env.K_MIN ?? (kind === 'boss' ? 8 : 10));
  for (let i = 0; i < max && !won; i++) {
    const ins = bots.map((b) => b.input());
    // MỌI nhánh (kể cả base) ép bấm ô K khi đã hồi: so cùng cách dùng, không phụ thuộc bot biết dùng.
    const h = w.hero;
    const sk = h.skills.K;
    // K_FORCE=all: xoay K → L → SPACE (bé đổi dòng), cần cho Phản Ứng Hệ một bé; K_FORCE=0: để bot tự bấm.
    const keys = env.K_FORCE === '0' ? [] : env.K_FORCE === 'all' ? (['K', 'L', 'SPACE'] as const) : (['K'] as const);
    for (let j = 0; j < keys.length; j++) {
      const key = keys[(turn + j) % keys.length]!;
      const s = h.skills[key];
      if (s && h.mana >= h.skillCost(s) && w.time >= (h.cooldownUntil[key] ?? 0)) {
        ins[0] = { ...ins[0]!, skill: key };
        turn++;
        break;
      }
    }
    if (ins[0]!.skill === 'K' && sk && w.time >= (h.cooldownUntil.K ?? 0) && h.mana >= h.skillCost(sk)) casts++;
    w.step(n === 1 ? ins[0]! : ins);
    if (engaged < 0 && w.boss && w.boss.state !== 'dormant') engaged = w.time;
    for (const e of w.drainEvents() as any[]) {
      if (e.type === 'heroDown') downs++;
      if (e.type === 'heroHurt' && (e.seat ?? 0) === 0) lost += e.damage;
      if (kind === 'boss' ? e.type === 'bossDefeated' : e.type === 'exitReached' && w.allAtExit()) won = true;
    }
  }
  const secs = +((w.time - (kind === 'boss' ? Math.max(0, engaged) : 0)) / 1000).toFixed(1);
  return { arm, kind, cls, region, level, n, seed, won, secs, downs, hpLostPerMin: +((lost / w.hero.maxHp) * 100 * (60 / Math.max(1, secs))).toFixed(1), casts, ...tally };
}

describe.runIf(env.K260 === '1')('K-260 bốn mục', () => {
  it('đo cặp cùng hạt giống', () => {
    const arms = (env.K_ARMS ?? 'base,elem').split(',');
    // Nhánh `base` luôn chạy TRƯỚC khi vá hệ vào dữ liệu (đối chứng số cũ).
    arms.sort((x) => (x === 'elem' || x === 'react' ? 1 : -1));
    const seed0 = Number(env.K_SEED0 ?? 0);
    let patched = false;
    for (const arm of arms) {
      if (!patched && (arm === 'elem' || arm === 'react')) (patched = true), patch(true);
      for (const cell of (env.K_CELLS ?? 'forest:10:1').split(','))
        for (const cls of (env.K_CLS ?? 'guardian,mage,ranger').split(',') as ClassId[])
          for (let k = seed0; k < seed0 + Number(env.K_SEEDS ?? 3); k++) {
            const [r, l, n] = cell.split(':') as [string, string, string];
            const row = one(arm, cls, r, Number(l), Number(n), `k${k}`, env.K_KIND ?? 'maze');
            appendFileSync(env.K_OUT ?? '/dev/null', JSON.stringify(row) + '\n');
            console.log(JSON.stringify(row));
          }
    }
  }, 3_600_000);
});
