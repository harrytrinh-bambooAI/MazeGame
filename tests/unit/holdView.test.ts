// C11 (K-260101-91): hình trong ván của «Giữ Cổng», vẽ từ ảnh chụp cơ chế GIẢ (luật ở C3/C4 chưa có).
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
});
vi.mock('phaser', () => ({ default: {}, __esModule: true }));

import { getContent } from '@/content';
import { createMechViews } from '@/game/view/mech';
import { createHoldView, gateStage, holdLayout, holdQueue, holdRoute, type HoldLayout, type HoldSnap } from '@/game/view/mech/hold';
import { HOLD_LAYOUT, holdLevel, holdWave } from '@/sim/holdMap';

const content = getContent();
const layout = holdLayout(HOLD_LAYOUT);
const ORANGE = (c: number) => { const r = c >> 16, g = (c >> 8) & 255, b = c & 255; return r > 200 && g > 80 && g < 190 && b < 90; };

interface Obj { kind: string; ops: [string, ...unknown[]][]; x: number; y: number; visible: boolean; alive: boolean; [k: string]: unknown }

function fakeScene(opts: { reduce?: boolean } = {}) {
  const objs: Obj[] = [];
  const sounds: string[] = [];
  const make = (kind: string, init: Record<string, unknown> = {}): Obj => {
    const o: Obj = { kind, ops: [], x: 0, y: 0, visible: true, alive: true, ...init };
    const p: Obj = new Proxy(o, {
      get: (t, k: string) => k in t ? t[k] : (...args: unknown[]) => {
        t.ops.push([k, ...args]);
        if (k === 'clear') t.ops = [];
        if (k === 'setPosition') [t.x, t.y] = args as [number, number];
        if (k === 'setVisible') t.visible = args[0] as boolean;
        if (k === 'destroy') t.alive = false;
        if (k === 'setName') t['name'] = args[0];
        return p;
      },
    });
    objs.push(p);
    return p;
  };
  const scene = {
    add: {
      graphics: () => make('graphics'),
      image: (x: number, y: number, key: string, frame: string) => make('image', { x, y, key, frame }),
      text: (x: number, y: number, text: string) => make('text', { x, y, text }),
    },
    cache: { json: { get: () => ({ atlases: ['tiles_forest', 'creep_soi_thep', 'creep_bo_phao', 'creep_te_te'].map((key) => ({ key })) }) } },
    textures: { exists: () => true, get: () => ({ has: () => true }) },
    app: { store: { get: () => ({ settings: { reduceMotion: !!opts.reduce } }) }, character: { classId: 'mage', gender: 'female' } },
    mySeat: 0,
    sfx: new Proxy({}, { get: (_t, k: string) => () => sounds.push(k) }),
  };
  const live = () => objs.filter((o) => o.alive && o.visible);
  return { scene: scene as never, objs, sounds, live };
}

const snap = (o: Partial<HoldSnap> = {}): HoldSnap => ({ ph: 'prep', wave: 0, round: 1, hp: 100, size: 1, sent: 0, counted: [false, false, false], ...o });
const world = (heroes: { tx: number; ty: number }[] = []) => ({
  content,
  level: holdLevel('hold:gate:forest:1', 'forest', 1),
  heroes: heroes.map((c) => ({ pos: { x: (c.tx + 0.5) * 64, y: (c.ty + 0.5) * 64 } })),
}) as never;

function mount(s: HoldSnap, opts: { reduce?: boolean; heroes?: { tx: number; ty: number }[]; layout?: HoldLayout } = {}) {
  const f = fakeScene(opts);
  const view = createHoldView(f.scene, world(opts.heroes), s, opts.layout ?? layout);
  view.update(0, 1000);
  const state = () => view.state!() as { stage: string; lit: string[]; queue: { door: number; enemy: string; n: number }[]; pulse: boolean };
  const drawn = (tag: string) => f.objs.find((o) => o['name'] === tag)!;
  return { ...f, view, state, drawn };
}

describe('cổng ba mức', () => {
  it('ngưỡng BALANCE 2.1: lành > 60, nứt 31–60, sắp vỡ ≤ 30', () => {
    expect([100, 61, 60, 31, 30, 1, 0].map(gateStage)).toEqual(['whole', 'whole', 'cracked', 'cracked', 'breaking', 'breaking', 'breaking']);
  });

  it('ba mức khác nhau bằng HÌNH, không chỉ bằng màu (ảnh xám vẫn đọc được)', () => {
    const shape = (hp: number) => mount(snap({ hp })).drawn('gate-marks').ops.map((p) => p[0]);
    const count = (ops: string[], name: string) => ops.filter((o) => o === name).length;
    const [a, b, c] = [shape(100), shape(50), shape(10)];
    expect(count(a, 'strokePath')).toBe(0); // lành: không vết nứt
    expect(count(b, 'strokePath')).toBeGreaterThan(0);
    expect(count(c, 'strokePath')).toBeGreaterThan(count(b, 'strokePath'));
    expect(count(a, 'fillTriangle')).toBe(0);
    expect(count(c, 'fillTriangle')).toBeGreaterThan(0); // sắp vỡ: mẻ mất từng mảng
  });

  it('dùng khung cửa có sẵn trong atlas cho từng ô cổng', () => {
    const t = mount(snap());
    expect(t.live().filter((o) => o['frame'] === 'door_locked')).toHaveLength(HOLD_LAYOUT.gate.length);
  });
});

describe('cổng bị đánh', () => {
  const hit = (reduce: boolean) => {
    const s = snap({ ph: 'wave', hp: 100 });
    const t = mount(s, { reduce });
    const seen: { pulse: boolean; x: number }[] = [];
    for (let now = 1100; now <= 3000; now += 50) {
      s.hp -= 1; // bị đánh liên tục
      t.view.update(0, now);
      seen.push({ pulse: t.state().pulse, x: t.drawn('gate-marks').x });
    }
    return seen;
  };

  it('chớp và rung, tối đa 3 lần mỗi giây', () => {
    const seen = hit(false);
    const starts = seen.filter((f, i) => f.pulse && !seen[i - 1]?.pulse).length;
    expect(starts).toBeGreaterThan(0);
    expect(starts).toBeLessThanOrEqual(6); // 2 giây
    expect(seen.some((f) => f.x !== 0)).toBe(true);
  });

  it('giảm chuyển động: không rung, không chớp', () => {
    const seen = hit(true);
    expect(seen.some((f) => f.pulse || f.x !== 0)).toBe(false);
  });
});

describe('đường quái đi', () => {
  it('từ mỗi cửa tới sát cổng, từng ô kề nhau, đi giữa đường', () => {
    const route = holdRoute(layout, 0);
    const key = (c: { tx: number; ty: number }) => `${c.tx},${c.ty}`;
    const walk = new Set([...layout.road, ...layout.goals].map(key));
    expect(key(route[0]!)).toBe('1,3');
    expect(HOLD_LAYOUT.stands.map(key)).toContain(key(route.at(-1)!));
    expect(route.every((c) => walk.has(key(c)))).toBe(true);
    expect(route.slice(1).every((c, i) => Math.abs(c.tx - route[i]!.tx) + Math.abs(c.ty - route[i]!.ty) === 1)).toBe(true);
    expect(route.map(key)).toContain('7,5'); // giữa nhánh đi xuống, không men mép
  });

  it('vẽ mũi chỉ đường trước khi quái ra', () => {
    expect(mount(snap()).drawn('road-arrows').ops.filter((p) => p[0] === 'strokePath').length).toBeGreaterThan(6);
  });
});

describe('ô đứng của từng vai', () => {
  it('chỉ sáng kèm chân dung khi bé ĐÃ ĐƯỢC TÍNH và đứng trong ô', () => {
    const heroes = [{ tx: 13, ty: 7 }, { tx: 14, ty: 4 }];
    const t = mount(snap({ counted: [true, false] }), { heroes });
    expect(t.state().lit).toEqual(['shield']);
    expect(t.live().filter((o) => o['key'] === 'icons_portraits' || o['name'] === 'portrait')).toHaveLength(1);
  });

  it('đang đợt thì không ô nào sáng', () => {
    expect(mount(snap({ ph: 'wave', counted: [true] }), { heroes: [{ tx: 13, ty: 7 }] }).state().lit).toEqual([]);
  });

  it('nhận hình vùng bất kỳ và nhiều cửa (Giữ Đèn)', () => {
    const ring: HoldLayout = {
      ...layout,
      doors: [layout.doors[0]!, [{ tx: 1, ty: 8 }]],
      road: [...layout.road, ...[1, 2, 3, 4, 5].map((tx) => ({ tx, ty: 8 }))],
      zones: [{ role: 'ring', cells: [{ tx: 12, ty: 3 }, { tx: 13, ty: 4 }, { tx: 15, ty: 12 }] }],
    };
    const t = mount(snap({ size: 3, counted: [true] }), { layout: ring, heroes: [{ tx: 15, ty: 12 }] });
    expect(t.state().lit).toEqual(['ring']);
    expect(new Set(t.state().queue.map((q) => q.door))).toEqual(new Set([0, 1]));
    expect(holdRoute(ring, 1).length).toBeGreaterThan(5);
  });
});

describe('quái chờ ra', () => {
  const total = (q: { n: number }[]) => q.reduce((a, b) => a + b.n, 0);
  const all = holdWave(content, 'forest', 3, 2);

  it('chuẩn bị: cả đợt sắp tới; đang đợt: chỉ các nhóm chưa ra; ra hết thì không còn', () => {
    const q = (s: HoldSnap) => holdQueue(content, 'forest', s, 1);
    expect(total(q(snap({ size: 3, wave: 2 })))).toBe(all.flat().length);
    expect(total(q(snap({ size: 3, wave: 2, ph: 'wave', sent: 1 })))).toBe(all.slice(1).flat().length);
    expect(q(snap({ size: 3, wave: 2, ph: 'wave', sent: all.length }))).toEqual([]);
    for (const ph of ['boss', 'won', 'lost'] as const) expect(q(snap({ ph }))).toEqual([]);
    expect(q(snap({ wave: 99 }))).toEqual([]); // trước boss: không có bảng đợt
  });

  it('hiện hình quái có sẵn kèm số con ở cửa', () => {
    const t = mount(snap({ size: 3, wave: 2 }));
    expect(t.live().filter((o) => String(o['key']).startsWith('creep_'))).toHaveLength(3);
    expect(t.live().filter((o) => String(o['text']).startsWith('×')).map((o) => o['text'])).toContain('×8');
  });
});

describe('tiếng', () => {
  it('chỉ phát khi đổi, dùng tiếng sẵn có; vào giữa ván không phát dồn', () => {
    const s = snap({ hp: 70 });
    const t = mount(s);
    expect(t.sounds).toEqual([]);
    const step = (o: Partial<HoldSnap>, now: number) => (Object.assign(s, o), t.view.update(0, now), t.sounds.splice(0));
    expect(step({ ph: 'wave' }, 2000)).toEqual(['bell']);
    expect(step({ hp: 69 }, 2100)).toEqual(['clang']);
    expect(step({ hp: 68 }, 2200)).toEqual([]); // không lặp mỗi nhịp
    expect(step({ hp: 30 }, 4000)).toEqual(['clang', 'locked']);
    expect(step({ ph: 'won' }, 5000)).toEqual(['win']);
    expect(step({ round: 2, ph: 'prep', hp: 100 }, 6000)).toEqual([]);
    expect(step({ ph: 'lost', hp: 0 }, 9000)).toContain('locked');
  });
});

describe('luật chung', () => {
  it('không dùng màu cam (cam chỉ cho báo nguy của quái)', () => {
    for (const hp of [100, 50, 10]) {
      const t = mount(snap({ hp, size: 3, counted: [true] }), { heroes: [{ tx: 13, ty: 7 }] });
      const colors = t.objs.flatMap((o) => o.ops.filter((p) => /Style$|^setTint$/.test(p[0])).map((p) => p[p[0] === 'lineStyle' ? 2 : 1] as number));
      expect(colors.filter(ORANGE)).toEqual([]);
    }
  });

  it('chưa có module luật `hold` thì bé không thấy gì', () => {
    const f = fakeScene();
    expect(createMechViews(f.scene, { mechs: [] } as never)).toEqual([]);
    expect(f.objs).toEqual([]);
  });
});
