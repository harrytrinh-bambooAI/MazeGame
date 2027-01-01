import { STEP_MS, World } from './world';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId, type SkillDef } from '@/content';
import { kitPool, kitSkillsFor, kitSlotFlag, kitVault } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { baseStats } from '@/domain/character/stats';
import { BOSS_ARENAS, bossArena } from './bossArenas';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import type { HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { beastMarkAt } from './beasts';
import { Bot } from './bot';
import { resolveLevel } from './resolveLevel';
import { getSkill } from './skills';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { talentEffectsOf, talentFlag } from '@/domain/character/talents';
import { kitCombat } from '@/domain/character/classKit';
import { characterGear } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';

const content = getContent();
const WS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const st50 = baseStats(content.classes.get('beastmaster')!, content.progression, 50);
const ms = (t: number) => Math.ceil(t / STEP_MS);
const R = 31;
const HUGE = Array.from({ length: R }, (_, y) => (y === 0 || y === R - 1 ? '#'.repeat(R) : '#' + Array.from({ length: R - 2 }, (_, x) => (y === 15 && x === 14 ? 'P' : '.')).join('') + '#'));
const out = (id: string, v: unknown) => process.stdout.write(`@@ ${id} ${JSON.stringify(v)}\n`);
const mk = (weapon: any, o: { atk?: number; elements?: boolean; lv?: number; n?: number } = {}) => {
  const stats = { ...st50, ...(o.atk ? { atk: o.atk } : {}) };
  const w = new World(parseAsciiLevel('t', 'forest', 1, HUGE), content, { seed: 's', classKit: true, ...(o.elements ? { elements: true } : {}), ...(o.n ? { party: Array.from({ length: o.n }, () => ({ stats })) } : { heroStats: stats }) });
  w.enemies.length = 0;
  w.rng.next = () => 0.5;
  for (const h of w.heroes) { h.weapon = weapon; h.pos = { x: h.pos.x + 2 * TILE, y: h.pos.y }; h.setFacing(1, 0); h.manaRegen = 0; h.hpRegenPct = 0; }
  return w;
};
const kit = (id: string, weapon: string, lv = 50) => {
  const s = kitPool(content, 'beastmaster', lv, weapon).find((x) => x.id === id)!;
  return { ...s, key: 'K' } as SkillDef;
};
const sid = (base: string, i: number) => `kit_beastmaster_${base}${i ? `_${WS[i]}` : ''}`;
const step = (w: World, n = 1, input: any = NO_INPUT) => {
  const ev: any[] = [];
  for (let i = 0; i < n; i++) { w.step(w.heroes.length > 1 ? w.heroes.map(() => input) : input); ev.push(...w.drainEvents()); }
  return ev;
};
function foe(w: World, dx: number, dy = 0, still = true): any {
  const h = w.heroes[0]!;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  if (still) Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = e.prev.x = h.pos.x + dx;
  e.pos.y = e.prev.y = h.pos.y + dy;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
const lost = (e: any) => e.maxHp - e.hp;

it('P-2-1/2-2 thú chớp: tick nhả, chỗ xuất phát, đích, tan sau chạm', () => {
  for (const [i, id, lv] of [[0, 'wolf_call_intro', 5], [1, 'wolf_call_intro', 5], [2, 'wolf_call_intro', 5], [0, sid('sinhvat_10', 0), 50], [1, sid('sinhvat_10', 1), 50], [2, sid('sinhvat_10', 2), 50]] as const) {
    const w = mk(WS[i]);
    w.hero.skills = { K: kit(id, WS[i]!, lv) };
    const near = foe(w, -150, 60); foe(w, 250, 0);
    const t0 = w.time; const h0 = { ...w.hero.pos };
    let shotAt = -1, castAt = -1, hitAt = -1, gone = -1, start: any = null; const hit: number[] = [];
    for (let k = 0; k < 150; k++) {
      const ev = step(w, 1, k === 0 ? { ...NO_INPUT, skill: 'K' } : NO_INPUT);
      if (castAt < 0 && ev.some((e) => e.type === 'skillCast')) castAt = w.time;
      if (shotAt < 0 && w.heroShots.length) { shotAt = w.time; start = { ...w.heroShots[0]!.prev }; }
      for (const e of ev) if (e.type === 'enemyHit') { hit.push(e.uid); if (hitAt < 0) hitAt = w.time; }
      if (hitAt >= 0 && gone < 0 && !w.heroShots.length) gone = w.time;
    }
    out('2-1', { w: WS[i], id, castMs: kit(id, WS[i]!, lv).castMs, releaseAfterCastMs: Math.round(shotAt - castAt), startOffPx: start && Math.round(Math.hypot(start.x - h0.x, start.y - h0.y)), hitNearest: hit[0] === near.uid, hits: hit.length, goneAfterHitMs: Math.round(gone - hitAt) });
    void t0;
  }
});
it('P-2-4/5-1 không quái: 4 hướng, tầm, mana, hồi', () => {
  for (const [id, lv] of [[sid('sinhvat_10', 0), 50], [sid('sinhvat_10', 1), 50], [sid('sinhvat_10', 2), 50], ['wolf_call_intro', 5]] as const) {
    const rows = [];
    for (const [fx, fy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const weapon = WS[id.endsWith('beaststaff') ? 1 : id.endsWith('vinewhip') ? 2 : 0]!;
      const w = mk(weapon); w.hero.skills = { K: kit(id, weapon, lv) }; w.hero.setFacing(fx!, fy!);
      const s = w.hero.skills.K!; const m0 = w.hero.mana; let cd = 0, start: any = null, last: any = null, vel: any = null, rng0 = 0;
      for (let k = 0; k < 150; k++) {
        step(w, 1, k === 0 ? { ...NO_INPUT, skill: 'K' } : NO_INPUT);
        if (k === 0) cd = w.hero.cooldownUntil.K! - w.time;
        const p = w.heroShots[0];
        if (p) { if (!start) { start = { ...p.prev }; vel = { ...p.vel }; rng0 = p.rangeLeft + Math.hypot(p.pos.x - p.prev.x, p.pos.y - p.prev.y); } last = { ...p.pos }; }
      }
      rows.push({ dir: [fx, fy], vel: [Math.round(vel.x), Math.round(vel.y)], rangeTiles: +(rng0 / TILE).toFixed(2), flownTiles: +(Math.hypot(last.x - start.x, last.y - start.y) / TILE).toFixed(2), mana: m0 - w.hero.mana, cd: Math.round(cd), left: w.heroShots.length, cost: s.manaCost, base: s.cooldownMs });
    }
    out('2-4', { id, rows });
  }
});
it('P-2-5 hết hạn đúng tick: gấu, chim, hổ, cây × 3 vũ khí', () => {
  for (const base of ['sinhvat_20', 'sinhvat_30', 'sinhvat_50', 'thucvat_30', 'thucvat_50', 'thucvat_40'])
    for (let i = 0; i < 3; i++) {
      const w = mk(WS[i]); w.hero.skills = { K: kit(sid(base, i), WS[i]!) };
      step(w, 1, { ...NO_INPUT, skill: 'K' }); step(w, ms(400));
      const b = w.beasts[0]!; const dur = b.until - b.from; const until = b.until;
      let lastAlive = 0, n = 0;
      while (w.time < until) { step(w); if (w.beasts.length) lastAlive = w.time; if (++n > 2000) break; }
      const atTick = w.beasts.length;
      const e = foe(w, b.x - w.hero.pos.x, b.y - w.hero.pos.y);
      const strikesLeft = w.strikes.length; w.hero.hp = 10; const p0 = { ...e.pos };
      const ev = step(w, ms(2000));
      out('2-5', { kind: b.kind, w: WS[i], durMs: Math.round(dur), beastsAtUntil: atTick, strikesQueued: strikesLeft, after: { hits: ev.filter((x) => x.type === 'enemyHit').length, stun: ev.filter((x) => x.type === 'enemyStunned').length, moved: Math.round(Math.hypot(e.pos.x - p0.x, e.pos.y - p0.y)), heal: w.hero.hp - 10, mark: beastMarkAt(w, e.pos, e.radius) } });
    }
});
it('P-2-7 chủ ngã: hết kéo trong 1 tick; màn mới không mang thú', () => {
  const w = mk('whistle', { n: 2 }); step(w); for (const h of w.heroes) h.pos.x += 3 * TILE;
  w.heroes[0]!.skills = { K: kit(sid('sinhvat_30', 0), 'whistle') };
  getSkill('beast_call').release(w, w.heroes[0]!.skills.K!, w.heroes[0]!);
  const b = w.beasts[0]!; const e = foe(w, b.x - w.heroes[0]!.pos.x + 120, 0);
  step(w, ms(900)); const moved = Math.round(b.x + 120 - e.pos.x);
  const h = w.heroes[0]!; h.setState('down', w.time); h.hp = 0; h.downAt = w.time; h.downedUntil = w.time + 60_000;
  step(w); const n1 = w.beasts.length; step(w, ms(300)); const x1 = e.pos.x; step(w, ms(1500));
  const w2 = mk('whistle', { n: 2 });
  out('2-7', { pulledBeforeDownPx: moved, beastsAfter1Tick: n1, movedAfterDownPx: Math.round(Math.abs(e.pos.x - x1)), newWorldBeasts: w2.beasts.length });
});
it('P-3-1 chiêu theo hệ', () => {
  const all = [...content.classKit.skills, ...content.skills.values()].filter((s: any) => s.classId === 'beastmaster' && !s.id.startsWith('tal_')) as any[];
  out('3-1', all.map((s) => [s.id, s.name, s.line ?? '', s.element ?? '', s.unlock ?? s.level ?? '']));
});
it('P-3-2/3-3 ATK 100: Sói a trên Ám / Độc', () => {
  for (const el of [undefined, 'am', 'doc']) {
    const w = mk('whistle', { atk: 100, elements: true }); w.hero.skills = { K: kit(sid('sinhvat_10', 0), 'whistle') };
    const e = foe(w, 150); Object.assign(e, { def: { ...e.def, element: el } });
    step(w, 1, { ...NO_INPUT, skill: 'K' }); step(w, ms(1500));
    out('3-2', { el: el ?? 'none', atk: w.hero.atk, dmg: lost(e) });
  }
  out('3-5', { enemiesWithElement: [...content.enemies.values()].filter((x: any) => x.element).length });
});
it('P-4-3/4-6/4-7 đạn còi, nhịp, roi 192/193', () => {
  for (const weapon of WS) {
    const w = mk(weapon);
    const t: number[] = [];
    for (let k = 0; k < ms(6000); k++) if (step(w, 1, { ...NO_INPUT, attack: true }).some((e) => e.type === 'heroAttack')) t.push(w.time);
    const gaps = t.slice(1).map((x, i) => Math.round(x - t[i]!));
    const w2 = mk(weapon); let shot: any = null, travel = 0, start: any = null;
    for (let k = 0; k < 90; k++) { step(w2, 1, k === 0 ? { ...NO_INPUT, attack: true } : NO_INPUT); const p = w2.heroShots[0]; if (p) { if (!shot) { shot = { speed: Math.round(Math.hypot(p.vel.x, p.vel.y)), dmg: p.damage, atk: w2.hero.atk, radius: p.radius }; start = { ...p.prev }; } travel = Math.hypot(p.pos.x - start.x, p.pos.y - start.y); } }
    out('4-6', { weapon, attacks6s: t.length, gaps: [...new Set(gaps)], shot, travelPx: Math.round(travel), cfg: (content.combat as any).ranged[weapon] ?? (content.combat as any)[weapon] });
  }
  const hitAt = (weapon: any, d: number, deg = 0) => { const w = mk(weapon); const e = foe(w, d * Math.cos(deg * Math.PI / 180), d * Math.sin(deg * Math.PI / 180)); if (deg) foe(w, 60, 0); step(w, 1, { ...NO_INPUT, attack: true }); step(w, ms(1100)); return { d, deg, dmg: lost(e), r: e.radius }; };
  out('4-3e', [320, 321, 340, 345, 350, 360].map((d) => hitAt('whistle', d)));
  out('4-7e', [[192, 45], [193, 45], [192, 55], [192, 180], [214, 0], [220, 0], [240, 0]].map(([d, g]) => hitAt('vinewhip', d!, g!)));
});
it('P-4-5 Trượng: đích ±50°, sau lưng không chọn, không đích bay theo mặt', () => {
  const run = (deg: number, d: number, behind = true, face: [number, number] = [1, 0]) => {
    const w = mk('beaststaff'); w.hero.setFacing(...face);
    const back = behind ? foe(w, -90, 0) : null;
    const t = deg === 999 ? null : foe(w, d * Math.cos(deg * Math.PI / 180), d * Math.sin(deg * Math.PI / 180));
    step(w, 1, { ...NO_INPUT, attack: true }); let v: any = null;
    for (let k = 0; k < ms(1300); k++) { step(w); const p = w.heroShots[0]; if (p && !v) v = [Math.round(Math.atan2(p.vel.y, p.vel.x) * 180 / Math.PI)]; }
    return { deg, d, face, shotDeg: v?.[0], target: t ? lost(t) : null, back: back ? lost(back) : null };
  };
  out('4-5', [run(0, 250), run(40, 250), run(-40, 250), run(49, 250), run(70, 250), run(999, 0), run(999, 0, true, [0, 1])]);
  const w = mk('beaststaff'); const es = [foe(w, 200, 0), foe(w, 200, 50), foe(w, 230, -40)]; let hits: number[] = [];
  step(w, 1, { ...NO_INPUT, attack: true }); hits = step(w, ms(1300)).filter((e) => e.type === 'enemyHit').map((e) => e.uid);
  out('4-5c', es.map((e) => hits.filter((u) => u === e.uid).length));
});
it('P-5-3 Roi Dây: bán kính, tinh anh', () => {
  for (let i = 0; i < 3; i++) {
    const s = kit(sid('thucvat_10', i), WS[i]!); const w = mk(WS[i]); w.hero.skills = { K: s };
    const a = Number(s.params['aheadTiles'] ?? 0) * TILE || 150;
    const e = foe(w, a, 0); const el = foe(w, a, 40); el.elite = true;
    step(w, 1, { ...NO_INPUT, skill: 'K' }); const ev = step(w, ms(2000));
    out('5-3', { w: WS[i], mana: s.manaCost, cd: s.cooldownMs, params: s.params, stuns: ev.filter((x) => x.type === 'enemyStunned').map((x) => [x.uid === el.uid ? 'elite' : 'thuong', x.ms]) });
  }
});
it('P-5-6/8-6 hai chim: 100 sát thương', () => {
  const run = (birds: number, node: boolean) => {
    const w = mk('whistle', { n: 2 }); const e = foe(w, 100);
    for (let s = 0; s < birds; s++) { const sk = kit(sid('sinhvat_20', 0), 'whistle'); getSkill('beast_call').release(w, node ? ({ ...sk, params: { ...sk.params, markMul: 0.06 } } as SkillDef) : sk, w.heroes[s]!); }
    return [0, 1].map((seat) => { const b = e.hp; w.hitEnemy(e, 100, w.heroes[seat]!.pos, 0, 0, { seat }); return b - e.hp; });
  };
  out('5-6', { noBird: run(0, false), twoNoNode: run(2, false), oneNode: run(1, true), twoNode: run(2, true) });
});
it('P-5-7 Bầy Sói 3 quái', () => {
  for (let i = 0; i < 3; i++) {
    const w = mk(WS[i]); w.hero.skills = { K: kit(sid('sinhvat_40', i), WS[i]!) };
    const es = [foe(w, 150, 0), foe(w, 180, 100), foe(w, -220, 0)];
    step(w, 1, { ...NO_INPUT, skill: 'K' }); const h = step(w, ms(2500)).filter((e) => e.type === 'enemyHit');
    out('5-7', { w: WS[i], total: h.length, perFoe: es.map((e) => h.filter((x) => x.uid === e.uid).length), dmgMulAtk: +(es.reduce((a, e) => a + lost(e), 0) / w.hero.atk).toFixed(2), shotsLeft: w.heroShots.length });
  }
});
it('P-5-8 Dây lan: bán kính lan', () => {
  for (let i = 0; i < 3; i++) {
    const s = kit(sid('thucvat_20', i), WS[i]!);
    const probe = (gap: number) => { const w = mk(WS[i]); w.hero.skills = { K: s }; const a = foe(w, 150, 0); const b = foe(w, 150, gap); step(w, 1, { ...NO_INPUT, skill: 'K' }); step(w, ms(2500)); return lost(a) > 0 && lost(b) > 0; };
    let far = 0; for (let g = 40; g <= 300; g += 2) if (probe(g)) far = g;
    out('5-8', { w: WS[i], params: s.params, maxGapPx: far, maxGapTiles: +(far / TILE).toFixed(2) });
  }
});
it('P-5-11/5-14 hồi: 100 % máu, ngoài vùng', () => {
  for (const base of ['thucvat_30', 'thucvat_50'])
    for (let i = 0; i < 3; i++) {
      const run = (full: boolean, outside: boolean) => {
        const w = mk(WS[i]); w.hero.skills = { K: kit(sid(base, i), WS[i]!) };
        step(w, 1, { ...NO_INPUT, skill: 'K' }); step(w, ms(310));
        const b = w.beasts[0]!; w.hero.pos = { x: b.x + (outside ? b.r + 60 : 0), y: b.y }; w.hero.hp = full ? w.hero.maxHp : Math.round(w.hero.maxHp / 2);
        const h0 = w.hero.hp; let max = h0; for (let k = 0; k < ms(8000); k++) { step(w); max = Math.max(max, w.hero.hp); }
        return { gainPct: +(100 * (w.hero.hp - h0) / w.hero.maxHp).toFixed(2), overMax: max > w.hero.maxHp };
      };
      out('5-11', { base, w: WS[i], half: run(false, false), full: run(true, false), outside: run(false, true) });
    }
});
it('P-5-15 tối đa 3 ô', () => {
  for (const weapon of WS) {
    const pool = kitPool(content, 'beastmaster', 50, weapon);
    const flags: any = {}; [1, 2, 3].forEach((n, i) => (flags[kitSlotFlag(n as 1, pool[i]!.id.replace(/_(beaststaff|vinewhip)$/, ''))] = true));
    out('5-15', { weapon, pool: pool.length, keys: Object.keys(kitSkillsFor(content, 'beastmaster', 50, flags, weapon)) });
  }
});
it('P-5-16 boss không bị trói (5 vùng)', () => {
  const regions = Object.keys(BOSS_ARENAS);
  const res: any[] = [];
  for (const region of regions) {
    const a = bossArena(region as any, 10); if (!a) continue;
    for (const base of ['thucvat_10', 'sinhvat_30', 'thucvat_30', 'thucvat_40', 'thucvat_50'])
      for (let i = 0; i < 3; i++) {
        const w = new World(a.level, content, { seed: 's', heroStats: st50, classKit: true }); w.enemies.length = 0;
        const b: any = w.boss!; b.update = () => {}; b.shieldBlocks = () => false; Object.defineProperty(b, 'invulnerable', { get: () => false }); b.state = 'idle';
        const s = kit(sid(base, i), WS[i]!); w.hero.weapon = WS[i]!; w.hero.pos = { x: b.pos.x - (Number(s.params['aheadTiles'] ?? 0) * TILE || 150), y: b.pos.y }; w.hero.setFacing(1, 0); w.hero.skills = { K: s };
        const at = { ...b.pos }, hp0 = b.hp; let stunned = 0, states = new Set<string>();
        for (let k = 0; k < ms(Number(s.params['durationMs'] ?? 1500) + 900); k++) { const ev = step(w, 1, k === 0 ? { ...NO_INPUT, skill: 'K' } : NO_INPUT); stunned += ev.filter((e) => /stun/i.test(e.type)).length; states.add(b.state); if ((b.freezeUntil ?? 0) > w.time || (b.stunUntil ?? 0) > w.time) stunned++; }
        res.push({ region, base, i, moved: Math.hypot(b.pos.x - at.x, b.pos.y - at.y), dmg: hp0 - b.hp > 0, stunned, states: [...states].join() });
      }
  }
  out('5-16', { cases: res.length, regions: [...new Set(res.map((r) => r.region))], bad: res.filter((r) => r.moved > 0.001 || r.stunned > 0 || r.states !== 'idle' || (!r.dmg && !(r.base === 'sinhvat_30'))) });
});
it('P-5-20 bot MQ01-01..04 giờ sim', () => {
  for (const weapon of WS)
    for (const storyId of ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04']) {
      const q = content.storyById.get(storyId)!;
      const w = new World(resolveLevel(content, `gen:forest:a|s=${storyId}`, q.minLevel).level, content, { seed: 's', heroStats: referenceHeroStats(content, 'beastmaster', Math.max(q.minLevel, 5)), classKit: true });
      w.hero.weapon = weapon; w.hero.skills = kitSkillsFor(content, 'beastmaster', Math.max(q.minLevel, 3), {}, weapon);
      const bot = new Bot(w); let done = false, t = 0;
      for (; t < 60 * 1800 && !done; t++) { w.step(bot.input()); for (const e of w.drainEvents()) done ||= e.type === 'storyComplete'; }
      out('5-20', { weapon, storyId, done, simSec: Math.round((t * STEP_MS) / 1000) });
    }
}, 400_000);
it('P-6-3 đòn cuối ghế 0, nhiệm vụ đếm quái', () => {
  for (const seat of [0, 1]) for (const base of ['sinhvat_10', 'sinhvat_50']) {
    const w = mk('whistle', { n: 2 }); const e = foe(w, 150); e.hp = 1;
    w.heroes[seat]!.pos = { ...w.heroes[0]!.pos }; const s = kit(sid(base, 0), 'whistle');
    getSkill(s.behavior).release(w, s, w.heroes[seat]!);
    const ko = step(w, ms(1500)).find((x) => x.type === 'enemyDefeated');
    out('6-3', { seat, base, by: ko?.seat, killed: !!ko, exp: ko?.exp });
  }
});
it('P-7-3 đòn thật 6 món: 200 → 216', () => {
  const slots = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'];
  for (const n of [5, 6]) {
    const list = slots.slice(0, n).map((s) => makeItemRecord(craftItemSpec(content, { template: getTemplate(content, `set_beast_friend_${s}`), level: 10, rarity: 'rare', forClass: 'beastmaster', variant: 'energy' }), { id: s, charId: 'c', source: 'DROP', now: 1 }));
    const gear = characterGear(content, { equipment: Object.fromEntries(list.map((i) => [i.id, i.id])) } as any, new Map(list.map((i) => [i.id, i])), true);
    for (const elements of [true, false]) {
      const w = mk('whistle', { atk: 100, elements }); w.hero.applyGear({ ...gear, rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }); w.hero.atk = 100;
      const dmg = (f: () => void) => { const e = foe(w, 150); f(); step(w, ms(1500)); const d = lost(e); w.enemies.length = 0; return d; };
      const s = kit(sid('sinhvat_10', 0), 'whistle');
      const skill = dmg(() => getSkill('beast_rush').release(w, s, w.hero));
      const basic = dmg(() => step(w, 1, { ...NO_INPUT, attack: true }));
      w.hero.whistleHits = 2; const withPup = dmg(() => step(w, 1, { ...NO_INPUT, attack: true }));
      out('7-3', { n, elements, atk: w.hero.atk, skill, basic, basicPlusPup: withPup });
    }
  }
});
it('P-8-8/8-9/8-10 số thật', () => {
  const nk = (weapon: any, nodes: string[]) => { const w = mk(weapon, { atk: 100 }); const flags = Object.fromEntries(nodes.map((n) => [talentFlag('beastmaster', n), true as const])); w.hero.applyKit(kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', flags, weapon))!); w.hero.atk = 100; return w; };
  for (const nodes of [[], ['vk1.1', 'vk1.2']]) { const w = nk('whistle', nodes); let v = 0, far = 0, st: any; for (let k = 0; k < 90; k++) { step(w, 1, k === 0 ? { ...NO_INPUT, attack: true } : NO_INPUT); const p = w.heroShots[0]; if (p) { v = Math.hypot(p.vel.x, p.vel.y); st ??= { ...p.prev }; far = Math.hypot(p.pos.x - st.x, p.pos.y - st.y); } } out('8-8', { nodes, speed: Math.round(v), travelTiles: +(far / TILE).toFixed(2), shotRange: w.hero.shotRange }); }
  for (const nodes of [[], ['vk2.1']]) { const w = nk('beaststaff', nodes); const s = kit(sid('sinhvat_10', 1), 'beaststaff'); const e = foe(w, 150); w.hero.applyGear({ rangedDamage: nodes.length ? 0.08 : 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] } as any); w.hero.atk = 100; getSkill('beast_rush').release(w, s, w.hero); step(w, ms(1500)); out('8-9', { nodes, rushDmg: lost(e) }); }
  for (const d of [159, 160, 161]) {
    const w = mk('vinewhip', { n: 2 }); const [h, a] = [w.heroes[0]!, w.heroes[1]!];
    h.applyKit({ ...kitCombat(content, 'beastmaster', 40)!, bloomPct: 0.01, hpRegenPct: 0 }); step(w); h.pos.x += 3 * TILE; a.pos = { x: h.pos.x, y: h.pos.y + d }; foe(w, 100);
    h.hp = Math.round(h.maxHp / 2); a.hp = Math.round(a.maxHp / 2); const a0 = a.hp, h0 = h.hp;
    w.step([{ ...NO_INPUT, attack: true }, NO_INPUT]); step(w, ms(900));
    out('8-10', { d, self: h.hp - h0, ally: a.hp - a0, one: Math.round(a.maxHp * 0.01) });
  }
});
it('P-10-10 co-op 3 bé, 6 loại thú: bé khác không đổi', () => {
  const w = mk('whistle', { n: 3 }); step(w); w.heroes.forEach((h, i) => { h.pos.x += 3 * TILE; h.pos.y += (i - 1) * 50; h.setFacing(1, 0); h.hp = h.maxHp; });
  foe(w, 150, 0);
  const others = () => w.heroes.slice(1).map((h) => [h.pos.x, h.pos.y, h.hp, h.state, h.knock.until]);
  const before = JSON.stringify(others()); const kinds: string[] = []; let changed = 0, maxBeasts = 0;
  for (const base of ['sinhvat_20', 'sinhvat_30', 'sinhvat_50', 'thucvat_30', 'thucvat_50', 'thucvat_40', 'sinhvat_40', 'thucvat_10', 'thucvat_20', 'sinhvat_10']) {
    const s = kit(sid(base, 0), 'whistle'); getSkill(s.behavior).release(w, s, w.heroes[0]!);
    for (const b of w.beasts) if (!kinds.includes(b.kind)) kinds.push(b.kind);
    maxBeasts = Math.max(maxBeasts, w.beasts.length);
    for (let k = 0; k < ms(900); k++) { step(w); if (JSON.stringify(others()) !== before) changed++; }
  }
  out('10-10', { kinds, ticksOtherHeroesChanged: changed, maxBeasts });
});

it('P-4-6b số đạn / đòn nhả trong 6,000 s', () => {
  for (const weapon of WS) {
    const w = mk(weapon); let shots = 0;
    for (let k = 0; k < Math.floor(6000 / STEP_MS); k++) { const ev = step(w, 1, { ...NO_INPUT, attack: true }); shots += ev.filter((e) => e.type === 'heroShot').length; }
    out('4-6b', { weapon, released: shots });
  }
});
it('P-4-3b tầm tính từ tâm bé: xa nhất còn trúng', () => {
  for (const [weapon, cls] of [['whistle', 'beastmaster'], ['bow', 'ranger'], ['wand', 'mage']] as const) {
    let best = 0;
    for (let d = 200; d <= 520; d += 1) { const w = mk(weapon); const e = foe(w, d); step(w, 1, { ...NO_INPUT, attack: true }); step(w, ms(1300)); if (lost(e) > 0) best = d; }
    out('4-3b', { weapon, cls, farthestHitPx: best, rangeTiles: (content.combat as any).ranged[weapon].rangeTiles });
  }
});
