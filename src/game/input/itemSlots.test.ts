// K-260101-363 · nút và bảng chọn trên DOM giả (chạm, chuột) + luật dùng món.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class El {
  children: El[] = [];
  parent: El | null = null;
  dataset: Record<string, string> = {};
  hidden = false;
  textContent = '';
  className = '';
  offsetWidth = 300;
  offsetHeight = 60;
  width = 0;
  height = 0;
  style: Record<string, unknown> = { setProperty: () => {}, removeProperty: () => {} };
  on: Record<string, ((e: unknown) => void)[]> = {};
  classes = new Set<string>();
  classList = {
    add: (c: string) => void this.classes.add(c),
    remove: (c: string) => void this.classes.delete(c),
    toggle: (c: string, v: boolean) => void (v ? this.classes.add(c) : this.classes.delete(c)),
    contains: (c: string) => this.classes.has(c),
  };
  addEventListener(t: string, f: (e: unknown) => void) {
    (this.on[t] ??= []).push(f);
  }
  fire(t: string, e: Record<string, unknown> = {}) {
    this.on[t]?.forEach((f) => f({ preventDefault() {}, pointerId: 1, pointerType: 'touch', timeStamp: 0, clientX: 530, clientY: 230, ...e }));
  }
  append(...els: El[]) {
    for (const e of els) {
      e.parent = this;
      this.children.push(e);
    }
  }
  replaceChildren(...els: El[]) {
    this.children = [];
    this.append(...els);
  }
  querySelector(sel: string): El | null {
    const has = (e: El) => `${e.className}`.split(' ').includes(sel.slice(1));
    for (const c of this.children) {
      const hit = has(c) ? c : c.querySelector(sel);
      if (hit) return hit;
    }
    return null;
  }
  querySelectorAll() {
    return [];
  }
  contains(t: unknown): boolean {
    return t === this || this.children.some((c) => c.contains(t));
  }
  getBoundingClientRect() {
    return { left: 500, top: 200, right: 560, bottom: 260, width: 60, height: 60, x: 500, y: 200 };
  }
  setAttribute() {}
  removeAttribute() {}
  setPointerCapture() {}
  getContext() {
    return null;
  }
  remove() {}
}

const windowOn: Record<string, (e: unknown) => void> = {};
vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['location'] ??= { search: '', hash: '', hostname: 'localhost', pathname: '/', href: 'http://x/' };
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['screen'] ??= { width: 932, height: 430 };
  g['addEventListener'] ??= () => {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});
vi.mock('@/assets/iconFrames', async (orig) => ({ ...(await orig<object>()), domIcon: (atlas: string, frame: string) => Object.assign(new El(), { className: 'icon', dataset: { icon: `${atlas}/${frame}` } }) }));

Object.assign(globalThis, {
  window: Object.assign(globalThis, {
    innerWidth: 932,
    innerHeight: 430,
    devicePixelRatio: 2,
    addEventListener: (t: string, f: (e: unknown) => void) => void (windowOn[t] = f),
    removeEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  }),
  document: { createElement: () => new El(), addEventListener() {}, removeEventListener() {}, documentElement: new El(), body: new El() },
  getComputedStyle: () => ({ getPropertyValue: () => '0' }),
});

import { TouchControls } from './TouchControls';
import { MazeScene } from '../scenes/MazeScene';
import { getSlots, setSlot } from '@/app/potionPick';
import { potionCooldowns } from '@/domain/potionCd';

/* eslint-disable @typescript-eslint/no-explicit-any -- DOM / cảnh giả */
const qty = { hp_potion: 2, mana_potion: 0, lantern: 3, wind_boots: 1, bubble_shield: 0 };

function ui() {
  const used: number[] = [];
  const picked: [number, string][] = [];
  const cb = { onPause() {}, onBag() {}, onHint() {}, onMap() {}, onObjective() {}, onItem: (i: number) => void used.push(i), onItemPick: (i: number, it: string) => void picked.push([i, it]) };
  const tc = new TouchControls({ touch: {} } as any, cb, new El() as any) as any;
  tc.active = true;
  tc.setSlots(['hp_potion', 'lantern'], qty, false);
  const btn = (i: number) => tc.itemEls[i] as El;
  const choice = (id: string) => tc.pickBtns.get(id).el as El;
  return { tc, used, picked, btn, choice, box: tc.pickBox as El };
}

describe('nút ô vật phẩm', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('AC-VP-2-4: chạm nhanh dùng đúng một lần; giữ ≥ 0,5 s mở bảng, nhấc ngón không dùng', () => {
    const t = ui();
    t.btn(0).fire('pointerdown');
    vi.advanceTimersByTime(499);
    t.btn(0).fire('pointerup', { timeStamp: 499 });
    expect(t.used).toEqual([0]);
    expect(t.box.hidden).toBe(true);
    t.btn(1).fire('pointerdown', { timeStamp: 1000 });
    vi.advanceTimersByTime(500);
    expect(t.box.hidden).toBe(false);
    t.btn(1).fire('pointerup', { timeStamp: 1500 });
    expect(t.used).toEqual([0]);
  });

  it('TC-103V-1-4-2: nhấc sau khi giữ không dùng món nên không tính vào nghỉ 0,6 s — chạm ngay sau đó vẫn dùng', () => {
    const t = ui();
    const tapAt = (at: number) => {
      t.btn(1).fire('pointerdown', { timeStamp: at });
      t.btn(1).fire('pointerup', { timeStamp: at });
    };
    t.btn(1).fire('pointerdown');
    vi.advanceTimersByTime(500);
    t.btn(1).fire('pointerup', { timeStamp: 500 });
    t.choice('lantern').fire('click');
    tapAt(640);
    expect(t.used).toEqual([1]);
    tapAt(700); // chạm dồn sau một lần dùng thật: vẫn bị chặn (HOTFIX-0421)
    expect(t.used).toEqual([1]);
  });

  it('bảng đủ 5 món: số, món hết mờ, món đang gắn được đánh dấu; chọn thì báo và đóng, không dùng', () => {
    const t = ui();
    t.tc.openPick(1);
    expect(t.tc.pickBtns.size).toBe(5);
    expect(t.choice('lantern').classes.has('on')).toBe(true);
    expect(t.choice('mana_potion').classes.has('dim')).toBe(true);
    t.choice('mana_potion').fire('click'); // món số 0 vẫn chọn được
    expect(t.picked).toEqual([[1, 'mana_potion']]);
    expect(t.box.hidden).toBe(true);
    expect(t.used).toEqual([]);
  });

  it('rê chuột mở, rời 0,35 s đóng; chạm ra ngoài đóng; đều không đổi lựa chọn', () => {
    const t = ui();
    t.btn(0).fire('pointerenter', { pointerType: 'mouse' });
    expect(t.box.hidden).toBe(false);
    t.btn(0).fire('pointerleave', { pointerType: 'mouse' });
    vi.advanceTimersByTime(350);
    expect(t.box.hidden).toBe(true);
    t.tc.openPick(0);
    windowOn['pointerdown']!({ target: new El() });
    expect(t.box.hidden).toBe(true);
    expect(t.picked).toEqual([]);
  });

  it('phím / D-pad: trỏ vòng qua 5 món, nhả là chốt đúng ô', () => {
    const t = ui();
    t.tc.openPick(0);
    t.tc.movePick(-1);
    t.tc.commitPick(1); // nhả phím ô kia: bỏ qua
    expect(t.picked).toEqual([]);
    t.tc.commitPick(0);
    expect(t.picked).toEqual([[0, 'bubble_shield']]);
  });

  it('vòng hồi bình hiện ở ô đang gắn bình; đèn đang sáng / hết món thì nút mờ nhưng vẫn hiện', () => {
    const t = ui();
    t.tc.setSlots(['hp_potion', 'mana_potion'], qty, false);
    t.tc.setPotionCd(() => 0.5);
    expect([t.btn(0).classes.has('cooling'), t.btn(1).classes.has('cooling')]).toEqual([true, true]);
    expect([t.btn(1).classes.has('dim'), t.btn(1).hidden]).toEqual([true, false]);
    t.tc.setSlots(['hp_potion', 'lantern'], qty, true);
    t.tc.setPotionCd(() => 0.4);
    expect([t.btn(1).classes.has('cooling'), t.btn(1).classes.has('dim')]).toEqual([false, true]);
  });
});

describe('dùng món theo ô; Giúp bạn và Balo không đổi', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    (globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  });

  function scene(stacks: Record<string, number>, over: Record<string, unknown> = {}) {
    const useInMaze = vi.fn(async () => true);
    const cmd = vi.fn();
    const toast = vi.fn();
    const hero = { state: 'idle', hp: 1, maxHp: 100, mana: 0, maxMana: 100 };
    const app = {
      store: { get: () => ({ charId: 'a' }) },
      service: { view: () => ({ stacks: new Map(Object.entries(stacks).map(([k, n]) => [`use:${k}`, { qty: n }])) }) },
      canUseInMaze: () => true,
      useInMaze,
      cmd,
      toast,
    };
    const s = Object.create(MazeScene.prototype) as any;
    const own = { app, world: { hero, lanternActive: () => false }, paused: false, drinking: false, isPractice: false, clientLink: null, hostLink: null, ...over };
    for (const [k, value] of Object.entries(own)) Object.defineProperty(s, k, { value, writable: true });
    return { s, useInMaze, cmd, toast, hero };
  }

  it('món không phải bình đi đường của Balo; hết món thì không hỏi, không trừ', async () => {
    setSlot('a', 0, 'wind_boots');
    setSlot('a', 1, 'lantern');
    const t = scene({ wind_boots: 1, lantern: 0 });
    t.s.useSlot(0);
    t.s.useSlot(1);
    await Promise.resolve();
    expect(t.useInMaze.mock.calls).toEqual([['wind_boots']]);
  });

  it('AC-VP-4-3: chủ phòng mất sóng → chờ, món còn nguyên; bé ngã / tạm dừng → không dùng', async () => {
    setSlot('a', 1, 'lantern');
    const t = scene({ lantern: 2 }, { clientLink: { hostReachable: () => false } });
    t.s.useSlot(1);
    expect(t.useInMaze).not.toHaveBeenCalled();
    expect(t.toast.mock.calls[0]![0]).toContain('Chờ chủ phòng');
    const down = scene({ lantern: 2 });
    down.hero.state = 'down';
    down.s.useSlot(1);
    expect(down.useInMaze).not.toHaveBeenCalled();
  });

  it('AC-VP-4-5: «Giúp bạn» vẫn đếm Bình hồi phục dù hai ô gắn món khác', () => {
    setSlot('a', 0, 'bubble_shield');
    setSlot('a', 1, 'wind_boots');
    const helpLocal = vi.fn();
    const t = scene({ hp_potion: 1 }, { party: {}, time: { now: 10 }, helpPending: 0, hostLink: { helpLocal } });
    Object.assign(t.s.world, { time: 5, hero: { state: 'idle', helpCdUntil: 0 }, helpTargetFor: () => ({ to: { seat: 2 } }) });
    expect(t.s.potionCount()).toBe(1);
    expect(t.s.useHelp()).toBeNull();
    expect(helpLocal).toHaveBeenCalledWith(2);
  });
});

describe('K-260101-368 · tắt «Nút cảm ứng»; mờ vẫn phân biệt máu / năng lượng', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('AC-VP-3-5: nút tắt, đang chơi → giữ phím vẫn hiện bảng (chỉ bảng, không hiện lại nút), chốt rồi ẩn', () => {
    const t = ui();
    t.tc.setActive(false);
    t.tc.setKeyPick(true);
    t.tc.openPick(1);
    const root = t.tc.root as El;
    expect([t.box.hidden, root.hidden, root.classes.has('pick-only')]).toEqual([false, false, true]);
    t.tc.movePick(1);
    t.tc.commitPick(1);
    expect(t.picked).toEqual([[1, 'wind_boots']]);
    expect([t.box.hidden, root.hidden, root.classes.has('pick-only')]).toEqual([true, true, false]);
  });

  it('đang có bảng che (tạm dừng, balo, hội thoại) → không mở, đang mở thì đóng', () => {
    const t = ui();
    t.tc.setActive(false);
    t.tc.setKeyPick(true);
    t.tc.openPick(0);
    t.tc.setKeyPick(false);
    expect([t.box.hidden, (t.tc.root as El).hidden]).toEqual([true, true]);
    t.tc.openPick(0);
    expect(t.box.hidden).toBe(true);
    expect(t.picked).toEqual([]);
  });

  it('AC-VP-3-3: kiểu mờ giữ lại màu (không xám hẳn); chỉ hiện bảng khi pick-only', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    for (const sel of ['.tb-item.dim .tb-key {', '.tb-pp.dim > .icon {']) {
      const rule = css.slice(css.indexOf(sel), css.indexOf('}', css.indexOf(sel)));
      expect(rule, sel).toContain('filter:');
      expect(rule, sel).not.toContain('grayscale');
    }
    expect(css).toContain('.touch-controls.pick-only > :not(.tb-item-pick) {\n  display: none;');
  });
});

describe('K-260101-375 · dấu đổi, số 0, dấu đang gắn (ART-103-O-VAT-PHAM)', () => {
  const icon = (el: El) => el.children.filter((c) => /^tb-(chg|on)$/.test(c.className)).map((c) => c.children[0]!.dataset['icon']);

  it('mỗi nút có dấu slot_swap, mỗi món trong bảng có dấu slot_on', () => {
    const t = ui();
    expect([icon(t.btn(0)), icon(t.btn(1))]).toEqual([['icons_ui/slot_swap'], ['icons_ui/slot_swap']]);
    expect(icon(t.choice('lantern'))).toEqual(['icons_ui/slot_on']);
  });

  it('số 0 mang lớp zero ở cả nút và bảng; số khác 0 thì không', () => {
    const t = ui();
    t.tc.setSlots(['hp_potion', 'mana_potion'], qty, false);
    const zero = (el: El) => el.querySelector('.tb-badge')!.classes.has('zero');
    expect([zero(t.btn(0)), zero(t.btn(1))]).toEqual([false, true]);
    expect([zero(t.choice('lantern')), zero(t.choice('bubble_shield'))]).toEqual([false, true]);
  });

  it('hết món chỉ mờ nền và hình; dấu đổi và số giữ sáng, dấu không bị cắt', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    const rule = (sel: string) => css.slice(css.indexOf(`\n${sel} {`), css.indexOf('}', css.indexOf(`\n${sel} {`)));
    expect(rule('.tb-item.dim')).toContain('filter: none');
    expect(rule('.tb-item.dim .tb-key')).toContain('brightness');
    expect(rule('.tb-item')).toContain('overflow: visible');
    expect(rule('.tb-badge.zero')).toContain('#14122b');
  });
});

describe('K-260101-411 · vòng hồi đi theo món, cả trong bảng đổi', () => {
  it('đổi món giữa chừng thì vòng đi theo loại bình; bảng hiện vòng đúng loại', () => {
    const t = ui();
    const cd = (kind: string) => (kind === 'hp_potion' ? 0.5 : 0);
    const ring = (el: El) => el.classes.has('cooling');
    t.tc.setSlots(['hp_potion', 'mana_potion'], qty, false);
    t.tc.setPotionCd(cd);
    expect([ring(t.btn(0)), ring(t.btn(1))]).toEqual([true, false]);
    expect([ring(t.choice('hp_potion')), ring(t.choice('mana_potion')), ring(t.choice('lantern'))]).toEqual([true, false, false]);
    t.tc.setSlots(['mana_potion', 'hp_potion'], qty, false);
    t.tc.setPotionCd(cd);
    expect([ring(t.btn(0)), ring(t.btn(1))]).toEqual([false, true]);
    t.tc.setSlots(['lantern', 'mana_potion'], qty, false);
    t.tc.setPotionCd(cd);
    expect([ring(t.btn(0)), ring(t.btn(1)), ring(t.choice('hp_potion'))]).toEqual([false, false, true]);
    expect(readFileSync('src/ui/styles.css', 'utf8')).toContain('.tb-pp.cooling::after');
  });
});

// K-260101-475
describe('TC-103V-2-1-5 · bảng đủ 5 món với số 0, 1, 99, 100', () => {
  it('đúng thứ tự, số đúng (> 99 ghi 99+), đánh dấu món đang gắn', () => {
    const t = ui();
    const stock = { hp_potion: 0, mana_potion: 1, lantern: 99, wind_boots: 100, bubble_shield: 1 };
    t.tc.setSlots(['hp_potion', 'lantern'], stock, false);
    t.tc.openPick(1);
    expect([...t.tc.pickBtns.keys()]).toEqual(['hp_potion', 'mana_potion', 'lantern', 'wind_boots', 'bubble_shield']);
    const badge = (id: string) => t.choice(id).querySelector('.tb-badge')!.textContent;
    expect([...t.tc.pickBtns.keys()].map((id) => badge(id as string))).toEqual(['0', '1', '99', '99+', '1']);
    expect([...t.tc.pickBtns.keys()].filter((id) => t.choice(id as string).classes.has('on'))).toEqual(['lantern']);
  });
});

describe('TC-103V-5-4-3 · lượt chờ và đổi ô', () => {
  it('uống máu rồi gỡ, chuyển ô, gắn lại: ô nào gắn máu cũng còn cùng số giây; món không chờ thì 0', () => {
    const disk = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v) });
    const cd = potionCooldowns(() => 25_000);
    cd.start('hp_potion', 0, 0);
    const t = ui();
    const left = (item: string) => (item === 'hp_potion' || item === 'mana_potion' ? cd.frac(item, 5000, 5000) * 25 : 0);
    const read = (i: 0 | 1, item: Parameters<typeof setSlot>[2]) => {
      setSlot('c475', i, item);
      const slots = getSlots('c475');
      t.tc.setSlots(slots, qty, false);
      t.tc.setPotionCd((k: 'hp_potion' | 'mana_potion') => cd.frac(k, 5000, 5000));
      return slots.map((it, n) => [it, left(it), t.btn(n).classes.has('cooling')]);
    };
    expect(read(0, 'hp_potion')).toEqual([['hp_potion', 20, true], ['mana_potion', 0, false]]);
    expect(read(0, 'bubble_shield')).toEqual([['bubble_shield', 0, false], ['mana_potion', 0, false]]);
    expect(read(1, 'hp_potion')).toEqual([['bubble_shield', 0, false], ['hp_potion', 20, true]]);
    expect(read(0, 'hp_potion')).toEqual([['hp_potion', 20, true], ['bubble_shield', 0, false]]);
    expect(read(1, 'lantern')).toEqual([['hp_potion', 20, true], ['lantern', 0, false]]);
    vi.unstubAllGlobals();
  });
});
