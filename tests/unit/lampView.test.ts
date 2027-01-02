// US-102 «Giữ Đèn» (thẻ Đ6): hình trong ván, vẽ từ ảnh chụp cơ chế GIẢ.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
});
vi.mock('phaser', () => ({ default: {}, __esModule: true }));

import { getContent } from '@/content';
import { createHoldView, holdLayout, holdQueue, holdRoute, type HoldSnap } from '@/game/view/mech/hold';
import { holdDoor, holdLayoutOf, holdLevel, holdNumbers } from '@/sim/holdMap';

const content = getContent();
const ID = 'hold:lamp:forest:1';
const layout = holdLayout(holdLayoutOf(ID), 'lamp');
const T = 64;

type Obj = { x: number; y: number; alive: boolean; ops: unknown[][]; [k: string]: unknown };
function fakeScene(reduce = false) {
  const objs: Obj[] = [];
  const make = (init: Record<string, unknown>): Obj => {
    const o: Obj = { x: 0, y: 0, alive: true, visible: true, ops: [], ...init };
    const p: Obj = new Proxy(o, {
      get: (t, k: string) => k in t ? t[k] : (...a: unknown[]) => {
        t.ops.push([k, ...a]);
        if (k === 'clear') t.ops = [];
        if (k === 'setPosition') [t.x, t.y] = a as [number, number];
        if (k === 'setFrame') t['frame'] = a[0];
        if (k === 'setVisible') t['visible'] = a[0];
        if (k === 'setAngle') t['angle'] = a[0];
        if (k === 'setName') t['name'] = a[0];
        if (k === 'destroy') t.alive = false;
        return p;
      },
    });
    objs.push(p);
    return p;
  };
  const atlases = ['tiles_forest', 'props_hold', 'creep_soi_thep', 'creep_bo_phao', 'creep_te_te', 'icons_ui'].map((key) => ({ key }));
  const scene = {
    add: {
      graphics: () => make({ kind: 'graphics' }),
      image: (x: number, y: number, key: string, frame: string) => make({ kind: 'image', x, y, key, frame }),
      text: (x: number, y: number, text: string) => make({ kind: 'text', x, y, text }),
    },
    cache: { json: { get: () => ({ atlases }) } },
    textures: { exists: () => true, get: () => ({ has: () => true }) },
    app: { store: { get: () => ({ settings: { reduceMotion: reduce } }) } },
  };
  const live = () => objs.filter((o) => o.alive);
  return { scene, live, frames: (prefix: string) => live().filter((o) => typeof o['frame'] === 'string' && (o['frame'] as string).startsWith(prefix)), named: (n: string) => live().filter((o) => o['name'] === n) };
}

const snapOf = (s: Partial<HoldSnap> = {}): HoldSnap => ({ ph: 'prep', wave: 0, round: 1, hp: 100, size: 3, sent: 0, counted: [false, false, false], slots: [], ...s });
const hero = (seat: number, tx: number, ty: number) => ({ seat, removed: false, pos: { x: (tx + 0.5) * T, y: (ty + 0.5) * T } });
function view(snap: HoldSnap, o: { reduce?: boolean; heroes?: unknown[]; enemies?: unknown[] } = {}) {
  const f = fakeScene(o.reduce);
  const world = { content, level: holdLevel(ID, 'forest', 1), heroes: o.heroes ?? [], enemies: o.enemies ?? [] };
  const v = createHoldView(f.scene as never, world as never, snap, layout);
  let now = 1000;
  const step = (at = (now += 50)) => (v.update(0, at), v.state!() as { stage: string; pulse: boolean; queue: { door: number; n: number }[] });
  return { ...f, v, step };
}

describe('bố cục Đèn', () => {
  it('hai cửa, một vòng sáng, hai đường dài bằng nhau tới sát Đèn', () => {
    expect(layout.zones.map((z) => z.role)).toEqual(['ring']);
    const [a, b] = [holdRoute(layout, 0), holdRoute(layout, 1)];
    expect(a.length).toBeGreaterThan(10);
    expect(b.length).toBe(a.length);
  });
});

describe('Đèn ba mức', () => {
  it('một hình Đèn, chân ở đáy ô dưới, đổi khung theo máu; không có mảnh cổng', () => {
    const snap = snapOf({ ph: 'wave' });
    const t = view(snap, { reduce: true }); // không rung để so đúng chỗ
    for (const [hp, stage] of [[100, 'whole'], [50, 'cracked'], [12, 'breaking']] as const) {
      snap.hp = hp;
      expect(t.step(9000 + hp * 1000).stage).toBe(stage);
      const lamps = t.frames('lamp_').filter((o) => o['name'] !== 'lamp-flash');
      expect(lamps).toHaveLength(1);
      expect(lamps[0]).toMatchObject({ frame: `lamp_${stage}`, x: 15 * T, y: 11 * T });
      expect(lamps[0]!.ops).toContainEqual(['setOrigin', 0.5, 1]);
    }
    expect(t.frames('gate_')).toHaveLength(0);
  });
  it('quầng sáng: sáng rộng, mờ nhỏ, tối không có', () => {
    const snap = snapOf({ ph: 'wave' });
    const t = view(snap);
    const widest = () => Math.max(0, ...t.named('lamp-glow')[0]!.ops.filter((o) => o[0] === 'fillCircle').map((o) => o[3] as number));
    t.step();
    const bright = widest();
    snap.hp = 50;
    t.step(5000);
    const dim = widest();
    snap.hp = 10;
    t.step(9000);
    expect(bright).toBeGreaterThan(2 * T);
    expect(dim).toBeLessThan(1.5 * T);
    expect(dim).toBeGreaterThan(0);
    expect(widest()).toBe(0);
  });
  it('bị đánh thì rung chớp; giảm chuyển động thì đứng yên', () => {
    for (const reduce of [false, true]) {
      const snap = snapOf({ ph: 'wave' });
      const t = view(snap, { reduce });
      t.step(1000);
      snap.hp = 90;
      expect(t.step(5000).pulse).toBe(!reduce);
      const lamp = t.frames('lamp_').find((o) => o['name'] !== 'lamp-flash')!;
      expect(lamp.x === 15 * T).toBe(reduce);
      expect(t.named('lamp-flash')[0]!['visible']).toBe(!reduce);
    }
  });
});

describe('quái chờ ở đúng cửa', () => {
  const numbers = holdNumbers(content, 'lamp');
  it('theo bảng phía của cỡ đội, cùng luật với lõi', () => {
    for (const size of [1, 2, 3])
      for (let wave = 0; wave <= numbers.waves[String(size)]!.length; wave++) {
        const doors = new Set(holdQueue(content, 'forest', snapOf({ size, wave }), 2, 'lamp').map((w) => w.door));
        const groups = numbers.waves[String(size)]![wave] ? numbers.groupsPerWave[wave]! : 1;
        const want = new Set(Array.from({ length: groups }, (_, k) => holdDoor(numbers, size, wave, k, 2)));
        expect(doors, `${size} bé đợt ${wave}`).toEqual(want);
      }
  });
  it('cửa B xếp thêm cột về phía trong map (sang trái), hình cửa lật lại', () => {
    const t = view(snapOf({ size: 1, wave: 1 })); // một bé đợt 2: cửa B
    t.step();
    const slots = t.frames('queue_slot');
    expect(slots.length).toBeGreaterThan(0);
    for (const s of slots) expect(s.x).toBeLessThanOrEqual(28.5 * T);
    for (const s of slots) expect(s.x).toBeGreaterThan(20 * T);
    const doorArt = t.frames('door_');
    expect(doorArt.filter((o) => o.ops.some((p) => p[0] === 'setFlipX'))).toHaveLength(3);
    // khung đầu / cuối của cửa xếp từ trên xuống ở cả hai cửa
    for (const x of [1.5 * T, 28.5 * T]) expect(doorArt.filter((o) => o.x === x).sort((a, b) => a.y - b.y).map((o) => o['frame'])).toEqual(['door_0', 'door_1', 'door_2']);
  });
});

describe('vòng sáng', () => {
  const ring = (t: ReturnType<typeof view>, state: 'off' | 'on') => t.frames(`ring_${state}_`);
  it('chỉ hiện lúc chuẩn bị: 4 góc, 16 cạnh, mỗi bé một ô tròn; đủ bé thì liền', () => {
    const snap = snapOf();
    const heroes = [hero(0, 12, 8), hero(1, 11, 8)];
    const t = view(snap, { heroes });
    t.step();
    expect(ring(t, 'off').filter((o) => o['frame'] === 'ring_off_corner').map((o) => o['angle']).sort()).toEqual([0, 180, 270, 90].sort());
    expect(ring(t, 'off')).toHaveLength(20);
    expect(t.named('ring-slot')).toHaveLength(2);
    expect(t.named('portrait')).toHaveLength(0);
    snap.counted = [true, false, false];
    t.step();
    expect(t.named('portrait')).toHaveLength(1);
    expect(ring(t, 'off')).toHaveLength(20);
    heroes[1]!.pos = { x: 12.5 * T, y: 9.5 * T };
    snap.counted = [true, true, false];
    t.step();
    expect(ring(t, 'on')).toHaveLength(20);
    expect(ring(t, 'off')).toHaveLength(0);
    snap.ph = 'wave';
    t.step();
    expect([...ring(t, 'on'), ...ring(t, 'off'), ...t.named('ring-slot'), ...t.named('portrait')]).toHaveLength(0);
  });
  it('bé đã rời thì bỏ ô', () => {
    const heroes = [hero(0, 11, 8), { ...hero(1, 11, 8), removed: true }];
    const t = view(snapOf(), { heroes });
    t.step();
    expect(t.named('ring-slot')).toHaveLength(1);
  });
});

describe('dấu trúng ở mép Đèn gần con quái', () => {
  it.each([
    ['trái', 13.5, 9.5, 14 * T, 9.5 * T],
    ['phải', 16.5, 10.5, 16 * T, 10.5 * T],
    ['trên', 14.5, 8.5, 14.5 * T, 9 * T],
    ['dưới', 15.5, 11.5, 15.5 * T, 11 * T],
  ])('quái bên %s', (_side, tx, ty, x, y) => {
    const e = { uid: 7, alive: true, def: { role: 'melee' }, pos: { x: tx * T, y: ty * T } };
    const t = view(snapOf({ ph: 'wave', slots: [7] }), { enemies: [e] });
    t.v.onEvent!({ type: 'enemyAttack', uid: 7 } as never);
    t.step();
    expect(t.named('gate-hit')[0]).toMatchObject({ x, y });
  });
});
