// AC-103E-2-2 / 2-3 / 2-4 (thẻ E4): hình hệ trên nút chiêu, ▲ / ▽ tại quái khi trúng, hai tiếng (một tiếng / 300 ms), bản tĩnh; tắt công tắc thì như cũ.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', hash: '', hostname: 'localhost', pathname: '/', href: 'http://x/' };
  g['screen'] ??= { width: 932, height: 430 };
  g['addEventListener'] ??= () => {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});

import { getContent } from '@/content';
import { TouchControls } from '../input/TouchControls';
import { HudScene } from '../scenes/HudScene';
import { CombatFeel } from './CombatFeel';
import { ELEMENT_ICON } from './elementMarks';
import { FxView } from './FxView';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser / DOM giả */
const content = getContent();

afterEach(() => vi.restoreAllMocks());

// ───────────── lúc trúng ─────────────

function feel(o: { still?: boolean } = {}) {
  let clock = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  const number = vi.fn();
  const play = vi.fn();
  // uid 1 = yếu hệ (▲), uid 2 = kháng (▽), uid 3 = không quan hệ.
  const world = { time: 0, level: { regionId: 'forest' }, enemies: [{ uid: 1, m: 1.25 }, { uid: 2, m: 0.8 }, { uid: 3, m: 1 }], elementMul: (_el: string, e: { m: number }) => e.m };
  const self: any = Object.assign(Object.create(CombatFeel.prototype), {
    j: content.juice,
    h: { world: () => world, fx: () => ({ number, debris() {} }), sfx: () => ({ play, combo() {} }), reduceMotion: () => !!o.still, enemyView: () => undefined },
    onMyHit: () => {},
    debrisColor: () => 0,
  });
  const hit = (uid: number, extra: Record<string, unknown> = {}, mine = true) => self.onEvent({ type: 'enemyHit', uid, damage: 10, x: 5, y: 6, killed: false, ...extra }, mine, { pos: { x: 0, y: 0 } });
  const cues = () => play.mock.calls.map((c) => c[0]);
  return { hit, number, cues, tick: (ms: number) => (clock += ms) };
}

describe('AC-103E-2-3 · dấu và tiếng lúc trúng', () => {
  it('mạnh: ▲ tại quái, số to hơn, tiếng «ting»', () => {
    const f = feel();
    f.hit(1, { el: 'lua' });
    const [x, y, text, , , scale] = f.number.mock.calls[0]!;
    expect([x, y, text]).toEqual([5, 6, '▲10']);
    expect(scale).toBeGreaterThan(1);
    expect(f.cues()).toEqual(['elemUp']);
  });

  it('yếu: ▽, số xám nhỏ, tiếng «bụp»', () => {
    const f = feel();
    f.hit(2, { el: 'lua' });
    const [, , text, color, , scale] = f.number.mock.calls[0]!;
    expect([text, color]).toEqual(['▽10', '#9AA0B5']);
    expect(scale).toBeLessThan(1);
    expect(f.cues()).toEqual(['elemDown']);
  });

  it('nhiều đòn cùng lúc: đủ dấu, chỉ một tiếng mỗi 300 ms (chung cho cả hai tiếng)', () => {
    const f = feel();
    f.hit(1, { el: 'lua' });
    f.hit(2, { el: 'lua' });
    f.tick(299);
    f.hit(1, { el: 'lua' });
    expect(f.number).toHaveBeenCalledTimes(3);
    expect(f.cues()).toEqual(['elemUp']);
    f.tick(1);
    f.hit(2, { el: 'lua' });
    expect(f.cues()).toEqual(['elemUp', 'elemDown']);
  });

  it('đòn của bạn khác, đòn không hệ, quái không quan hệ: số như cũ, không thêm tiếng', () => {
    const f = feel();
    f.hit(1, { el: 'lua' }, false);
    f.hit(1);
    f.hit(3, { el: 'lua' });
    for (const c of f.number.mock.calls) expect(c.slice(0, 6)).toEqual([5, 6, '10', '#FFFFFF', false, 1]);
    expect(f.number.mock.calls.every((c) => !c[6])).toBe(true);
    expect(f.cues()).toEqual([]);
  });
});

function fx() {
  const made: any[] = [];
  const add = vi.fn();
  const text = () => {
    const d: Record<string, unknown> = {};
    const t: any = { active: true, width: 30, height: 20, x: 0, y: 0, scale: 1 };
    for (const k of ['setResolution', 'setOrigin', 'setDepth', 'setText', 'setColor', 'setFontSize', 'setAlpha']) t[k] = () => t;
    t.setData = (k: string, v: unknown) => ((d[k] = v), t);
    t.getData = (k: string) => d[k];
    t.setActive = (v: boolean) => ((t.active = v), t);
    t.setVisible = () => t;
    t.setPosition = (x: number, y: number) => ((t.x = x), (t.y = y), t);
    t.setScale = (v: number) => ((t.scale = v), t);
    made.push(t);
    return t;
  };
  const self: any = Object.assign(Object.create(FxView.prototype), { scene: { add: { text }, tweens: { add, killTweensOf() {} } }, numbers: [], numberSeq: 0, maxNumbers: 12, dead: false });
  return { self, made, add };
}

describe('AC-103E-2-4 · giảm chuyển động', () => {
  it('dấu hiện tĩnh: không nảy, không phóng, chỉ mờ dần khi hết giờ', () => {
    const f = feel({ still: true });
    f.hit(1, { el: 'lua' });
    expect(f.number.mock.calls[0]![6]).toBe(true);

    const { self, made, add } = fx();
    self.number(0, 0, '▲10', '#FFFFFF', false, 1.35, true);
    expect(made[0].scale).toBe(1);
    expect(add.mock.calls.map((c) => Object.keys(c[0]).filter((k) => ['x', 'y', 'scale'].includes(k))).flat()).toEqual([]);
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('số lượng dấu cùng lúc có trần: dùng lại số cũ, không tạo thêm', () => {
    const { self, made } = fx();
    for (let i = 0; i < 40; i++) self.number(0, 0, '▲1', '#FFFFFF');
    expect(made).toHaveLength(12);
  });
});

// ───────────── nút chiêu ─────────────

describe('AC-103E-2-2 · hình hệ ở góc nút chiêu', () => {
  const hud = () => {
    const made: any[] = [];
    const obj = () => {
      const o: any = { text: '', x: -24, y: -26 };
      o.setOrigin = () => o;
      o.setText = (v: string) => ((o.text = v), o);
      o.setPosition = (x: number, y: number) => ((o.x = x), (o.y = y), o);
      made.push(o);
      return o;
    };
    const adv = obj();
    const data: Record<string, unknown> = { adv };
    const slot = { getData: (k: string) => data[k], setData: (k: string, v: unknown) => (data[k] = v), add: () => {} };
    const self: any = Object.assign(Object.create(HudScene.prototype), { text: obj });
    return { self, slot, adv, made };
  };

  it('mỗi chiêu có hệ hiện hình của hệ; ▲ / ▽ dời xuống mép trái, không đè hình; chỉ tạo một chữ', () => {
    const { self, slot, adv, made } = hud();
    for (const el of content.combat.elements!.cycles.flat()) expect(self.slotElement(slot, el)).toBe(ELEMENT_ICON[el]);
    expect(made).toHaveLength(2);
    expect(made[1].text).toBe(ELEMENT_ICON['set']);
    expect(adv.y).toBeGreaterThan(made[1].y + 20);
    expect(self.slotElement(slot, undefined)).toBe('');
    expect(made[1].text).toBe('');
  });

  it('tắt công tắc (không hệ): nút không thêm vật nào, ▲ / ▽ ở chỗ cũ', () => {
    const { self, slot, adv, made } = hud();
    expect(self.slotElement(slot, undefined)).toBe('');
    expect(made).toHaveLength(1);
    expect([adv.x, adv.y]).toEqual([-24, -26]);
  });

  it('nút cảm ứng: hiện hình; khoá hoặc không hệ thì ẩn', () => {
    const node = () => ({ hidden: true, textContent: '', classes: new Set<string>() });
    const elEl = node();
    const parts: Record<string, any> = { '.tb-el': elEl, '.tb-adv': node(), '.tb-key': node() };
    const classes = new Set<string>();
    const s = {
      el: { classList: { toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)) }, querySelector: (q: string) => parts[q], getAttribute: () => null, setAttribute() {}, dataset: {}, style: { setProperty() {} } },
      label: { textContent: '' },
      canvas: {},
      icon: '',
      cd: 0,
    };
    const self: any = Object.assign(Object.create(TouchControls.prototype), { slots: new Map([['K', s]]), root: { dataset: { mode: 'touch' } } });
    const view = { label: 'Cầu Lửa', icon: null, cd: 0, dim: false, locked: false };
    self.setSlot('K', { ...view, el: '🔥' });
    expect([elEl.hidden, elEl.textContent, classes.has('has-el')]).toEqual([false, '🔥', true]);
    self.setSlot('K', { ...view, el: '🔥', locked: true });
    expect([elEl.hidden, classes.has('has-el')]).toEqual([true, false]);
    self.setSlot('K', view);
    expect([elEl.hidden, elEl.textContent]).toEqual([true, '']);
  });
});
