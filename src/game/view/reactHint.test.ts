// P5: «sắp ghép được phản ứng» — quái đang nhắm đang chờ và nút có cặp thì nút nhấp sáng + hai hình hệ. Tắt công tắc: không đổi gì.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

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
import { ELEMENT_ICON, reactPair } from '@/domain/elementMarks';
import { TouchControls } from '../input/TouchControls';
import { HudScene } from '../scenes/HudScene';
import { CombatFeel } from './CombatFeel';
import { ReactFx } from './reactFx';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser / DOM giả */
const content = getContent();

describe('cặp phản ứng', () => {
  it('đúng năm cặp, hai chiều; cùng hệ hoặc không hệ thì không', () => {
    for (const p of content.combat.reactions!.pairs) {
      expect(reactPair(content, p.els[0]!, p.els[1])).toBe(true);
      expect(reactPair(content, p.els[1]!, p.els[0])).toBe(true);
    }
    expect([reactPair(content, 'lua', 'lua'), reactPair(content, 'lua', 'set'), reactPair(content, 'lua', undefined), reactPair(content, null, 'lua')]).toEqual([false, false, false, false]);
  });

  it('quái đang chờ: đúng hệ trong 3 giây; đang khoá 2 giây sau khi nổ thì chưa ghép được', () => {
    let time = 0;
    const sprite = (): any => new Proxy({}, { get: (_t, k) => (k === 'anims' ? { stop() {} } : () => sprite()) });
    const fx = new ReactFx({ scene: { add: { text: sprite, sprite, graphics: sprite }, anims: { exists: () => false } } as any, now: () => time, reduceMotion: () => false, sfx: () => ({ play() {} }) as any, enemy: () => null, hero: () => undefined, seatColor: () => 0 }, content);
    expect(fx.waiting(1)).toBeNull();
    fx.mark(1, 'lua');
    expect(fx.waiting(1)).toBe('lua');
    time = 2999;
    expect(fx.waiting(1)).toBe('lua');
    time = 3000;
    expect(fx.waiting(1)).toBeNull();
    fx.mark(1, 'bang');
    fx.react({ type: 'react', id: 'R1', uid: 1, x: 0, y: 0, seat: 0, by: 0 });
    expect(fx.waiting(1)).toBeNull();
    time = 5000;
    expect(fx.waiting(1)).toBe('bang');
  });

  it('ván không có phản ứng: không hỏi được gì, không tạo vật', () => {
    const self: any = Object.assign(Object.create(CombatFeel.prototype), { h: { world: () => ({ elements: true, reactions: false }) }, rfx: null });
    expect(self.waiting(1)).toBeNull();
    expect(self.rfx).toBeNull();
  });
});

describe('nút chiêu', () => {
  it('HUD: có cặp thì hiện hai hình hệ ghép, hết thì về một hình', () => {
    const made: any[] = [];
    const obj = () => {
      const o: any = { text: '' };
      o.setOrigin = () => o;
      o.setText = (v: string) => ((o.text = v), o);
      o.setPosition = () => o;
      made.push(o);
      return o;
    };
    const data: Record<string, unknown> = { adv: obj() };
    const slot = { getData: (k: string) => data[k], setData: (k: string, v: unknown) => (data[k] = v), add: () => {} };
    const self: any = Object.assign(Object.create(HudScene.prototype), { text: obj });
    self.slotElement(slot, 'bang', 'lua');
    expect(made[1].text).toBe(ELEMENT_ICON['lua']! + ELEMENT_ICON['bang']!);
    self.slotElement(slot, 'bang', null);
    expect(made[1].text).toBe(ELEMENT_ICON['bang']);
  });

  it('cảm ứng: lớp nhấp sáng bật / tắt; khoá thì không; giảm chuyển động thì không nhấp nháy', () => {
    const node = () => ({ hidden: true, textContent: '' });
    const parts: Record<string, any> = { '.tb-el': node(), '.tb-adv': node(), '.tb-key': node() };
    const classes = new Set<string>();
    const s = { el: { classList: { toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)) }, querySelector: (q: string) => parts[q], getAttribute: () => null, setAttribute() {}, dataset: {}, style: { setProperty() {} } }, label: { textContent: '' }, canvas: {}, icon: '', cd: 0 };
    const self: any = Object.assign(Object.create(TouchControls.prototype), { slots: new Map([['K', s]]), root: { dataset: { mode: 'touch' } } });
    const view = { label: 'Cầu Lửa', icon: null, cd: 0, dim: false, locked: false, el: '💧🔥' };
    self.setSlot('K', { ...view, ready: true });
    expect(classes.has('react-ready')).toBe(true);
    self.setSlot('K', { ...view, ready: true, locked: true });
    expect(classes.has('react-ready')).toBe(false);
    self.setSlot('K', view);
    expect(classes.has('react-ready')).toBe(false);
    const css = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toMatch(/\.tb\.react-ready \{[^}]*animation: tb-react 1s/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.tb\.react-ready \{ animation: none/);
  });
});
