// #58 · AC-103G-58-1/3/5/6: 1,5 s, một lần trong ván, chỗ đặt thẻ, tên dài thu cỡ.
import { describe, expect, it, vi } from 'vitest';

vi.mock('../assets/AssetLoader', () => ({ frameSource: () => null }));
vi.mock('../config', () => ({ FONT_TITLE: 'f' }));

import { BOSS_CARD, BossCardGate, cardAnim, cardSpot, type CardInput, type CssRect } from './bossCard';
import { BossCardView } from './bossCardView';

const asleep = { alive: true, state: 'dormant' };
const awake = { alive: true, state: 'recover' };

describe('một lần trong ván', () => {
  it('hang: thẻ lúc ván bắt đầu chạy, boss thức sau đó không hiện lần hai', () => {
    const g = new BossCardGate();
    g.look(true, asleep);
    expect(g.take()).toBe(true);
    g.awake();
    expect(g.take()).toBe(false);
  });
  it('mê cung cốt truyện: thẻ lúc boss thức, một lần', () => {
    const g = new BossCardGate();
    g.look(false, asleep);
    expect(g.take()).toBe(false);
    g.awake();
    expect(g.take()).toBe(true);
    g.awake();
    expect(g.take()).toBe(false);
  });
  it('vào giữa ván / nối lại khi boss đã thức: không có thẻ, kể cả ở hang', () => {
    for (const hang of [true, false]) {
      const g = new BossCardGate();
      g.look(hang, awake);
      g.awake();
      expect(g.take()).toBe(false);
    }
  });
  it('ván không có boss: không thẻ', () => {
    const g = new BossCardGate();
    g.look(true, null);
    expect(g.take()).toBe(false);
  });
});

describe('đồng hồ 1,5 s', () => {
  it('vào 0,18 s trượt 24 px, đứng, mờ 0,18 s, tắt ở 1,5 s', () => {
    expect(cardAnim(0)).toEqual({ alpha: 0, dx: -24 });
    expect(cardAnim(180)).toEqual({ alpha: 1, dx: 0 });
    expect(cardAnim(1320)).toEqual({ alpha: 1, dx: 0 });
    expect(cardAnim(1410)!.alpha).toBeCloseTo(0.5);
    expect(cardAnim(1500)).toBeNull();
    expect(BOSS_CARD.inMs + BOSS_CARD.holdMs + BOSS_CARD.outMs).toBe(1500);
  });
});

// Hình học nút theo mẫu Heather (px CSS).
const joy = { x: 28, y: 250, w: 108, h: 108 };
const cluster = { x: 435, y: 150, w: 215, h: 210 };
const s667: CardInput = { w: 667, h: 375, safeB: 0, touch: { rest: joy, cluster, lefty: false }, grid: null };
const s932: CardInput = { w: 932, h: 430, safeB: 0, touch: { rest: { x: 30, y: 300, w: 112, h: 112 }, cluster: { x: 660, y: 200, w: 250, h: 215 }, lefty: false }, grid: null };
const inside = (s: ReturnType<typeof cardSpot>, r: CssRect) => s.x < r.x + r.w && s.x + s.w * s.scale > r.x && s.y < r.y + r.h && s.y + s.h * s.scale > r.y;

describe('chỗ đặt thẻ', () => {
  it('667 / 932: giữa khe cần ảo và cụm nút, không chạm nút, khung nhân vật', () => {
    for (const [i, w, h, bottom] of [[s667, 280, 80, 69], [s932, 320, 92, 74]] as const) {
      const s = cardSpot(i);
      expect([s.w, s.h, s.scale]).toEqual([w, h, 1]);
      expect(s.y + s.h).toBe(i.h - bottom);
      expect(inside(s, i.touch!.rest)).toBe(false);
      expect(inside(s, i.touch!.cluster)).toBe(false);
      expect(inside(s, { x: 12, y: 12, w: 320, h: 140 })).toBe(false);
    }
  });
  it('tay trái: khe lật bên', () => {
    const lefty = { rest: { x: 531, y: 250, w: 108, h: 108 }, cluster: { x: 17, y: 150, w: 215, h: 210 }, lefty: true };
    const s = cardSpot({ ...s667, touch: lefty });
    expect(inside(s, lefty.rest) || inside(s, lefty.cluster)).toBe(false);
  });
  it('khe hẹp (vùng an toàn lớn): thu cả thẻ cho vừa; vùng an toàn đáy đẩy thẻ lên', () => {
    const s = cardSpot({ ...s667, safeB: 21, touch: { rest: joy, cluster: { ...cluster, x: 400 }, lefty: false } });
    expect(s.scale).toBeCloseTo(252 / 280);
    expect(s.x).toBeGreaterThanOrEqual(136);
    expect(s.x + s.w * s.scale).toBeLessThanOrEqual(400);
    expect(s.y + s.h * s.scale).toBeCloseTo(375 - 69 - 21);
  });
  it('lưới 6 chân dung ở 667: 276×58 bên phải lưới, đáy cách 81; tay trái lật gương; 932 giữ thẻ thường', () => {
    const grid = { l: 121, r: 224 };
    const s = cardSpot({ ...s667, grid });
    expect([s.x, s.w, s.h, s.y + s.h, s.art, s.font]).toEqual([232, 276, 58, 294, 92, 22]);
    const l = cardSpot({ ...s667, touch: { ...s667.touch!, lefty: true }, grid: { l: 420, r: 523 } });
    expect(l.x + l.w).toBe(412);
    expect(cardSpot({ ...s932, grid }).h).toBe(92);
  });
  it('không có nút trên màn: giữa ngang, đáy ở 82 % chiều cao, cỡ 932', () => {
    const s = cardSpot({ w: 1280, h: 720, safeB: 0, touch: null, grid: null });
    expect([s.x, s.w, Math.round(s.y + s.h)]).toEqual([480, 320, 590]);
  });
});

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
describe('vẽ thẻ', () => {
  const draw = (name: string) => {
    const calls: string[] = [];
    let px = 0;
    const node = (extra: Record<string, unknown> = {}): any => {
      const o: any = new Proxy(extra, { get: (t, k) => (k in t ? (t as any)[k] : (..._a: unknown[]) => (calls.push(String(k)), o)) });
      return o;
    };
    // Phông giả: mỗi chữ rộng 0,6 cỡ, xuống dòng theo bề rộng.
    const text: any = node({ width: 0, setFontSize(n: number) { px = n; return text; }, getWrappedText: () => Array(Math.ceil((name.length * 0.6 * px) / 136)).fill('') });
    const box = node();
    const scene = { add: { graphics: () => node(), text: () => text, container: () => box } } as any;
    const v = new BossCardView(scene, { atlas: 'a', frame: 'f', name, color: 0 }, cardSpot(s667), 1, 2);
    return { v, calls, px: () => px };
  };
  it('tên ngắn giữ 24 px; tên dài nhất thu tới khi vừa 2 dòng; không nhận chạm', () => {
    expect(draw('Gấu Rêu').px()).toBe(24);
    const long = draw('Hình vọng Rồng Vành Nhật Thực · Rất khó');
    expect(long.px()).toBeLessThan(24);
    expect(long.px()).toBeGreaterThanOrEqual(12);
    expect(long.calls).not.toContain('setInteractive');
  });
  it('tự huỷ sau 1,5 s', () => {
    const { v, calls } = draw('Gấu Rêu');
    expect(v.step(1499, 1)).toBe(true);
    expect(v.step(1, 1)).toBe(false);
    expect(calls).toContain('destroy');
  });
});
