// Bài đo tạm TC-099 lô L3 (Helen K-260101-18). Không đẩy.
import { describe, expect, it, vi } from 'vitest';
vi.mock('@/game/assets/AssetLoader', () => ({ frameSource: (_s: unknown, _a: string, f: string) => ({ key: 'icons', frame: f }) }));
vi.mock('@/game/config', () => ({ RES: 2, DEPTH: { actors: 1000, floorObjects: 10, fx: 9000 } }));
import { getContent, buildContent, RAW_CONTENT, type SkillDef } from '@/content';
import { kitCombat, kitPool, kitSkillsFor } from '@/domain/character/classKit';
import { talentEffectsOf } from '@/domain/character/talents';
import { baseStats } from '@/domain/character/stats';
import { NO_GEAR, characterGear } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { BeastView } from '@/game/view/beastView';
import { resolveLevel } from './resolveLevel';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';
import talentsJson from '@/content/data/talents.json';

const content = getContent();
const WS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const out = (id: string, v: unknown) => process.stdout.write(`@@ ${id} ${JSON.stringify(v)}\n`);
const st = (lv: number) => baseStats(content.classes.get('beastmaster')!, content.progression, lv);
const R = 31;
const HUGE = Array.from({ length: R }, (_, y) => (y === 0 || y === R - 1 ? '#'.repeat(R) : '#' + Array.from({ length: R - 2 }, (_, x) => (y === 15 && x === 14 ? 'P' : '.')).join('') + '#'));
const ms = (t: number) => Math.ceil(t / STEP_MS);
function mk(weapon: string, o: { atk?: number; elements?: boolean; lv?: number; c?: any; opts?: any } = {}) {
  const s = { ...st(o.lv ?? 50), ...(o.atk ? { atk: o.atk } : {}) };
  const w = new World(parseAsciiLevel('t', 'forest', 1, HUGE), o.c ?? content, { seed: 's', classKit: true, heroStats: s, ...(o.elements ? { elements: true } : {}), ...(o.opts ?? {}) });
  w.enemies.length = 0;
  w.rng.next = () => 0.5;
  const h = w.hero;
  h.weapon = weapon as any; h.pos = { x: h.pos.x + 2 * TILE, y: h.pos.y }; h.setFacing(1, 0); h.manaRegen = 0; h.hpRegenPct = 0;
  return w;
}
function foe(w: World, dx: number, dy = 0, id = 'moss_wolf'): any {
  const h = w.heroes[0]!;
  const e: any = w.spawnEnemy(id, Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = e.prev.x = h.pos.x + dx; e.pos.y = e.prev.y = h.pos.y + dy; e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7; e.defense = 0;
  return e;
}
const lost = (e: any) => e.maxHp - e.hp;
const step = (w: World, n = 1, input: any = NO_INPUT) => { const ev: any[] = []; for (let i = 0; i < n; i++) { w.step(input); ev.push(...w.drainEvents()); } return ev; };
const pool = (w: string, lv = 50) => kitPool(content, 'beastmaster', lv, w);
const skill = (base: string, weapon: string): SkillDef => {
  if (base === 'intro') return { ...content.skills.get('wolf_call_intro')!, key: 'K' } as SkillDef;
  const id = `kit_beastmaster_${base}${weapon === 'whistle' ? '' : `_${weapon}`}`;
  return { ...pool(weapon).find((x) => x.id === id)!, key: 'K' } as SkillDef;
};

describe('L3', () => {
  it('3-5 hệ quái', () => {
    const raw: any = RAW_CONTENT.enemies;
    const list: any[] = Array.isArray(raw) ? raw : raw.enemies;
    const withEl = list.filter((e) => Object.keys(e).some((k) => /element/i.test(k))).map((e) => [e.id, Object.keys(e).filter((k) => /element/i.test(k)).map((k) => [k, e[k]])]);
    const ratios: Record<string, number> = {};
    for (const e of list) {
      const dmg = (elements: boolean) => {
        const w = mk('whistle', { atk: 100, elements });
        const f = foe(w, 100, 0, e.id);
        getSkill('beast_rush').release(w, skill('sinhvat_10', 'whistle'), w.hero);
        const ev = step(w, 60);
        return ev.filter((x) => x.type === 'enemyHit' && x.uid === f.uid).map((x) => x.damage)[0] ?? 0;
      };
      const a = dmg(true), b = dmg(false);
      ratios[e.id] = b ? +(a / b).toFixed(3) : -1;
    }
    const els: Record<string, number[]> = {};
    for (const e of list) { const w = mk('whistle', { elements: true }); const f = foe(w, 100, 0, e.id); els[e.id] = [w.elementMul('sinhvat', f)]; }
    out('3-5', { heSoElementMulKhac1: Object.entries(els).filter(([, v]) => v[0] !== 1), quai: list.length, coTruongHe: withEl, khac1: Object.entries(ratios).filter(([, v]) => v !== 1), n: Object.keys(ratios).length });
  });

  it('4-5 Trượng', () => {
    const run = (setup: (w: World) => any[]) => {
      const w = mk('beaststaff', { atk: 100 });
      const es = setup(w);
      const ev: any[] = step(w, 1, { ...NO_INPUT, attack: true });
      let dir: number | undefined;
      for (let i = 0; i < ms(1500); i++) { ev.push(...step(w)); const p = w.heroShots[0]; if (p && dir === undefined) dir = Math.round((Math.atan2(p.vel.y, p.vel.x) * 180) / Math.PI); }
      return { dir, hits: es.map((e) => ev.filter((x) => x.type === 'enemyHit' && x.uid === e.uid).length) };
    };
    const at = (d: number, deg: number) => [d * Math.cos((deg * Math.PI) / 180), d * Math.sin((deg * Math.PI) / 180)] as const;
    out('4-5', {
      sauLung_vaXa45: run((w) => [foe(w, -70, 0), foe(w, ...at(4.5 * TILE, 45))]),
      cum3_64px: run((w) => [foe(w, 4 * TILE, 0), foe(w, 4 * TILE + 30, 30), foe(w, 4 * TILE + 30, -30), foe(w, 4 * TILE + 90, 0)]),
      khongDich_matXuong: run(() => []),
    });
  });

  it('5-18 nhập môn', () => {
    const rows: any[] = [];
    for (const lv of [3, 9]) for (const weapon of WS) {
      const cast = (second: number) => {
        const w = mk(weapon, { lv });
        const h = w.hero;
        h.applyKit(kitCombat(content, 'beastmaster', lv, talentEffectsOf(content, 'beastmaster', {}, weapon))!);
        h.applyGear(NO_GEAR); h.manaRegen = 0; h.hpRegenPct = 0;
        h.skills = kitSkillsFor(content, 'beastmaster', lv, {}, weapon);
        const f = foe(w, 150);
        h.mana = 100;
        const ev = step(w, 1, { ...NO_INPUT, skill: 'K' });
        const t0 = w.time;
        while (w.time < t0 + second - STEP_MS / 2) ev.push(...step(w));
        const m0 = h.mana, cd = (h.cooldownUntil.K ?? 0) - t0;
        const ev2 = step(w, 1, { ...NO_INPUT, skill: 'K' });
        ev2.push(...step(w, 2));
        return { mana1: 100 - m0, hits: ev.filter((x) => x.type === 'enemyHit').length, shots: ev.filter((x) => x.type === 'heroShot').length, stun: ev.filter((x) => x.type === 'enemyStunned').length, freeze: f.freezeUntil, casts2: ev2.filter((x) => x.type === 'skillCast').length, cd: Math.round(cd), keys: Object.keys(h.skills), left: w.heroShots.length };
      };
      rows.push({ lv, weapon, at40: cast(4000), at41: cast(4100) });
    }
    out('5-18', rows);
  });

  it('5-19 nhập môn = 0,85 × mốc 10', () => {
    const d = (base: string) => { const w = mk('whistle', { atk: 100 }); const f = foe(w, 150); w.hero.critRate = 0; getSkill('beast_rush').release(w, skill(base, 'whistle'), w.hero); step(w, 90); return lost(f); };
    const a = d('intro'), b = d('sinhvat_10');
    out('5-19', { intro: a, moc10: b, ratio: a / b });
    expect(Math.abs(a - 0.85 * b)).toBeLessThanOrEqual(1);
  });

  it('6-2b dò boss 0 sát thương', () => {
    for (const [region, lv] of [['crystal_mine', 20], ['gear_citadel', 40]] as const) {
      const level = resolveLevel(content, `boss:${region}`, lv).level;
      const w = new World(level, content, { seed: 'c4', classKit: true, heroStats: referenceHeroStats(content, 'beastmaster', lv, undefined, undefined, true) });
      const b: any = w.boss!; b.set('idle', 0, 1e9); b.hp = b.maxHp = 1e6; w.tick = 600;
      const r: any[] = [];
      for (const [dx, dy] of [[0, 100], [0, -100], [100, 0], [-100, 0]]) {
        w.hero.pos = { x: b.pos.x + dx!, y: b.pos.y + dy! };
        r.push({ dx, dy, take: b.takeHit(w, 1000, 0), inv: b.invulnerable, blocks: b.shieldBlocks(w, w.hero) });
      }
      out('6-2b', { region, r, state: b.state, shield: b.shield, keys: Object.keys(b).filter((k) => /shield|invul|armor|phase|crystal/i.test(k)) });
    }
  });

  it('6-2 thú lên boss, Giáp bật', () => {
    const c = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
    const rows: any[] = [];
    for (const [region, lv] of [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30], ['gear_citadel', 40], ['sun_moon_castle', 50]] as const)
      for (const [kind, base] of [['beast_rush', 'sinhvat_10'], ['beast_call', 'sinhvat_50']] as const) {
        const run = (armed: boolean) => {
          const level = resolveLevel(c, `boss:${region}`, lv).level;
          const w = new World(level, c, { seed: 'c4', classKit: true, heroStats: { ...referenceHeroStats(c, 'beastmaster', lv, undefined, undefined, true), atk: 100000 }, ...(armed ? { engines: { lanes: [], armor: (c as any).combat.engineArmor } } : {}) });
          const b: any = w.boss!;
          b.set('idle', 0, 1e9); b.hp = b.maxHp = 1e6;
          b.guarded = () => false; b.shieldBlocks = () => false; // cơ chế riêng của boss (trụ che, khiên mặt trước), không phải Giáp Cỗ Máy
          w.enemies.length = 0; w.tick = 600; w.rng.next = () => 0.5;
          const h = w.hero; h.weapon = 'whistle' as any;
          let spot: readonly [number, number] = [0, 100];
          for (const [dx, dy] of [[0, 100], [100, 0], [-100, 0], [0, -100]] as const) {
            if (!w.grid.clearPath({ x: b.pos.x + dx, y: b.pos.y + dy }, b.pos, 9)) continue;
            h.pos = { x: b.pos.x + dx, y: b.pos.y + dy };
            if (!b.shieldBlocks(w, h)) { spot = [dx, dy]; break; }
          }
          h.pos = { x: b.pos.x + spot[0], y: b.pos.y + spot[1] };
          h.setFacing(-spot[0] / 100, -spot[1] / 100);
          const s = skill(base, 'whistle');
          b.armorOn = false; b.nextArmorAt = 1e12; b.armorUntil = 0;
          if (armed && (region === 'crystal_mine' || region === 'gear_citadel')) { const o = b.takeHit.bind(b); let k = 0; b.takeHit = (...a: any[]) => { const pre = { blocks: b.shieldBlocks(w, w.hero), inv: b.invulnerable, trial: b.trial?.constructor?.name, trialMul: b.trial?.damageMul(w, b) }; const r = o(...a); if (k++ < 1) out('hit', { region, atk: a[1], r, ...pre }); return r; }; }
          getSkill(s.behavior).release(w, s, h);
          const types: Record<string, number> = {}; const pos0 = { ...b.pos };
          let bar = 0, brk = 0, eng = 0; const fc = { ...b.facing };
          for (let i = 0; i < ms(6000); i++) { b.facing = { ...fc }; b.armorOn = false; b.nextArmorAt = 1e12; b.armorUntil = 0; w.step(NO_INPUT); b.set?.('idle', w.time, 1e9); for (const e of w.drainEvents()) { types[e.type] = (types[e.type] ?? 0) + 1; if (e.type === 'armorBreak') brk++; if (e.type === 'bossHit' && e.eng) eng++; } bar = Math.max(bar, w.engines?.armor?.barOf(-1) ?? 0); }
          if (region === 'crystal_mine' || region === 'gear_citadel') out('why', { region, kind, types, spot, moved: Math.round(Math.hypot(b.pos.x - pos0.x, b.pos.y - pos0.y)), heroD: Math.round(Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y)), blocks: b.shieldBlocks(w, h), inv: b.invulnerable, los: w.grid.lineOfSight(h.pos.x, h.pos.y, b.pos.x, b.pos.y), st: b.state, hhp: h.hp });
          return { dmg: 1e6 - b.hp, cl: b.constructor.name, inv: b.invulnerable, face: b.facing, bar, brk, eng, hasArmor: !!w.engines?.armor };
        };
        const on = run(true), off = run(false);
        rows.push({ region, chieu: base, kind, on, off: off.dmg, tranMoiGiay: Math.floor(1e6 * (c as any).combat.engineArmor.capPctBoss) });
      }
    out('6-2', rows);
  });

  const slots = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
  const setGear = (n: number) => {
    const list = slots.slice(0, n).map((s) => makeItemRecord(craftItemSpec(content, { template: getTemplate(content, `set_beast_friend_${s}`), level: 10, rarity: 'rare', forClass: 'beastmaster', variant: 'energy' }), { id: s, charId: 'c', source: 'DROP', now: 1 }));
    return characterGear(content, { equipment: Object.fromEntries(list.map((i) => [i.id, i.id])) }, new Map(list.map((i) => [i.id, i])), true);
  };

  it('6-5 ATK cộng đúng 1 lần; pet', () => {
    const lv = 50, weapon = 'whistle';
    const flags = { 'story:TL-beastmaster-10': true, 'story:TL-beastmaster-20': true, 'story:TL-beastmaster-30': true, 'story:TL-beastmaster-40': true } as any;
    for (const id of ['loi1.1', 'loi1.2', 'loi1.3', 'loi2.1', 'he1.f0']) flags[`tal:beastmaster:${id}`] = true;
    const eff = talentEffectsOf(content, 'beastmaster', flags, weapon);
    const kit = kitCombat(content, 'beastmaster', lv, eff, weapon) ?? kitCombat(content, 'beastmaster', lv, eff)!;
    const rows: any[] = [];
    for (const buff of [false, true]) {
      const run = (pet: boolean) => {
        const w = mk(weapon, { atk: 300, opts: pet ? { petId: content.petById.keys().next().value } : {} });
        const h = w.hero;
        h.applyGear(setGear(6)); h.applyKit(kit); h.manaRegen = 0; h.critRate = 0;
        if (buff) h.buffUntil.damage = 1e9;
        const f = foe(w, 150);
        const s = skill('sinhvat_10', weapon);
        getSkill('beast_rush').release(w, s, h);
        const beast = step(w, 60).filter((x) => x.type === 'enemyHit' && x.uid === f.uid).map((x) => x.damage);
        const atk = h.atk, mul = Number(s.params['damageMul']);
        const bm = h.buffAmt('damage', w.time);
        return { atk, mul, kitDmgMul: h.kitDmgMul, buffAtk: bm, thucTe: beast.slice(0, pet ? 20 : 1), tinhTay: Math.round(atk * mul * (1 + bm) * h.kitDmgMul), pets: w.pets.length };
      };
      rows.push({ buff, khongPet: run(false), coPet: run(true) });
    }
    // pet đánh dưới dấu chim (có nút cây / không): pet có hưởng "buff của thú" không
    const petHit = (mark: boolean, withBird: boolean) => {
      const w = mk(weapon, { atk: 400, opts: { petId: content.petById.keys().next().value } });
      const h = w.hero; h.critRate = 0;
      const f = foe(w, 60);
      f.def = { ...f.def, sightTiles: 20 }; f.aggro = true;
      if (withBird) { const s = skill('sinhvat_20', weapon); getSkill('beast_call').release(w, mark ? ({ ...s, params: { ...s.params, markMul: 0.06 } } as any) : s, h); }
      const ev: any[] = []; for (let i = 0; i < ms(7000); i++) { f.aggro = true; ev.push(...step(w)); }
      if (!withBird) out('dbg', { types: [...new Set(ev.map((x) => x.type))], pet: w.pets[0]?.pos, hero: h.pos, foe: f.pos, beam: (w.pets[0] as any)?.nextBeamAt, t: w.time, alive: f.alive, aggro: f.aggro });
      return [...new Set(ev.filter((x) => x.type === 'enemyHit' && x.uid === f.uid).map((x) => x.damage))];
    };
    out('6-5', { eff: Object.keys(eff ?? {}).length, rows, pet: { khongChim: petHit(false, false), chimKhongNut: petHit(false, true), chimCoNut: petHit(true, true) } });
  });

  it('7-18 thưởng 6 món: đòn thường / thú nhỏ +0 %, chiêu +8 %', () => {
    const run = (n: number) => {
      const basic = () => {
        const w = mk('whistle', { atk: 100, elements: true });
        w.hero.applyGear({ ...NO_GEAR, elementDamage: setGear(n).elementDamage });
        const f = foe(w, 120);
        const ev = step(w, ms(3000), { ...NO_INPUT, attack: true });
        return [...new Set(ev.filter((x) => x.type === 'enemyHit' && x.uid === f.uid).map((x) => x.damage))].sort((a, b) => a - b);
      };
      const sk = () => {
        const w = mk('whistle', { atk: 100, elements: true });
        w.hero.applyGear({ ...NO_GEAR, elementDamage: setGear(n).elementDamage });
        const f = foe(w, 150);
        getSkill('beast_rush').release(w, skill('sinhvat_10', 'whistle'), w.hero);
        step(w, 90);
        return lost(f);
      };
      return { donThuongVaThuNho: basic(), chieu: sk() };
    };
    out('7-18', { mon5: run(5), mon6: run(6) });
  });

  it('9-1 11 chiêu một mình', () => {
    const rows: any[] = [];
    const ids = ['intro', ...['sinhvat', 'thucvat'].flatMap((l) => [10, 20, 30, 40, 50].map((m) => `${l}_${m}`))];
    for (const base of ids) for (const weapon of WS) {
      const w = mk(weapon, { atk: 100 });
      const h = w.hero;
      const s = skill(base, weapon);
      if (!s.behavior) { rows.push({ base, weapon, missing: true }); continue; }
      h.hp = h.maxHp * 0.5;
      const f = foe(w, 150);
      const near = foe(w, 80, 10);
      h.skills = { K: s }; h.mana = 500;
      const ev = step(w, 1, { ...NO_INPUT, skill: 'K' });
      let mark = 0, moved = 0; const p0 = [{ ...f.pos }, { ...near.pos }];
      for (let i = 0; i < ms(9000); i++) { ev.push(...step(w)); for (const b of w.beasts) if (b.kind === 'bird') mark = Math.max(mark, b.markMul > 0 || Math.hypot(f.pos.x - h.pos.x, 0) <= b.r ? 1 : 0); }
      moved = Math.round(Math.max(Math.hypot(f.pos.x - p0[0]!.x, f.pos.y - p0[0]!.y), Math.hypot(near.pos.x - p0[1]!.x, near.pos.y - p0[1]!.y)));
      let healIn = -1;
      if (base === 'thucvat_30') { const w2 = mk(weapon, { atk: 100 }); const h2 = w2.hero; getSkill(s.behavior).release(w2, s, h2); const t: any = w2.beasts[0]; h2.pos = { x: t.x, y: t.y }; h2.hp = h2.maxHp * 0.5; step(w2, ms(9000)); healIn = Math.round(h2.hp - h2.maxHp * 0.5); }
      const r = { base, weapon, moved, healIn, rad: s.params['radius'], ahead: s.params['aheadTiles'], healCfg: s.params['healTeamPct'] ?? 0, markCfg: s.params['markMul'] ?? 0, pull: s.params['pull'] ?? 0, name: s.name, cast: ev.filter((x) => x.type === 'skillCast').length, hits: ev.filter((x) => x.type === 'enemyHit').length, dmg: lost(f) + lost(near), stun: ev.filter((x) => x.type === 'enemyStunned').length, heal: Math.round(h.hp - h.maxHp * 0.5), bird: mark };
      rows.push(r);
    }
    out('9-1', rows);
  });

  it('5-5 chim soi bẫy ẩn và quái chưa trồi (lớp hình)', () => {
    const marks: any[] = [];
    const obj = () => { const o: any = { visible: true, x: 0, y: 0 }; const chain = (f: any) => (...a: any[]) => (f(...a), o); Object.assign(o, { setScale: chain(() => {}), setPosition: chain((x: number, y: number) => { o.x = x; o.y = y; }), setDepth: chain(() => {}), setFlipX: chain(() => {}), setAlpha: chain(() => {}), setFrame: chain(() => {}), setVisible: chain((v: boolean) => (o.visible = v)), setDisplaySize: chain(() => {}), play: chain(() => {}), chain: chain(() => {}), destroy: () => (o.visible = false) }); return o; };
    const scene: any = { anims: { exists: () => true, get: (k: string) => ({ duration: 200, frames: [{ frame: k, textureKey: 'x' }] }) }, add: { sprite: () => obj(), image: () => { const o = obj(); marks.push(o); return o; } }, time: { delayedCall: () => {} } };
    const view = new BeastView(scene, { reduceMotion: () => false, heroSprite: () => undefined, mirror: () => false });
    const w = mk('whistle');
    w.vision.isVisible = () => false;
    const h = w.hero;
    const trapAt = (dx: number) => { const tx = Math.floor((h.pos.x + dx) / TILE), ty = Math.floor(h.pos.y / TILE); (w.traps as any[]).push({ spawn: { id: `t${dx}`, tx, ty }, phase: 'hidden' }); return [(tx + 0.5) * TILE, (ty + 0.5) * TILE]; };
    const t1 = trapAt(128), t2 = trapAt(320);
    const e = foe(w, -120, 40); Object.defineProperty(e, 'hidden', { get: () => true });
    const e2 = foe(w, 0, 330); Object.defineProperty(e2, 'hidden', { get: () => true });
    const shown = () => { view.sync(w, 1); return marks.filter((m) => m.visible).map((m) => [Math.round(m.x), Math.round(m.y)]); };
    const before = shown();
    getSkill('beast_call').release(w, skill('sinhvat_20', 'whistle'), h);
    const b: any = w.beasts[0];
    const during = shown();
    const saved = (w.traps as any[]).splice(0); w.enemies.length = 0;
    const back = () => { (w.traps as any[]).push(...saved); const n = shown().length; (w.traps as any[]).length = 0; return n; };
    let lastN = -1, lastT = 0; while (w.time < b.until - STEP_MS) { step(w); } lastT = w.time - b.from; lastN = back();
    step(w, 3); const at = w.beasts.length; const after = back(); const last = { t: lastT, marks: lastN };
    out('5-5', { r: b.r, dur: b.until - b.from, before, during, expect: { bayGan: t1, bayXa: t2, quaiAn: [Math.round(e.pos.x), Math.round(e.pos.y)], quaiAnXa: [Math.round(e2.pos.x), Math.round(e2.pos.y)] }, last, atUntil: at, after });
  });

  it('10-9 quét chữ', () => {
    const strings: [string, string, string][] = [];
    const walk = (o: any, path: string, keep: boolean) => {
      if (typeof o === 'string') { if (keep && /[À-ỹ ]/.test(o)) strings.push([path, path.split('.').pop()!, o]); return; }
      if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!k.startsWith('_')) walk(v, `${path}.${k}`, keep);
    };
    const raw: any = RAW_CONTENT;
    const mine = (o: any) => /beast|wolf_call|whistle|vinewhip/i.test(JSON.stringify([o?.id, o?.classId, o?.forClass, o?.setId, o?.weaponType]));
    for (const [file, data] of Object.entries(raw)) {
      const visit = (o: any, path: string) => {
        if (!o || typeof o !== 'object') return;
        if (!Array.isArray(o) && (mine(o) || o.cls4Only)) { walk(o, path, true); return; }
        for (const [k, v] of Object.entries(o)) { if (k.startsWith('_')) continue; if (k === 'beastmaster') walk(v, `${path}.${k}`, true); else visit(v, `${path}.${k}`); }
      };
      visit(data, file);
    }
    const giet = strings.filter(([, , s]) => /giết/i.test(s));
    const desc = strings.filter(([p, k]) => /^skills|^classKit/.test(p) && /desc|tip|text|hint/i.test(k));
    const long = desc.filter(([, , s]) => s.trim().split(/\s+/).length > 12);
    out('10-9', { n: strings.length, theoTep: strings.reduce((m: any, [p]) => ((m[p.split('.')[0]!] = (m[p.split('.')[0]!] ?? 0) + 1), m), {}), giet, moTaChieu: desc.length, dai12: long, keys: [...new Set(strings.map((s) => s[1]))] });
  });
});
