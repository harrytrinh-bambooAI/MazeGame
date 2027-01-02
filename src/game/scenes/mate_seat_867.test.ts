// K-251231-867: ghế dồn lại thì chân dung HUD theo đúng bé; tải hỏng hỏi lại 2 lần; pet của bạn vào giữa ván được vẽ.
import { readFileSync } from 'node:fs';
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
vi.mock('@/game/view/ActorView', async (o) => ({ ...(await o<object>()), PetView: class { constructor(_s: unknown, readonly pet: { ownerSeat: number; kind: string }) {} update() {} } }));

import { HudScene } from './HudScene';
import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const manifest = JSON.parse(readFileSync(process.cwd() + '/public/assets/manifest.json', 'utf8'));
const chain = (): any => new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : function (this: any) { return this; }) });

describe('chân dung HUD theo đúng bé đang ngồi ghế', () => {
  const img = (key: string, frame: string) => ({ texture: { key }, frame: { name: frame }, dead: false, setPosition() { return this; }, setAlpha() { return this; }, setVisible() { return this; }, setDisplaySize() { return this; }, destroy() { this.dead = true; } });
  const hud = (profiles: any[], members: any[]) => Object.assign(Object.create(HudScene.prototype), {
    app: { store: { get: () => ({ settings: {} }) } }, time: { now: 0 }, W: 932, H: 430, canvasRect: { width: 932, height: 430 },
    add: { image: (_x: number, _y: number, k: string, f: string) => img(k, f) },
    portraitSrc: (c: string, s: string) => ({ key: 'p', frame: `${c}_${s}` }),
    maze: { party: { lookParty: [], info: { party: profiles.map((_, i) => i), profiles }, session: { room: { me: 0, members } } }, world: { time: 0, heroes: profiles.map(() => ({ hp: 1, maxHp: 1, skills: {}, cooldownUntil: {} })) } },
  });

  it('tổ 6: bạn ghế 1 rời hẳn → ô dồn lại, chân dung dồn theo', () => {
    const members = ['guardian', 'mage', 'ranger', 'assassin', 'alchemist'].map((cls, seat) => ({ seat, hero: { cls, g: 'm' } }));
    const h: any = hud(members.map((m) => m.hero), members);
    h.t6 = { g: chain(), at: { x: 0, y: 0 }, pic: Array(6).fill(null), digit: Array.from({ length: 6 }, chain), flag: Array.from({ length: 6 }, chain), tiles: [] };
    const faces = () => h.t6.pic.slice(0, h.t6.tiles.length).map((p: any) => p.frame.name);
    h.drawTeam6();
    expect(faces()).toEqual(['guardian_m', 'mage_m', 'ranger_m', 'assassin_m', 'alchemist_m']);
    members.splice(1, 1);
    h.drawTeam6();
    expect(faces()).toEqual(['guardian_m', 'ranger_m', 'assassin_m', 'alchemist_m']);
  });
});

function maze(profiles: any[], opts: { fail?: number; members?: any[]; dropFrom?: number } = {}) {
  const tex = new Set<string>(manifest.atlases.filter((a: any) => /^guardian_m/.test(a.key)).map((a: any) => a.key));
  const files = new Set<string>();
  const done: (() => void)[] = [];
  const timers: (() => void)[] = [];
  const waits: number[] = [];
  let loading = false;
  let fail = opts.fail ?? 0;
  const count = { starts: 0 };
  const info = { profiles, start: { seats: profiles.map(() => ({ pet: null })) } };
  const has = (k: string) => tex.has(k) || tex.has(`${k}-0`);
  const mk = (h: any) => { const k = `${info.profiles[h.seat]?.cls}_${info.profiles[h.seat]?.g}`; return { cls: has(k) ? k : 'guardian_m', destroy() {} }; };
  const m: any = Object.assign(Object.create(MazeScene.prototype), {
    cache: { json: { get: (k: string) => (k === 'asset-manifest' ? manifest : undefined) } },
    textures: { exists: (k: string) => tex.has(k), remove: (k: string) => tex.delete(k) },
    anims: { exists: () => true, create() {}, remove() {} },
    time: { delayedCall: (ms: number, f: () => void) => (waits.push(ms), ms < opts.dropFrom! || !opts.dropFrom ? timers.push(f) : 0) },
    load: { atlas: (k: string) => files.add(k), once: (_: string, f: () => void) => done.push(f), isLoading: () => loading, start: () => { count.starts++; loading = true; } },
    party: { info, session: { room: { members: opts.members ?? [] } } },
    askedArt: new Set(), artFails: new Map(), otherPetViews: new Map(), localPet: null,
    world: { heroes: profiles.map((_, seat) => ({ seat })), pets: [] as any[] }, heroViews: [], mkHeroView: mk, camSeat: 0,
  });
  Object.defineProperty(m, 'mySeat', { value: 0 });
  const frame = () => { m.loadMateArt(); m.world.heroes.forEach((h: any, i: number) => (m.heroViews[i] ??= mk(h))); };
  /** Một lượt: khung hình → tải xong (hoặc hỏng) → hết giờ chờ. */
  const round = () => {
    frame();
    if (!loading) return;
    if (fail > 0) fail--;
    else files.forEach((k) => tex.add(k));
    files.clear();
    loading = false;
    done.splice(0).forEach((f) => f());
    timers.splice(0).forEach((f) => f());
  };
  return { m, info, tex, round, count, waits, heal: () => void (fail = 0) };
}
const me = { cls: 'guardian', g: 'm' };

describe('hình của bạn tải hỏng', () => {
  it('hỏi lại được: lần 2 tải xong thì đúng nghề', () => {
    const r = maze([me, { cls: 'assassin', g: 'f' }], { fail: 1 });
    for (let i = 0; i < 5; i++) r.round();
    expect(r.m.heroViews[1].cls).toBe('assassin_f');
    expect(r.count.starts).toBe(2);
  });
  it('hỏng mãi: hỏi 1 + 2 lần cách 3 giây, sau đó 30 giây một lần; có mạng lại thì đúng nghề ngay trong ván', () => {
    const r = maze([me, { cls: 'assassin', g: 'f' }], { fail: 99 });
    for (let i = 0; i < 6; i++) r.round();
    expect(r.m.heroViews[1].cls).toBe('guardian_m');
    expect([...new Set(r.waits)]).toEqual([3000, 30000]);
    r.heal();
    for (let i = 0; i < 3; i++) r.round();
    expect(r.m.heroViews[1].cls).toBe('assassin_f');
  });
  it('PD-1045: có mạng lại thì hỏi ngay, không chờ nhịp 30 giây; còn hỏng thì lại thử nhanh 3 giây', () => {
    const r = maze([me, { cls: 'assassin', g: 'f' }], { fail: 99, dropFrom: 30_000 }); // nhịp 30 giây coi như chưa tới
    for (let i = 0; i < 6; i++) r.round();
    expect(r.count.starts).toBe(3);
    r.waits.length = 0;
    r.m.artBackOnline();
    r.round();
    expect(r.waits).toContain(3000); // đếm lỗi làm lại từ đầu
    r.heal();
    r.round();
    expect(r.m.heroViews[1].cls).toBe('assassin_f');
  });
  it('bạn nghề thêm sau: nạp kèm Hộ Vệ cùng giới với bạn để có hình lùi đúng', () => {
    const r = maze([me, { cls: 'assassin', g: 'f' }]);
    r.round();
    expect(r.tex.has('guardian_f-0')).toBe(true);
    const old = maze([me, { cls: 'mage', g: 'f' }]);
    old.round();
    expect(old.tex.has('guardian_f-0')).toBe(false); // nghề gốc: không nạp thừa
  });
});

describe('pet của bạn vào giữa ván', () => {
  it('cùng nghề với mình (không thiếu hình nghề) → vẫn nạp hình pet và vẽ', () => {
    const r = maze([me]);
    r.round();
    r.info.profiles.push(me);
    r.m.world.heroes.push({ seat: 1 });
    r.m.world.pets.push({ ownerSeat: 1, kind: 'fox' });
    r.m.syncOtherPets(1, 0);
    r.round();
    r.m.syncOtherPets(1, 0);
    expect(r.tex.has('pet_fox')).toBe(true);
    expect([...r.m.otherPetViews.keys()]).toEqual([1]);
  });
});
