// K-251231-987: nối 4 clip ART-099-FX 3b (đạn Trượng, Gấu Chắn, Dây Siết, Roi Hoa) — cả ở máy khách chơi chung.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import { compactEvents, emptyFrame, mergeSnap, NetMirror } from '@/sim/netSnapshot';
import { TILE } from '@/sim/grid';
import { parseAsciiLevel } from '@/sim/level';
import { NO_INPUT, type SimEvent } from '@/sim/types';
import { World } from '@/sim/world';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
vi.mock('../assets/AssetLoader', () => ({ frameSource: () => null }));
const { FxView } = await import('./FxView');
const { BeastView } = await import('./beastView');

const content = getContent();
const ROOM = Array.from({ length: 15 }, (_, y) => (y === 0 || y === 14 ? '#'.repeat(23) : '#' + Array.from({ length: 21 }, (_, x) => (y === 7 && x === 7 ? 'P' : '.')).join('') + '#'));
const wire = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

/** Hình giả: ghi lại clip đã phát, mọi lệnh đặt khác trả về chính nó. */
function sprite(plays: string[]) {
  const o: any = new Proxy({ anims: { stop() {}, currentAnim: null }, play: (k: any) => (plays.push(typeof k === 'string' ? k : k.key), o), destroy() {} } as any, { get: (t, p) => (p in t ? t[p] : typeof p === 'string' && /^(set|chain|fill|line|stroke|once)/.test(p) ? () => o : t[p]) });
  return o;
}
const anims = { exists: (k: string) => k.startsWith('fx_') || k.startsWith('beasts.'), get: () => ({ repeat: -1, duration: 500, frames: [{ frame: 'a', textureKey: 't' }, { frame: 'b', textureKey: 't' }] }) };
const scene = (plays: string[]) => ({ add: { sprite: () => sprite(plays), graphics: () => sprite(plays) }, anims, time: { now: 0, delayedCall() {} }, tweens: { add() {} } });
const fxView = (plays: string[]) => Object.assign(Object.create(FxView.prototype), { scene: scene(plays), shots: new Map(), reduceMotion: () => false, burst() {}, clipTexture: () => 't', prog: { dropShots() {}, followShot() {}, layers() {}, has: () => false } }) as InstanceType<typeof FxView>;

const shot = (fx: string) => ({ id: 1, fx, radius: 8, ownerSeat: 0, pos: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, vel: { x: 100, y: 0 } }) as never;

describe('K-987 đạn Trượng Bạn Thú', () => {
  it.each([['beaststaff', 'fx_beastmaster.beaststaff_bolt.side'], ['wand', 'fx_weapons.wand_bolt.side']])('light_orb của %s → %s (đạn máy khách: bán kính 8)', (wp, key) => {
    const plays: string[] = [];
    // wand_bolt nằm ở fx_weapons: cảnh giả chỉ có clip đúng atlas.
    const fx = fxView(plays);
    (fx as any).scene.anims = { ...anims, exists: (k: string) => k === key };
    fx.syncHeroShots([shot('light_orb')], 1, () => wp);
    expect(plays).toEqual([key]);
  });
});

describe('K-987 Dây Siết', () => {
  it('vùng tal_beastmaster_he1_f1 dùng clip riêng, đúng bán kính và thời gian vùng', () => {
    const fx = fxView([]);
    const clip = vi.fn(() => true);
    (fx as any).skillClip = clip;
    fx.skillZone({ x: 10, y: 20, radius: 80, ms: 3000, fx: 'tal_beastmaster_he1_f1' });
    expect(clip).toHaveBeenCalledWith('tal_beastmaster_he1_f1', 10, 20, { radius: 80, holdMs: 3000 });
  });
});

const view = (mirror: boolean, plays: string[] = []) => new BeastView(scene(plays) as never, { reduceMotion: () => false, heroSprite: () => ({ x: 100, y: 116, visible: false }), mirror: () => mirror });
const world = () => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROOM), content, { seed: 's', heroStats: baseStats(content.classes.get('beastmaster')!, content.progression, 40), classKit: true });
  w.enemies.length = 0;
  const h = w.hero;
  h.weapon = 'vinewhip';
  h.applyKit({ ...kitCombat(content, 'beastmaster', 40)!, bloomPct: 0.01, hpRegenPct: 0 });
  w.step(NO_INPUT); // bước đầu vào khu an toàn hồi đầy máu
  w.drainEvents();
  h.hp = Math.round(h.maxHp / 2);
  h.setFacing(1, 0);
  return w;
};
/** Đặt một quái trước mặt rồi vung tới khi có sự kiện hồi; trả mọi sự kiện của đúng bước đó. */
const swing = (w: World, each?: (w: World) => void) => {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + TILE) / TILE), Math.floor(h.pos.y / TILE));
  e.pos.x = h.pos.x + 60;
  e.pos.y = h.pos.y;
  e.hp = e.maxHp = 1e7;
  e.freezeUntil = w.time + 1e6;
  for (let i = 0; i < 200; i++) {
    w.step({ ...NO_INPUT, attack: true });
    const ev = w.drainEvents();
    const heal = ev.find((x) => x.type === 'heroHeal') as Extract<SimEvent, { type: 'heroHeal' }> | undefined;
    each?.(w);
    if (heal) return heal;
  }
  throw new Error('không thấy hồi');
};

describe('K-987 Roi Hoa: nhận ra lần hồi của bloom', () => {
  it('máy chủ / chơi một mình: lần hồi bloom → có hoa', () => {
    const w = world();
    const heal = swing(w);
    expect(view(false).bloomHeal(w, heal)).toBe(true);
  });
  it('máy chủ: hồi do thứ khác (bình máu) ngay cạnh bé cầm Roi → không có hoa', () => {
    const w = world();
    swing(w);
    for (let i = 0; i < 30; i++) w.step(NO_INPUT);
    w.drainEvents();
    expect(view(false).bloomHeal(w, { x: w.hero.pos.x, y: w.hero.pos.y, amount: 30, seat: 0 })).toBe(false);
  });
  it('máy khách: từ ảnh co-op + sự kiện, không có bloomReadyAt → vẫn có hoa; bình máu thì không', () => {
    const host = world();
    const mirror = world();
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    const v = view(true);
    const feed = () => {
      frame = mergeSnap(frame, wire(host.netSnapshot()) as never);
      nm.apply(frame, null, 0, frame.t);
      v.sync(mirror, 1);
    };
    swing(host, feed);
    feed();
    const heal = compactEvents([...(host as any).netOut]).find((x) => x['type'] === 'heroHeal') as never as Extract<SimEvent, { type: 'heroHeal' }>;
    expect(mirror.hero.bloomReadyAt).toBe(0);
    expect(v.bloomHeal(mirror, { ...heal, amount: heal.amount * 20 })).toBe(false);
    expect(v.bloomHeal(mirror, heal)).toBe(true);
    mirror.hero.weapon = 'whistle';
    expect(view(true).bloomHeal(mirror, heal)).toBe(false);
  });
});

describe('K-987 Gấu Chắn: nền riêng, cả ở máy khách (fx rỗng, chỉ còn bán kính)', () => {
  const bear = (r: number, fx: string) => ({ id: 1, kind: 'bear', form: 0, seat: 0, x: 400, y: 400, r, fx, until: 9e9 });
  const ground = (r: number, fx: string) => {
    const plays: string[] = [];
    const v = view(true, plays);
    v.sync({ time: 0, beasts: [bear(r, fx)], heroShots: [], heroes: [{ pos: { x: 0, y: 0 } }], enemies: [], traps: [] } as never, 1);
    return plays.filter((k) => k.startsWith('fx_'));
  };
  it.each([[104, 'tal_beastmaster_he1_f0'], [104, '']])('bán kính %i fx "%s" → nền Gấu Chắn', (r, fx) => expect(ground(r, fx)).toEqual(['fx_beastmaster.tal_beastmaster_he1_f0.side']));
  it.each([160, 208, 144])('Gọi Gấu bán kính %i giữ nền cũ', (r) => expect(ground(r, '')).toEqual(['fx_beastmaster.kit_beastmaster_sinhvat_30.side']));
});
