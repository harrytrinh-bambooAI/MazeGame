// GT-3 (TECH-099 §5.2, US-099 mục 4): đòn thường của Còi Thú, Trượng Bạn Thú, Roi Dây Leo. Số đọc từ content.
import { describe, expect, it } from "vitest";
import { kitCombat, kitSkillsFor, kitSlotFlag } from "@/domain/character/classKit";
import { talentEffectsOf, talentFlag } from "@/domain/character/talents";
import { getContent, WeaponType } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { BUFFS } from './buffs';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import { RANGED_WEAPONS, MELEE_WEAPONS, type HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const cfg = content.combat;
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 5);
const BIG = ['###################', '#.................#', '#.................#', '#.................#', '#...P.............#', '#.................#', '#.................#', '#.................#', '###################'];
const ms = (t: number) => Math.ceil(t / STEP_MS);

const mk = (weapon: HeroWeapon) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats });
  w.enemies.length = 0;
  w.hero.weapon = weapon;
  w.hero.setFacing(1, 0);
  return w;
};
const step = (w: World, n = 1, attack = false) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(attack ? { ...NO_INPUT, attack: true } : NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
};
/** Bấm một lần rồi chờ đòn bay tới. */
const attackOnce = (w: World) => [...step(w, 1, true), ...step(w, ms(1100))];
/** Quái đứng yên tại (dx, dy) px so với bé, máu rất lớn, giáp 0. */
function foe(w: World, dx: number, dy: number, still = true): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  if (still) Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y + dy;
  e.prev.x = e.pos.x;
  e.prev.y = e.pos.y;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
/** Đặt lại chỗ đứng (đòn đẩy lùi làm quái xa dần qua nhiều đòn). */
const put = (w: World, e: Enemy, dx: number, dy = 0) => {
  e.pos.x = e.prev.x = w.hero.pos.x + dx;
  e.pos.y = e.prev.y = w.hero.pos.y + dy;
};
const lost = (e: Enemy) => e.maxHp - e.hp;
const pups = (ev: SimEvent[]) => ev.filter((e) => e.type === 'heroShot' && e.fx === 'beast_pup').length;
const enemyHits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'enemyHit') as Extract<SimEvent, { type: 'enemyHit' }>[];

const out = (id: string, v: unknown) => process.stdout.write(`@@ ${id} ${JSON.stringify(v)}\n`);
describe('hl20', () => {
  it('4-3 Còi 320/364/366', () => {
    out('4-3', [320, 364, 365, 366].map((d) => { const w = mk('whistle'); const e = foe(w, d, 0); const ev = attackOnce(w); return { d, thanQuai: e.radius ?? (e.def as any).radius, trung: lost(e) > 0, dmg: lost(e), atk: w.hero.atk }; }));
  });
  it('4-7 Roi 208/209 + góc + sau lưng', () => {
    const one = (dx: number, dy = 0, near = false) => { const w = mk('vinewhip'); const e = foe(w, dx, dy); if (near) foe(w, 80, 0); const ev = step(w, 1, true); ev.push(...step(w, ms(700))); return { dx: Math.round(dx), dy: Math.round(dy), near, trung: lost(e) > 0, troiMs: ev.filter((x: any) => x.type === 'enemyStunned' && x.uid === (e as any).uid).map((x: any) => x.ms) }; };
    const a = (deg: number) => [150 * Math.cos((deg * Math.PI) / 180), 150 * Math.sin((deg * Math.PI) / 180)] as const;
    out('4-7', [one(208), one(209), one(-100), one(...a(45), true), one(...a(55), true)]);
  });
  it('8-6 đòn thú lên quái mang dấu', () => {
    const run = (nodes: string[]) => {
      const st40 = baseStats(content.classes.get('beastmaster')!, content.progression, 40);
      const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: st40, classKit: true });
      w.enemies.length = 0; w.rng.next = () => 0.5;
      const h = w.hero; h.weapon = 'whistle'; h.setFacing(1, 0); h.manaRegen = 0; h.hpRegenPct = 0;
      const flags = (s: string) => ({ ...Object.fromEntries(nodes.map((n) => [talentFlag('beastmaster', n), true as const])), [kitSlotFlag(1, s)]: true as const });
      const use = (s: string) => { h.applyKit(kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', flags(s), 'whistle'))!); h.skills = { K: kitSkillsFor(content, 'beastmaster', 40, flags(s), 'whistle').K! }; h.cooldownUntil = {}; h.mana = h.maxMana; };
      const e = foe(w, 150, 0);
      use('kit_beastmaster_sinhvat_20'); w.step({ ...NO_INPUT, skill: 'K' }); w.drainEvents(); step(w, ms(800));
      use('kit_beastmaster_sinhvat_10'); const before = lost(e); w.step({ ...NO_INPUT, skill: 'K' }); const ev: any[] = [...w.drainEvents(), ...step(w, ms(2500))];
      return { nodes, chim: w.beasts.filter((b: any) => b.kind === 'bird').length, donThu: ev.filter((x) => x.type === 'enemyHit').map((x) => x.damage), mat: lost(e) - before };
    };
    const off = run([]), on = run(['loi2.1']);
    out('8-6', { off, on, tiLe: +(on.mat / off.mat).toFixed(4) });
  });
});
