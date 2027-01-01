// GT-9: hình thú đi cùng danh sách `beasts` (AC-099-2-4, 2-2, 5-5, 10-3, 10-6). Cảnh giả, không Phaser.
import { describe, expect, it, vi } from 'vitest';
vi.mock('../assets/AssetLoader', () => ({ frameSource: (_s: unknown, _a: string, f: string) => ({ key: 'icons', frame: f }) }));
vi.mock('../config', () => ({ RES: 2, DEPTH: { actors: 1000, floorObjects: 10, fx: 9000 } }));
import type { World } from '@/sim/world';
import { BEAST_GROUND, BeastView, FADE_ALPHA, rushAnimal } from './beastView';

function fake(reduce = false) {
  const made: any[] = [];
  const timers: { at: number; run: () => void }[] = [];
  let clock = 0;
  const obj = (kind: string, tex: string) => {
    const o: any = { kind, tex, alive: true, visible: true, alpha: 1, x: 0, y: 0, scaleX: 1, plays: [] as string[], frame: null, anims: {} };
    const chain = (f: (...a: any[]) => void) => (...a: any[]) => (f(...a), o);
    Object.assign(o, {
      setScale: chain((s: number) => (o.scaleX = s)), setPosition: chain((x: number, y: number) => ((o.x = x), (o.y = y))), setDepth: chain(() => {}), setFlipX: chain(() => {}),
      setAlpha: chain((a: number) => (o.alpha = a)), setFrame: chain((f: string) => (o.frame = f)), setVisible: chain((v: boolean) => (o.visible = v)), setDisplaySize: chain(() => {}),
      play: chain((k: any) => o.plays.push(typeof k === 'string' ? k : k.key)), chain: chain((k: string) => o.plays.push(k)), destroy: () => (o.alive = false),
    });
    made.push(o);
    return o;
  };
  const scene: any = {
    anims: { exists: () => true, get: (key: string) => ({ duration: 200, frames: [0, 1, 2].map((i) => ({ frame: `${key}#${i}`, textureKey: key.split('.')[0] })) }) },
    add: { sprite: (_x: number, _y: number, tex: string) => obj('sprite', tex), image: (_x: number, _y: number, _k: string, f: string) => obj('image', f) },
    time: { delayedCall: (ms: number, run: () => void) => timers.push({ at: clock + ms, run }) },
  };
  const hero = { pos: { x: 100, y: 100 } };
  const sprite = { x: 100, y: 116, visible: true };
  const view = new BeastView(scene, { reduceMotion: () => reduce, heroSprite: (seat) => (seat === 0 ? sprite : undefined), mirror: () => false });
  const w = { time: 0, beasts: [] as any[], heroShots: [] as any[], heroes: [hero], enemies: [] as any[], traps: [] as any[], boss: null, vision: { isVisible: () => true } };
  const tick = (ms: number) => {
    clock += ms;
    for (const t of timers.splice(0)) t.at <= clock ? t.run() : timers.push(t);
  };
  return { view, w, made, tick, sprite, hero, sync: () => view.sync(w as unknown as World, 1), live: () => made.filter((o) => o.alive) };
}
const beast = (id: number, kind: string, x = 400, y = 400, r = 128) => ({ id, kind, x, y, r, seat: 0, form: 0 });

describe('GT-9 hình vật thú', () => {
  it('có trong danh sách thì có hình; khung kế tiếp rời danh sách thì mất hình, chỉ còn dấu tan tự huỷ', () => {
    const f = fake();
    f.w.beasts.push(beast(1, 'bear'));
    f.sync();
    const body = f.made.find((o) => o.tex === 'beasts')!;
    expect(body.plays).toEqual(['beasts.bear_spawn.down', 'beasts.bear_act.down']);
    expect(f.made.some((o) => o.plays.includes('fx_beastmaster.kit_beastmaster_sinhvat_30.side'))).toBe(true);
    f.w.beasts.length = 0;
    f.sync();
    expect(body.alive).toBe(false);
    expect(f.live().flatMap((o) => o.plays)).toEqual(['beasts.vanish_large.down']);
    f.tick(500);
    expect(f.live()).toEqual([]);
    expect(f.view.count()).toBe(0);
  });

  it('chim bám HÌNH bé đang hiện, không bám toạ độ trong danh sách (máy khách trễ)', () => {
    const f = fake();
    f.w.beasts.push(beast(1, 'bird', 0, 0, 192));
    f.sprite.x = 777;
    f.sync();
    expect(f.made.find((o) => o.tex === 'beasts')!.x).toBe(725);
  });

  it('đè lên bé thì mờ 50 %, đứng xa thì rõ', () => {
    const f = fake();
    f.w.beasts.push(beast(1, 'tiger', 100, 100), beast(2, 'treant', 600, 600));
    f.sync();
    const [near, far] = f.made.filter((o) => o.tex === 'beasts');
    expect([near.alpha, far.alpha]).toEqual([FADE_ALPHA, 1]);
  });

  it('4 thú + quái đông: sau khung đầu không tạo thêm hình nào', () => {
    const f = fake();
    f.w.beasts.push(beast(1, 'bird', 0, 0, 192), beast(2, 'grove'), beast(3, 'bear'), beast(4, 'lifetree'));
    for (let i = 0; i < 40; i++) f.w.enemies.push({ uid: i, alive: true, hidden: false, radius: 20, pos: { x: 100 + i, y: 100 } });
    f.sync();
    const n = f.made.length;
    for (let i = 0; i < 120; i++) f.sync();
    expect(f.made.length).toBe(n);
    expect(f.view.count()).toBe(1 + 4 + 1 + 1 + 4);
  });

  it('chim soi: bẫy ẩn và quái chưa trồi trong vùng có dấu; chim hết thì dấu tắt', () => {
    const f = fake();
    f.w.beasts.push(beast(1, 'bird', 100, 100, 192));
    f.w.traps.push({ phase: 'hidden', spawn: { tx: 2, ty: 1 } }, { phase: 'active', spawn: { tx: 1, ty: 2 } }, { phase: 'hidden', spawn: { tx: 30, ty: 30 } });
    f.w.enemies.push({ uid: 1, alive: true, hidden: true, radius: 20, pos: { x: 200, y: 100 } });
    f.sync();
    const marks = () => f.made.filter((o) => o.tex === 'mark_prey' && o.visible);
    expect(marks().map((m) => [m.x, m.y])).toEqual([[160, 96], [200, 100]]);
    f.w.beasts.length = 0;
    f.sync();
    expect(marks()).toEqual([]);
  });

  it('nhịp của hổ: diễn đòn rồi về đứng, kèm clip vả; đòn trói của thú cây tìm đúng con theo chỗ', () => {
    const f = fake();
    f.w.beasts.push(beast(1, 'tiger'), beast(2, 'treant', 900, 900));
    f.sync();
    expect(f.view.act(1)).toEqual({ clip: 'kit_beastmaster_sinhvat_50_hit' });
    f.view.strike(f.w as unknown as World, { x: 900, y: 900, fx: BEAST_GROUND.treant });
    const [tiger, treant] = f.made.filter((o) => o.tex === 'beasts');
    expect(tiger.plays.slice(-2)).toEqual(['beasts.tiger_act.side', 'beasts.tiger_idle.side']);
    expect(treant.plays.slice(-2)).toEqual(['beasts.treant_act.down', 'beasts.treant_idle.down']);
  });

  it('dấu trói quấn quái đúng thời gian trói rồi tắt', () => {
    const f = fake();
    const e = { uid: 7, alive: true, hidden: false, radius: 20, pos: { x: 900, y: 900 } };
    f.view.root(e as never, 500);
    f.sync();
    expect(f.view.count()).toBe(1);
    f.w.time = 500;
    f.sync();
    expect(f.view.count()).toBe(0);
  });
});

describe('GT-9 thú chớp', () => {
  const shot = (id: number, fx: string, x = 120, y = 100) => ({ id, fx, ownerSeat: 0, pos: { x, y }, prev: { x, y }, vel: { x: 640, y: 0 } });

  it('sói xuất hiện khi đạn bay, hết đường thì cắn rồi tan trong ≤ 300 ms', () => {
    const f = fake();
    f.w.heroShots.push(shot(1, 'kit_beastmaster_sinhvat_10'));
    f.sync();
    expect(f.made[0].plays).toEqual(['beasts.wolf_run.side']);
    f.w.heroShots.length = 0;
    expect(f.view.shotGone({ id: 1, x: 300, y: 100, fx: 'kit_beastmaster_sinhvat_10' })).toBe('wolf');
    f.sync();
    expect(f.live().flatMap((o) => o.plays)).toEqual(['beasts.wolf_bite.side']);
    f.tick(170);
    f.tick(130);
    expect(f.live()).toEqual([]);
  });

  it('thú nhỏ của Còi là sóc; sói 40 sinh ở xa bé là sói con', () => {
    expect(rushAnimal('beast_pup', 0)).toBe('squirrel');
    expect(rushAnimal('kit_beastmaster_sinhvat_40', 20)).toBe('wolf');
    expect(rushAnimal('kit_beastmaster_sinhvat_40', 300)).toBe('cub');
    expect(rushAnimal('kit_beastmaster_sinhvat_10', 300)).toBe('wolf');
  });

  it('giảm chuyển động: hiện tại đích một khung đứng yên ≤ 300 ms, không bay, không hoạt hình', () => {
    const f = fake(true);
    f.w.enemies.push({ uid: 1, alive: true, targetable: true, hidden: false, radius: 20, pos: { x: 400, y: 100 } });
    f.w.heroShots.push(shot(1, 'kit_beastmaster_sinhvat_10'));
    f.sync();
    f.sync();
    expect(f.made).toHaveLength(1);
    expect([f.made[0].x, f.made[0].y, f.made[0].frame, f.made[0].plays]).toEqual([400, 116, 'beasts.wolf_bite.side#1', []]);
    f.tick(300);
    expect(f.live()).toEqual([]);
  });

  it('giảm chuyển động: vật thú và nền đứng khung 0, rời danh sách không có clip tan', () => {
    const f = fake(true);
    f.w.beasts.push(beast(1, 'bear'));
    f.sync();
    expect(f.made.map((o) => [o.plays.length, o.frame])).toEqual([[0, 'beasts.bear_idle.down#0'], [0, 'fx_beastmaster.kit_beastmaster_sinhvat_30.side#0']]);
    f.w.beasts.length = 0;
    f.sync();
    expect(f.live()).toEqual([]);
  });
});
