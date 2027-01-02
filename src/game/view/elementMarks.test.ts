// AC-103E-2-1 / 2-4 (thẻ E3): vòng màu dưới chân + hình hệ; 10 hệ khác cả hình lẫn màu; đứng yên; tắt công tắc thì không thêm gì.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
  g['screen'] ??= { width: 932, height: 430 };
  g['addEventListener'] ??= () => {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});

import { getContent } from '@/content';
import { EnemyView } from './ActorView';
import { ELEMENT_ICON, elementMark, type ElementMark } from './elementMarks';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const content = getContent();
const all = content.combat.elements!.cycles.flat();
const markOf = (element: string | undefined, elements = true) => elementMark({ elements, content }, { def: { element } });

describe('bảng hình hệ', () => {
  it('10 hệ đánh: mỗi hệ một hình và một màu riêng; Y dược không có', () => {
    const marks = all.map((el) => markOf(el)!);
    expect(marks).toHaveLength(10);
    expect(new Set(marks.map((m) => m.icon)).size).toBe(10);
    expect(new Set(marks.map((m) => m.color.toLowerCase())).size).toBe(10);
    expect(Object.keys(ELEMENT_ICON).sort()).toEqual([...all].sort());
    expect(markOf('yduoc')).toBeNull();
  });

  it('quái trong dữ liệu đều có dấu khi bật; ván tắt hệ hoặc không hệ thì không', () => {
    const enemies = [...content.enemies.values()];
    expect(enemies).toHaveLength(22);
    for (const def of enemies) {
      expect(markOf(def.element)).not.toBeNull();
      expect(markOf(def.element, false)).toBeNull();
    }
    expect(markOf(undefined)).toBeNull();
  });
});

describe('dấu trên quái 2D', () => {
  const view = () => {
    const made: any[] = [];
    const obj = () => {
      const o: any = { visible: true, x: 0, y: 0, depth: 0, calls: [] as string[] };
      for (const k of ['lineStyle', 'strokeEllipse', 'setOrigin', 'setResolution', 'destroy']) o[k] = () => (o.calls.push(k), o);
      o.setDepth = (d: number) => ((o.depth = d), o);
      o.setVisible = (v: boolean) => ((o.visible = v), o);
      o.setPosition = (x: number, y: number) => ((o.x = x), (o.y = y), o);
      made.push(o);
      return o;
    };
    const tweens = { add: vi.fn() };
    const v: any = Object.assign(Object.create(EnemyView.prototype), { scene: { add: { graphics: obj, text: obj }, tweens }, sprite: { x: 100, y: 200, depth: 300 }, atlas: 'a', elRing: null, elIcon: null });
    return { v, made, tweens };
  };
  const enemy = { radius: 20 };

  it('tắt hệ: không tạo vật gì', () => {
    const { v, made } = view();
    v.updateElement(enemy, null);
    expect(made).toHaveLength(0);
  });

  it('bật hệ: một vòng dưới chân (dưới hình quái) + một hình cạnh thanh máu; đứng yên; tắt giữa ván thì ẩn', () => {
    const { v, made, tweens } = view();
    const mark = markOf('lua') as ElementMark;
    v.updateElement(enemy, mark);
    v.updateElement(enemy, mark);
    const [ring, icon] = made;
    expect(made).toHaveLength(2);
    expect([ring.x, ring.y, icon.x, icon.y]).toEqual([100, 194, 67, 114]);
    expect(ring.depth).toBeLessThan(v.sprite.depth);
    expect(tweens.add).not.toHaveBeenCalled(); // giảm chuyển động: vốn đã không có gì nảy
    v.updateElement(enemy, null);
    expect([ring.visible, icon.visible]).toEqual([false, false]);
  });
});
