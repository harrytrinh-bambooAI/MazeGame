// AC-103R-2-1 / 2-2 / 2-3 (thẻ P4): hệ quay quanh quái «đang chờ» 3 s, hình + tiếng riêng cho từng phản ứng, viền màu ghế hai bé, gộp, bản tĩnh; tắt công tắc thì y như cũ.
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

import { readFileSync } from 'node:fs';
import { getContent } from '@/content';
import { CombatFeel } from './CombatFeel';
import { ELEMENT_ICON } from './elementMarks';
import { ReactFx } from './reactFx';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const content = getContent();
const pairs = content.combat.reactions!.pairs;

function rig(o: { still?: boolean } = {}) {
  const made: any[] = [];
  const obj = (kind: string) => {
    const s: any = { kind, visible: true, x: 0, y: 0, alpha: 1, scale: 1, text: '', key: '', frame: 0, playing: false, color: 0 };
    for (const k of ['setOrigin', 'setResolution', 'setDepth', 'setPadding', 'setBackgroundColor', 'clear']) s[k] = () => s;
    s.lineStyle = (_w: number, c: number) => ((s.color = c), s);
    s.strokeEllipse = () => s;
    s.setVisible = (v: boolean) => ((s.visible = v), s);
    s.setPosition = (x: number, y: number) => ((s.x = x), (s.y = y), s);
    s.setAlpha = (a: number) => ((s.alpha = a), s);
    s.setScale = (v: number) => ((s.scale = v), s);
    s.setText = (v: string) => ((s.text = v), s);
    s.play = (k: string) => ((s.key = k), (s.playing = true), s);
    s.setFrame = (f: number) => ((s.frame = f), s);
    s.anims = { stop: () => (s.playing = false) };
    made.push(s);
    return s;
  };
  const scene = {
    add: { text: () => obj('text'), graphics: () => obj('ring'), sprite: () => obj('sprite') },
    anims: { exists: () => true, get: (k: string) => ({ frames: [0, 1, 2, 3, 4, 5].map((i) => ({ frame: i, textureKey: k })) }) },
  };
  let time = 0;
  const foes = new Map<number, { x: number; y: number }>();
  for (let uid = 1; uid <= 60; uid++) foes.set(uid, { x: uid * 10, y: 100 });
  const play = vi.fn();
  const host = { scene: scene as any, now: () => time, reduceMotion: () => !!o.still, sfx: () => ({ play }) as any, enemy: (uid: number) => foes.get(uid) ?? null, hero: (seat: number) => ({ x: seat * 100, y: 300 }), seatColor: (seat: number) => 1000 + seat };
  const fx = new ReactFx(host, content);
  const at = (t: number) => ((time = t), fx.frame());
  const shown = (kind: string) => made.filter((m) => m.kind === kind && m.visible);
  const react = (id: string, x: Partial<{ uid: number; seat: number; by: number; ext: true }> = {}) => fx.react({ type: 'react', id, uid: 1, x: 10, y: 100, seat: 0, by: 0, ...x });
  const cues = () => play.mock.calls.map((c) => c[0] as string);
  return { fx, made, foes, at, shown, react, cues };
}

describe('AC-103R-2-1 · quái đang chờ', () => {
  it('hình hệ quay quanh quái đúng 3 giây rồi tắt; hệ mới thay hệ cũ', () => {
    const r = rig();
    r.fx.mark(2, 'lua');
    r.at(0);
    const [m] = r.shown('text');
    expect(m.text).toBe(ELEMENT_ICON['lua']);
    const first = [m.x, m.y];
    r.at(300);
    expect([m.x, m.y]).not.toEqual(first);
    expect(Math.hypot(m.x - 20, (m.y - 70) * 2)).toBeLessThan(60);
    r.fx.mark(2, 'bang');
    r.at(300);
    expect(r.shown('text').map((t: any) => t.text)).toEqual([ELEMENT_ICON['bang']]);
    r.at(3299);
    expect(r.shown('text')).toHaveLength(1);
    r.at(3300);
    expect(r.shown('text')).toHaveLength(0);
  });

  it('quái mất (hạ / khuất) thì tắt ngay; trần số hình, không tạo thêm mỗi khung', () => {
    const r = rig();
    for (let uid = 1; uid <= 40; uid++) r.fx.mark(uid, 'set');
    r.at(1);
    const n = r.made.length;
    expect(n).toBeLessThanOrEqual(12);
    for (let t = 2; t < 200; t++) r.at(t);
    expect(r.made).toHaveLength(n);
    r.foes.clear();
    r.at(201);
    expect(r.shown('text')).toHaveLength(0);
  });
});

describe('AC-103R-2-2 · phản ứng nổ', () => {
  it('năm phản ứng + «Thuốc Lâu»: đúng clip của Dom, khung ghép + hai hình hệ, sáu tiếng khác nhau', () => {
    const r = rig();
    const icons: string[] = [];
    const clips: string[] = [];
    pairs.forEach((p, i) => {
      r.at(i * 2000);
      r.react(p.id);
      r.at(i * 2000 + 100);
      icons.push(r.shown('text').map((t: any) => t.text).join(''));
      expect(r.shown('text').map((t: any) => [t.x, t.y])).toEqual([[-14, 4], [34, 4]]);
      clips.push(...r.shown('sprite').map((s: any) => s.key));
    });
    expect(icons).toEqual(pairs.map((p) => p.els.map((e) => ELEMENT_ICON[e]).join('')));
    expect(clips.filter((c) => c === 'fx_react.pair_frame.side')).toHaveLength(5);
    expect(clips.filter((c) => c !== 'fx_react.pair_frame.side')).toEqual(['r1_steam', 'r2_fire_spin', 'r3_chain', 'r4_shadow_wolf', 'r5_bubbles'].map((n) => `fx_react.${n}.side`));
    expect(new Set(r.cues()).size).toBe(5);
    r.at(20000);
    r.react('R1', { ext: true });
    r.at(20100);
    expect(r.shown('sprite').map((s: any) => s.key).sort()).toEqual(['fx_react.pair_frame_long.side', 'fx_react.r1_steam.side']);
    expect(r.shown('text').map((t: any) => t.text).join('')).toBe(icons[0]);
    expect(r.cues().slice(-2)).toEqual(['react1', 'react6']);
    for (const t of icons) expect(t).not.toMatch(/[0-9A-Za-zÀ-ỹ⬆]/);
  });

  it('tâm khung 128 đặt đúng chỗ: hiệu ứng cao hơn quái 24, khung ghép 96 (neo atlas 64,112)', () => {
    const r = rig();
    r.react('R2');
    const at = (key: string) => r.made.find((o) => o.key === key);
    expect(at('fx_react.r2_fire_spin.side').y).toBeCloseTo(100 - 24 + 57.6);
    expect(at('fx_react.pair_frame.side').y).toBeCloseTo(100 - 96 + 57.6);
  });

  it('atlas fx_react thuộc bó `core` (nạp ở mọi màn) và đủ bảy clip', () => {
    const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8'));
    expect(manifest.bundles.core).toContain('fx_react');
    const all = JSON.stringify(manifest.clips);
    for (const n of ['r1_steam', 'r2_fire_spin', 'r3_chain', 'r4_shadow_wolf', 'r5_bubbles', 'pair_frame', 'pair_frame_long']) expect(all).toContain(`fx_react.${n}.side`);
  });

  it('hai hình hệ hiện to 0,8 giây rồi tắt', () => {
    const r = rig();
    r.react('R2');
    r.at(799);
    expect(r.shown('text')).toHaveLength(2);
    r.at(800);
    expect(r.shown('text')).toHaveLength(0);
    expect(r.shown('sprite')).toHaveLength(0);
  });

  it('hai bé ghép: viền màu ghế quanh cả hai + tiếng cổ vũ; một bé tự ghép thì không', () => {
    const r = rig();
    r.react('R1', { seat: 1, by: 1 });
    expect(r.shown('ring')).toHaveLength(0);
    r.at(2000);
    r.react('R1', { seat: 2, by: 0 });
    r.at(2001);
    expect(r.shown('ring').map((g: any) => [g.color, g.x]).sort()).toEqual([[1000, 0], [1002, 200]]);
    expect(r.cues().filter((c) => c === 'sparkle')).toHaveLength(1);
    r.at(3000);
    expect(r.shown('ring')).toHaveLength(0);
  });

  it('quá 6 phản ứng trong 1 giây thì gộp (không vẽ, không kêu thêm); trần số vật', () => {
    const r = rig();
    for (let i = 0; i < 40; i++) {
      r.at(i * 20);
      r.react('R3', { seat: 1, by: 0 });
    }
    expect(r.cues().filter((c) => c === 'react3')).toHaveLength(6);
    expect(r.made.filter((m) => m.kind === 'text')).toHaveLength(12);
    expect(r.made.filter((m) => m.kind === 'sprite').length).toBeLessThanOrEqual(12);
    expect(r.made.filter((m) => m.kind === 'ring')).toHaveLength(2);
    r.at(1200);
    r.react('R3');
    expect(r.cues().filter((c) => c === 'react3')).toHaveLength(7);
  });
});

describe('AC-103R-2-3 · giảm chuyển động', () => {
  it('hình tĩnh hiện rồi mờ: không xoay, không phóng, clip đứng yên; ≤ 3 lần mỗi giây', () => {
    const r = rig({ still: true });
    r.fx.mark(3, 'am');
    r.at(0);
    const m = r.shown('text')[0];
    const first = [m.x, m.y];
    r.at(700);
    expect([m.x, m.y]).toEqual(first);
    for (let i = 0; i < 10; i++) r.react('R4', { uid: 99 });
    expect(r.cues().filter((c) => c === 'react4')).toHaveLength(3);
    const badge = r.made.filter((o) => o.kind === 'text').at(-1);
    const sprite = r.made.find((o) => o.key === 'fx_react.r4_shadow_wolf.side');
    expect(sprite.playing).toBe(false);
    expect(sprite.frame).toBe(3);
    r.at(720);
    expect(badge.scale).toBe(1);
    r.at(1400);
    expect(badge.alpha).toBeGreaterThan(0);
    expect(badge.alpha).toBeLessThan(1);
  });
});

describe('nối vào CombatFeel', () => {
  const feel = (reactions: boolean) => {
    const number = vi.fn();
    const onMyHit = vi.fn();
    const mark = vi.fn();
    const react = vi.fn();
    const world = { time: 0, reactions, level: { regionId: 'forest' }, enemies: [], elementMul: () => 1 };
    const self: any = Object.assign(Object.create(CombatFeel.prototype), {
      j: content.juice,
      h: { world: () => world, fx: () => ({ number, debris() {} }), sfx: () => ({ play() {} }), reduceMotion: () => false, enemyView: () => undefined },
      onMyHit,
      debrisColor: () => 0,
      reactFx: () => (world.reactions ? { mark, react } : null),
    });
    const hit = (extra: Record<string, unknown>) => self.onEvent({ type: 'enemyHit', uid: 1, damage: 7, x: 0, y: 0, killed: false, ...extra }, true, { pos: { x: 0, y: 0 } });
    return { self, hit, number, onMyHit, mark, react };
  };

  it('đòn có hệ đặt hình «đang chờ»; số của phản ứng ẩn, không tính là đòn của bé', () => {
    const f = feel(true);
    f.hit({ el: 'lua' });
    expect(f.mark).toHaveBeenCalledWith(1, 'lua');
    f.number.mockClear();
    f.onMyHit.mockClear();
    f.hit({ rx: true });
    expect(f.number).not.toHaveBeenCalled();
    expect(f.onMyHit).not.toHaveBeenCalled();
    f.self.onEvent({ type: 'react', id: 'R1', uid: 1, x: 0, y: 0, seat: 0, by: 1 }, true, {});
    expect(f.react).toHaveBeenCalledTimes(1);
  });

  it('tắt công tắc phản ứng: không tạo ReactFx, số như cũ', () => {
    const f = feel(false);
    const proto: any = Object.assign(Object.create(CombatFeel.prototype), { h: { world: () => ({ reactions: false, elements: true }), scene: {} }, rfx: null });
    expect(proto.reactFx()).toBeNull();
    f.hit({ el: 'lua' });
    expect(f.mark).not.toHaveBeenCalled();
    expect(f.number).toHaveBeenCalledTimes(1);
  });
});
