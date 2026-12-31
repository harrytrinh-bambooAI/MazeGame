// K-251231-847: máy quét hiệu ứng Sát Thủ. Mọi chiêu (10 × 3 vũ khí + nhập môn) chạy sim thật rồi đưa sự kiện vào FxView trên cảnh giả.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import skillFx from '@/content/data/skillFx.json';
import { getContent } from '@/content';
import { kitCombat, kitSkillsFor, kitSlotFlag, type KitSkill } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from '@/sim/level';
import { NO_INPUT } from '@/sim/types';
import { STEP_MS, World } from '@/sim/world';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { FxView } = await import('./FxView');
const { SkillProgView } = await import('./skillProgView');

const content = getContent();
const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as { clips: { key: string; atlas: string }[] };
const anims = new Map(manifest.clips.map((c) => [c.key, { repeat: 0, duration: 400, frames: [{ textureKey: c.atlas, frame: 'f0' }, { textureKey: c.atlas, frame: 'f1' }] }]));

/** Cảnh giả chỉ ghi lại hình đã vẽ: clip nào được phát, có vẽ vòng / hạt không. */
function harness() {
  const seen = new Set<string>();
  const obj = () => {
    const o: any = new Proxy({ active: true, anims: { stop() {} }, texture: { key: 't' } } as any, {
      get: (t, p) => (p in t ? t[p] : p === 'play' ? (key: string) => (seen.add(key), o) : typeof p === 'string' && /^(set|fill|line|stroke|begin|arc|once|destroy|on$)/.test(p) ? () => o : t[p]),
    });
    return o;
  };
  const scene = {
    add: { sprite: obj, graphics: () => (seen.add('graphics'), obj()) },
    anims: { exists: (k: string) => anims.has(k), get: (k: string) => anims.get(k) },
    time: { now: 10_000, delayedCall() {} },
    tweens: { add() {}, addCounter() {}, killTweensOf() {} },
  };
  const prog = new SkillProgView(scene as any, () => seen.add('burst'), () => false);
  prog.cfg = skillFx as any;
  const fx: any = Object.assign(Object.create(FxView.prototype), { scene, prog, shots: new Map(), reduceMotion: () => false, burst: () => seen.add('burst') });
  return { fx, seen };
}

const W = 25;
const ROWS = Array.from({ length: 13 }, (_, y) => (y === 0 || y === 12 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : y === 2 && x >= 14 && x < 22 ? 'W' : '.')).join('') + '#'));
type Sk = KitSkill & { weapon?: string; art?: string };

/** Tung `sk` thật trong sim (một quái đứng cách 2 ô trước mặt), dựng lại đúng nhánh chọn hình của MazeScene. */
function play(sk: Sk, intro = false) {
  const stats = characterStats(content, { classId: 'assassin', level: sk.level ?? 50, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'run', heroStats: { ...stats, mana: 9999, hp: 99999 }, classKit: true, heroKit: kitCombat(content, 'assassin', 50) });
  w.step({ ...NO_INPUT });
  w.drainEvents();
  w.enemies.forEach((e, i) => {
    Object.assign(e, { hp: 1e9, cooldownUntil: 1e9, freezeUntil: 1e9 });
    e.pos = i === 0 ? { x: w.hero.pos.x + 128, y: w.hero.pos.y } : { x: w.hero.pos.x + 1100, y: w.hero.pos.y + (i - 4) * 36 };
  });
  w.hero.weapon = (sk.weapon ?? 'dagger') as typeof w.hero.weapon;
  if (intro) w.hero.skills = { K: content.skills.get(sk.id)! };
  else w.hero.skills = { K: kitSkillsFor(content, 'assassin', sk.level, { [kitSlotFlag(1, sk.counterpart ?? sk.id)]: true } as Record<string, true>, sk.weapon).K! };
  w.hero.setFacing(1, 0);
  w.hero.mana = 9999;
  const { fx, seen } = harness();
  const atCast = new Set<string>();
  let last = '';
  for (let i = 0; i < Math.ceil(7000 / STEP_MS); i++) {
    w.step(i === 0 ? { ...NO_INPUT, skill: 'K' } : { ...NO_INPUT });
    for (const ev of w.drainEvents() as any[]) {
      if (ev.type === 'skillCast') {
        last = content.skills.get(ev.skillId)?.art ?? ev.skillId;
        fx.skillCast(last, w.hero.pos.x, w.hero.pos.y, w.hero.facing);
        if (ev.behavior === 'power_shot') fx.prog.layers(last, 0, 0);
      } else if (ev.type === 'zoneOn') {
        if (!(ev.fx === 'dash' && fx.skillDash(last, ev.x, ev.y))) fx.skillZone(ev);
      } else if (ev.type === 'strike') fx.skillStrike(ev);
    }
    fx.syncHeroShots(w.heroShots, 1, () => w.hero.weapon);
    if (i * STEP_MS <= 800) seen.forEach((s) => atCast.add(s)); // "khi tung": castMs + một nhịp
  }
  return { atCast, seen };
}

const all = [...content.classKit.skills, ...content.classKit.weaponSkills].filter((s) => s.classId === 'assassin') as Sk[];
const base = (id: string) => id.replace(/_(shuriken|claw)$/, '');
const table: string[] = [];

describe('K-847 · máy quét hiệu ứng Sát Thủ', () => {
  it('đủ 30 ô', () => expect(all).toHaveLength(30));

  it.each(all.map((s) => [s.id, s] as const))('%s: có hiệu ứng khi tung', (id, sk) => {
    const { atCast, seen } = play(sk);
    table.push(`${id}: ${[...seen].join(' ')}`);
    expect([...atCast], id).not.toHaveLength(0);
    // Ám: hình riêng của chiêu (biến thể vũ khí dùng lại hình gốc).
    if (id.includes('_am_')) expect([...seen], id).toContain(`fx_skills.${base(id)}.side`);
    // Ám 10 / 20 / 30: hình phải hiện ngay lúc tung.
    if (/_am_[123]0/.test(id)) expect([...atCast], id).toContain(`fx_skills.${base(id)}.side`);
    // Nhát Sau Lưng không mượn clip Sét.
    if (id.includes('_am_20')) expect([...seen], id).not.toContain('fx_skills.thunder_step_2.side');
    // Chiêu Phi Tiêu có ném: phi tiêu bay phải nhìn thấy.
    if (id.endsWith('_shuriken') && Number(sk.params['throwCount'] ?? sk.params['count'] ?? 0) > 0 && sk.behavior !== 'shadow') expect([...seen], id).toContain('fx_weapons.shuriken_star.side');
  });

  it('chiêu nhập môn Lướt Gió có hiệu ứng', () => {
    const sk = content.skills.get('wind_dash_intro')! as unknown as Sk;
    expect([...play({ ...sk, level: 1 }, true).atCast]).not.toHaveLength(0);
  });

  it('bảng', () => console.log(table.join('\n')));

  it('3 nghề cũ: không mượn hình gốc khi biến thể thiếu clip', () => {
    const { fx } = harness();
    expect(fx.skillClip('kit_ranger_thucvat_10_claw', 0, 0)).toBe(false);
    expect(fx.skillClip('kit_assassin_am_10_claw', 0, 0)).toBe(true);
  });
});
