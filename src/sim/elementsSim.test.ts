// 0.9.6 S96-09: hệ Ám (khắc Sét, yếu trước Sinh Vật; PD-647), cờ `elements` tắt = đường cũ; bắn trượt vẫn hết ẩn; cờ lostSight cho dấu "?".
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const MAP = ['###################', '#.................#', '#.................#', '#.................#', '#........P........#', '#.................#', '#.................#', '#.................#', '###################'];
const mk = (elements: boolean) => new World(parseAsciiLevel('t', 'forest', 1, MAP), content, { seed: 's', heroStats: stats, ...(elements ? { elements: true } : {}) });
const step = (w: World, n = 1) => {
  for (let i = 0; i < n; i++) w.step(NO_INPUT);
  w.drainEvents();
};
function foe(w: World, dx: number, element?: string): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor(h.pos.y / TILE));
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y;
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  (e as { def: unknown }).def = { ...e.def, element }; // vắng = quái không hệ (dữ liệu thật nay đã có hệ)
  return e;
}
const hide = (w: World) => getSkill('stealth').release(w, { id: 'x', key: 'K', behavior: 'stealth', params: { durationMs: 3000 }, castMs: 0 } as unknown as SkillDef, w.hero);
/** Sát thương một đòn hệ `el` lên quái hệ `target` (cùng seed → cùng dao động ±10 %). */
const dmgOf = (elements: boolean, el: string | undefined, target: string | undefined) => {
  const w = mk(elements);
  const e = foe(w, 3 * TILE, target);
  w.hitEnemy(e, 100000, w.hero.pos, 0, 0, el ? { element: el } : undefined);
  return e.maxHp - e.hp;
};

describe('S96-09 hệ Ám', () => {
  it('dữ liệu: vòng Gió → Độc dược → Sinh Vật → Ám → Sét, ×1,25 / ×0,8', () => {
    const el = content.combat.elements!;
    expect(el.cycles[1]).toEqual(['gio', 'doc', 'sinhvat', 'am', 'set']);
    expect([el.strongMul, el.weakMul]).toEqual([1.25, 0.8]);
  });
  it('cờ bật: Ám đánh Sét ×1,25 (PD-647), Ám đánh Sinh Vật ×0,8, hệ ngoài cặp ×1', () => {
    const base = dmgOf(true, 'am', undefined);
    expect(dmgOf(true, 'am', 'set')).toBe(Math.round(base * 1.25));
    expect(dmgOf(true, 'am', 'sinhvat')).toBe(Math.round(base * 0.8));
    expect(dmgOf(true, 'am', 'lua')).toBe(base);
    expect(dmgOf(true, 'am', 'am')).toBe(base);
  });
  it('S97-14 cờ bật: Độc dược khắc Sinh Vật ×1,25, yếu trước Gió ×0,8; Y dược (ngoài vòng) luôn ×1 (AC-097-5-2..4)', () => {
    const base = dmgOf(true, 'doc', undefined);
    expect(dmgOf(true, 'doc', 'sinhvat')).toBe(Math.round(base * 1.25));
    expect(dmgOf(true, 'doc', 'gio')).toBe(Math.round(base * 0.8));
    expect(dmgOf(true, 'doc', 'lua')).toBe(base);
    for (const t of ['sinhvat', 'gio', 'am', 'set', undefined]) expect(dmgOf(true, 'yduoc', t)).toBe(base);
  });
  // AC-103E-1-5: hai vòng, mỗi vòng 5 cặp mạnh + 5 cặp yếu; quái thường và tinh anh.
  const RINGS = [['lua', 'tho', 'kim', 'bang', 'thucvat'], ['gio', 'doc', 'sinhvat', 'am', 'set']];
  const PAIRS = RINGS.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % 5]!] as const));
  it.each(PAIRS)('cờ bật: %s mạnh với %s ×1,25, chiều ngược ×0,8 (thường và tinh anh)', (a, d) => {
    for (const elite of [false, true]) {
      const w = mk(true);
      const mul = (el: string, target: string) => {
        const e = foe(w, 3 * TILE, target);
        (e as { elite: boolean }).elite = elite;
        return w.elementMul(el, e);
      };
      expect([mul(a, d), mul(d, a)]).toEqual([1.25, 0.8]);
    }
  });
  it('khác vòng, cùng hệ, hoặc cách hai bậc = ×1', () => {
    const w = mk(true);
    for (const a of RINGS[0]!) for (const d of RINGS[1]!) expect([w.elementMul(a, foe(w, 3 * TILE, d)), w.elementMul(d, foe(w, 3 * TILE, a))], `${a}/${d}`).toEqual([1, 1]);
    for (const r of RINGS) r.forEach((a, i) => expect([w.elementMul(a, foe(w, 3 * TILE, a)), w.elementMul(a, foe(w, 3 * TILE, r[(i + 2) % 5]!))]).toEqual([1, 1]));
  });
  it('quái không hệ (mặc định 0.9.6) hoặc chiêu không hệ: ×1 đường cũ', () => {
    const plain = dmgOf(false, undefined, undefined);
    expect(dmgOf(true, 'am', undefined)).toBe(plain);
    expect(dmgOf(true, undefined, 'set')).toBe(plain);
  });
  it('cờ tắt: không đọc element, sát thương giống từng bit dù quái có hệ', () => {
    const plain = dmgOf(false, undefined, undefined);
    expect(dmgOf(false, 'am', 'set')).toBe(plain);
    expect(dmgOf(false, 'am', 'sinhvat')).toBe(plain);
    const w = mk(false);
    expect(w.elementMul('am', foe(w, 3 * TILE, 'set'))).toBe(1);
  });
  it('nguồn hệ: chiêu có element chuyển xuống đòn (strike) và đạn', () => {
    const w = mk(true);
    const sh = w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0, element: 'am' }, w.hero);
    expect(sh.element).toBe('am');
  });
});

describe('S96-08/09 bắn phá ẩn ngay lúc bắn', () => {
  it('bắn (trượt, không có quái) làm hết Hóa Bóng ngay lúc bắn', () => {
    const w = mk(false);
    step(w);
    hide(w);
    expect(w.isHidden(w.hero)).toBe(true);
    w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, w.hero);
    expect(w.hero.stealthUntil).toBe(0);
    expect(w.isHidden(w.hero)).toBe(false);
  });
  it('cast Hóa Bóng không tự hết ẩn; Màn Đêm (veilUntil) giữ nguyên khi bắn', () => {
    const w = mk(false);
    step(w);
    hide(w);
    step(w, 5);
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    w.hero.veilUntil = w.time + 5000;
    w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, w.hero);
    expect(w.hero.stealthUntil).toBe(0);
    expect(w.isHidden(w.hero)).toBe(true); // vẫn ẩn nhờ Màn Đêm
  });
  it('đạn bắn lúc ẩn giữ đòn hiểm ×2,5 theo lúc bắn dù tàng hình đã hết', () => {
    const w = mk(false);
    step(w);
    w.hero.backstabMul = 2.5;
    hide(w);
    const sh = w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, w.hero);
    expect(sh.stealthed).toBe(true);
    const dummy = { pos: { x: w.hero.pos.x + 100, y: w.hero.pos.y }, facing: { x: -1, y: 0 } };
    expect(w.backstabFor(0, dummy)).toBe(1); // đã hết ẩn
    expect(w.backstabFor(0, dummy, sh.stealthed)).toBe(2.5);
  });
  it('bắn không ẩn: không gắn stealthed', () => {
    const w = mk(false);
    const sh = w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, w.hero);
    expect(sh.stealthed).toBeUndefined();
  });
});

describe('S96-08 cờ lostSight cho dấu "?"', () => {
  it('quái đang đuổi mất mục tiêu vì bé ẩn → lostSight = true; hết ẩn → false', () => {
    const w = mk(false);
    step(w);
    const e = foe(w, 5 * TILE);
    e.aggro = true;
    expect(e.lostSight).toBe(false);
    hide(w);
    step(w, 3);
    expect(e.aggro).toBe(false);
    expect(e.lostSight).toBe(true);
    step(w, 30);
    expect(e.lostSight).toBe(true); // giữ cờ suốt lúc còn ẩn
    w.hero.stealthUntil = 0;
    step(w, 5);
    expect(e.aggro).toBe(true);
    expect(e.lostSight).toBe(false);
  });
  it('quái chưa từng đuổi: bé ẩn không bật "?"', () => {
    const w = mk(false);
    step(w);
    const e = foe(w, 12 * TILE);
    hide(w);
    step(w, 10);
    expect(e.lostSight).toBe(false);
  });
  it('không bé ẩn: cờ luôn false', () => {
    const w = mk(false);
    const e = foe(w, 3 * TILE);
    step(w, 20);
    expect(e.lostSight).toBe(false);
  });
});
