// K-251231-751: clip lặp phát cho sự kiện một lần phải tự xoá. Quét theo manifest → thêm clip mới cũng bị bắt.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import skillFx from '@/content/data/skillFx.json';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { FxView } = await import('./FxView');
const { SkillProgView } = await import('./skillProgView');

const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as { clips: { key: string; atlas: string; frames: string[]; fps: number; loop: boolean }[] };
const clips = manifest.clips.filter((c) => c.atlas.startsWith('fx_'));
const anims = new Map(clips.map((c) => [c.key, { repeat: c.loop ? -1 : 0, duration: (c.frames.length / c.fps) * 1000, frames: c.frames.map((frame) => ({ textureKey: c.atlas, frame })) }]));
const loops = (atlases: string[]) => clips.filter((c) => c.loop && atlases.includes(c.key.split('.')[0]!)).map((c) => c.key.split('.')[1]!);

/** Cảnh giả có đồng hồ: clip không lặp báo xong sau đúng thời lượng, clip lặp không bao giờ báo. */
function harness() {
  let now = 0;
  const timers: { at: number; run: () => void }[] = [];
  const after = (ms: number, run: () => void) => timers.push({ at: now + ms, run });
  const alive = new Set<object>();
  const endless: object[] = [];
  const obj = () => {
    const events: Record<string, (() => void)[]> = {};
    const o: any = new Proxy(
      {
        active: true,
        anims: { stop() {} },
        texture: { key: 't' },
        once: (e: string, f: () => void) => ((events[e] ??= []).push(f), o),
        play: (key: string) => {
          const a = anims.get(key)!;
          if (a.repeat !== -1) after(a.duration, () => o.active && events['done']?.splice(0).forEach((f) => f()));
          return o;
        },
        destroy: () => {
          if (!o.active) return;
          o.active = false;
          alive.delete(o);
          events['destroy']?.forEach((f) => f());
        },
      } as any,
      { get: (t, p) => (p in t ? t[p] : typeof p === 'string' && /^(set|fill|line|stroke|begin|arc)/.test(p) ? () => o : t[p]) },
    );
    alive.add(o);
    return o;
  };
  const scene = {
    add: { sprite: obj, graphics: obj },
    anims: { exists: (k: string) => anims.has(k), get: (k: string) => anims.get(k) },
    time: { get now() { return now + 10_000; }, delayedCall: after },
    tweens: {
      add: (c: any) => {
        if (c.repeat === -1) endless.push(c.targets);
        else after((c.delay ?? 0) + (c.duration ?? 0), () => c.onComplete?.());
      },
      killTweensOf: (t: object) => endless.splice(0, endless.length, ...endless.filter((x) => x !== t)),
    },
  };
  const prog = new SkillProgView(scene as any, () => {}, () => false);
  prog.cfg = skillFx as any;
  const fx: any = Object.assign(Object.create(FxView.prototype), { scene, prog, reduceMotion: () => false, burst: () => {} });
  const tick = (ms: number) => {
    const end = now + ms;
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      if (!timers.length || timers[0]!.at > end) break;
      const t = timers.shift()!;
      now = t.at;
      t.run();
    }
    now = end;
  };
  return { fx, tick, count: () => alive.size, endless };
}

const SKILL = ['fx_skills', 'fx_skills_ranger', 'fx_weapons'];

describe('clip lặp trong atlas hiệu ứng không được sống mãi', () => {
  it.each(loops(SKILL))('%s · đòn một lần: hết sau tối đa 2 s', (clip) => {
    const h = harness();
    expect(h.fx.skillClip(clip, 0, 0, { radius: 40 })).toBe(true);
    h.tick(2000);
    expect(h.count()).toBe(0);
  });
  it.each(loops(SKILL))('%s · vùng 5 s: còn khi vùng còn, hết khi vùng hết', (clip) => {
    const h = harness();
    h.fx.skillClip(clip, 0, 0, { radius: 40, holdMs: 5000 });
    h.tick(4500);
    expect(h.count()).toBeGreaterThan(0);
    h.tick(1000);
    expect(h.count()).toBe(0);
  });
  it.each(loops(SKILL))('%s · gắn trạng thái (holdMs < 0): giữ tới khi bên gọi xoá', (clip) => {
    const h = harness();
    h.fx.skillClip(clip, 0, 0, { radius: 40, holdMs: -1 });
    h.tick(60_000);
    expect(h.count()).toBeGreaterThan(0);
  });
  it.each(loops(['fx_ranged', 'fx_magic', 'fx_weapons']))('%s · hình trúng (oneShot): tự xoá', (clip) => {
    const h = harness();
    h.fx.oneShot(clip, 0, 0);
    h.tick(2000);
    expect(h.count()).toBe(0);
  });
  it.each(loops(['fx_enemies']))('%s · vùng quái không có thời hạn: tự xoá', (clip) => {
    const h = harness();
    h.fx.zoneClip(clip, 0, 0, {});
    h.tick(2000);
    expect(h.count()).toBe(0);
  });
  it('khiên tinh anh: hết hạn thì tween nhấp nháy cũng dừng', () => {
    const h = harness();
    h.fx.eliteShield(0, 0, 30, 1000);
    h.tick(1100);
    expect(h.count()).toBe(0);
    expect(h.endless).toEqual([]);
  });
});
