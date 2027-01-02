// K-260101-393: thẻ nhiệm vụ ở Làng khi thu gọn — tên cổng hiện trọn, tối đa 2 dòng, không «…».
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
import { villageObjective, villageObjectiveShort } from '../hudGoals';
import { HudScene } from './HudScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- HUD giả */
/** Chữ giả xuống hàng theo từ, `width` ký tự một dòng (thẻ 667×375 chứa khoảng 28). */
const fit = (full: string, short?: string, width = 28) => {
  const t = {
    text: '',
    setText(s: string) { this.text = s; return this; },
    getWrappedText() {
      const out: string[] = [''];
      for (const w of this.text.split(' ')) {
        const i = out.length - 1;
        if (out[i] && `${out[i]} ${w}`.length > width) out.push(w);
        else out[i] = out[i] ? `${out[i]} ${w}` : w;
      }
      return out;
    },
  };
  const h: any = Object.assign(Object.create(HudScene.prototype), { objective: t });
  h.setFoldedGoal(full, short);
  return t;
};

const regions = getContent().regions.filter((r) => r.levelRange);

describe('thẻ Làng khi thu gọn', () => {
  it('chữ ngắn chỉ bớt phần đầu của câu đang có', () => {
    for (const r of regions) {
      expect(villageObjectiveShort(r.name)).toBe(`Lối sáng tới cổng ${r.name}`);
      expect(villageObjective(r.name)!.toLowerCase().endsWith(villageObjectiveShort(r.name)!.toLowerCase())).toBe(true);
    }
    expect(villageObjectiveShort(undefined)).toBeUndefined();
  });
  it('cả 5 vùng: tên cổng hiện trọn, tối đa 2 dòng, không «…»', () => {
    expect(regions).toHaveLength(5);
    for (const r of regions) {
      const t = fit(villageObjective(r.name), villageObjectiveShort(r.name));
      expect(t.getWrappedText().length, r.name).toBeLessThanOrEqual(2);
      expect(t.getWrappedText().join(' '), r.name).toContain(r.name);
      expect(t.text, r.name).not.toContain('…');
    }
  });
  it('vừa 2 dòng thì giữ câu đầy đủ; ngoài Làng cắt như cũ', () => {
    expect(fit(villageObjective('Mỏ Pha Lê'), villageObjectiveShort('Mỏ Pha Lê')).text).toBe(villageObjective('Mỏ Pha Lê'));
    expect(fit('một hai ba bốn năm sáu bảy tám chín mười', undefined, 10).text).toMatch(/\n.*…$/);
  });
});
