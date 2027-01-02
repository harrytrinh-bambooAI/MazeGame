// HP-3 / HP-4 (TECH-100-PAIR-LOAD 3.3, 3.4): chưa có cặp thì hình gốc đúng nghề, tải xong thì thay tại chỗ, cặp thừa được trả.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AssetManifest } from '@/assets/types';
import { z } from 'zod';
import { lookOf, profileAtlas } from '@/domain/character/look';
import { HeroProfile } from '@/net/protocol';

const net = vi.hoisted(() => ({ ready: new Set<string>(), asked: [] as string[], broken: new Set<string>() }));
vi.mock('@/game/config', () => ({ RES: 2 }));
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});
vi.mock('@/assets/pairs', async (o) => {
  const real = await o<typeof import('@/assets/pairs')>();
  return {
    ...real,
    pairReady: (n: string) => !real.isPair(n) || net.ready.has(n),
    ensurePair: (n: string) => (net.asked.push(n), Promise.resolve(net.ready.has(n))),
    withPairs: (m: AssetManifest) => m,
  };
});

import { queueHeroAtlases } from '@/game/assets/AssetLoader';
import { HeroView } from '@/game/view/ActorView';
import { HeroArt } from '@/game/view/heroArt';

const real = JSON.parse(readFileSync(join(process.cwd(), 'public/assets/manifest.json'), 'utf8')) as AssetManifest;
const CLASSES = ['guardian', 'mage', 'ranger', 'assassin', 'alchemist', 'beastmaster'];
const PAIRS = [...CLASSES.flatMap((c) => [`${c}_m_kem`, `${c}_f_bo`]), 'mage_f_sua'];
const pairAtlas = (g: string) => ({ ...real.atlases.find((a) => a.key === 'guardian_m-0')!, key: `${g}-0`, group: g, png: { 1: `atlases/${g}-0.webp`, 2: `atlases/${g}-0@2x.webp` }, json: { 1: `atlases/${g}-0.json`, 2: `atlases/${g}-0@2x.json` } });
const manifest: AssetManifest = {
  ...real,
  atlases: [...real.atlases, ...PAIRS.map(pairAtlas)],
  bundles: { ...real.bundles, hero_pairs: PAIRS.map((g) => `${g}-0`) },
};

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

beforeEach(() => {
  net.ready.clear();
  net.asked.length = 0;
  net.broken.clear();
  vi.stubGlobal('Image', class { src = ''; decode() { return net.broken.size && [...net.broken].some((n) => this.src.includes(n)) ? Promise.reject(new Error('mất mạng')) : Promise.resolve(); } });
  vi.stubGlobal('fetch', async () => ({ json: async () => ({ frames: {} }) }));
});

function fakeScene() {
  const tex = new Set<string>();
  const sprites: { texture: { key: string } }[] = [];
  const done: (() => void)[] = [];
  const queued: string[] = [];
  const scene = {
    cache: { json: { get: (k: string) => (k === 'asset-manifest' ? manifest : undefined) } },
    textures: { exists: (k: string) => tex.has(k), remove: (k: string) => tex.delete(k), addAtlas: (k: string) => tex.add(k) },
    anims: { remove: () => {}, exists: () => true, create: () => {} },
    load: { atlas: (k: string) => queued.push(k), once: (_: string, f: () => void) => done.push(f), isLoading: () => false, start: () => {} },
    children: { list: sprites },
  };
  /** Hàng đợi của Phaser tải xong. */
  const finish = () => {
    queued.splice(0).forEach((k) => tex.add(k));
    done.splice(0).forEach((f) => f());
  };
  const groups = () => [...new Set([...tex].map((k) => k.replace(/-\d+$/, '')))];
  return { scene: scene as never, tex, sprites, finish, groups, queued };
}
const heroGroups = (g: string[]) => g.filter((k) => /^[a-z]+_[mf](_(bo|sua|kem))?$/.test(k)).sort();

describe('HP-3 · cảnh nạp hình của mình', () => {
  it('6 cặp gốc nạp đúng danh sách atlas như trước, không xin cặp nào', () => {
    for (const me of ['guardian_m', 'guardian_f', 'ranger_m', 'ranger_f', 'mage_m', 'mage_f']) {
      const s = fakeScene();
      queueHeroAtlases(s.scene, [me]);
      s.finish();
      expect(heroGroups(s.groups()), me).toEqual([me]);
    }
    expect(net.asked).toEqual([]);
  });

  it('cặp chưa tải xong: cảnh nạp hình gốc đúng nghề + giới và xin cặp ở nền', () => {
    const s = fakeScene();
    queueHeroAtlases(s.scene, ['mage_f_sua']);
    s.finish();
    expect(heroGroups(s.groups())).toEqual(['mage_f']);
    expect(net.asked).toEqual(['mage_f_sua']);
  });

  it('cặp sẵn sàng: chỉ nạp cặp; đổi cảnh về bé gốc thì trả cặp', () => {
    net.ready.add('mage_f_sua');
    const s = fakeScene();
    queueHeroAtlases(s.scene, ['mage_f_sua']);
    s.finish();
    expect(heroGroups(s.groups())).toEqual(['mage_f_sua']);
    queueHeroAtlases(s.scene, ['guardian_m']);
    s.finish();
    expect(heroGroups(s.groups())).toEqual(['guardian_m']);
  });

  it('chưa rõ bé (`all`) không kéo cặp đã tải vào bộ nhớ', () => {
    net.ready.add('mage_f_sua');
    const s = fakeScene();
    queueHeroAtlases(s.scene, 'all');
    s.finish();
    expect(heroGroups(s.groups()).filter((g) => g.split('_').length > 2)).toEqual([]);
  });
});

describe('HP-3 · thay hình giữa cảnh', () => {
  it('cặp tới sau: đang vẽ hình nghề thì gắn cặp, thay xong mới trả hình nghề', async () => {
    const s = fakeScene();
    queueHeroAtlases(s.scene, ['mage_f_sua']);
    s.finish();
    const art = new HeroArt(s.scene, () => {});
    const me = { texture: { key: 'mage_f-0' } };
    s.sprites.push(me);
    art.sync(['mage_f_sua']);
    expect(art.pick('mage_f_sua', 'mage_f_sua')).toBe('mage_f');
    net.ready.add('mage_f_sua');
    art.sync(['mage_f_sua']);
    await flush();
    expect(art.pick('mage_f_sua', 'mage_f_sua')).toBe('mage_f_sua');
    art.sync(['mage_f_sua']);
    expect(heroGroups(s.groups()), 'sprite còn vẽ hình nghề thì chưa trả').toEqual(['mage_f', 'mage_f_sua']);
    me.texture.key = 'mage_f_sua-0';
    art.sync(['mage_f_sua']);
    expect(heroGroups(s.groups())).toEqual(['mage_f_sua']);
    expect(net.asked.filter((n) => n === 'mage_f_sua').length, 'mỗi cảnh xin một lần (cộng lần của cảnh)').toBeLessThanOrEqual(2);
  });

  it('gắn hỏng (mất mạng giữa lúc tải): giữ hình nghề, không thử lại mỗi khung', async () => {
    net.ready.add('mage_f_sua');
    net.broken.add('mage_f_sua');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const s = fakeScene();
    const art = new HeroArt(s.scene, () => {});
    for (let i = 0; i < 5; i++) {
      art.sync(['mage_f_sua']);
      await flush();
      s.finish();
    }
    expect(heroGroups(s.groups())).toEqual(['mage_f']);
    expect(art.pick('mage_f_sua', 'mage_f_sua')).toBe('mage_f');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('đổi cảnh giữa lúc tải: không gắn gì vào cảnh đã đóng', async () => {
    net.ready.add('mage_f_sua');
    const s = fakeScene();
    const art = new HeroArt(s.scene, () => {});
    art.sync(['mage_f_sua']);
    art.dispose();
    await flush();
    expect(heroGroups(s.groups())).toEqual([]);
  });
});

describe('HP-3 · thay tại chỗ trên cùng sprite', () => {
  const view = (playing = true) => {
    const log: string[] = [];
    const sprite = {
      play: (k: string) => log.push(`play ${k}`),
      anims: { getProgress: () => 0.5, isPlaying: playing, setProgress: (p: number) => log.push(`at ${p}`), stop: () => log.push('stop') },
    };
    const v = Object.assign(Object.create(HeroView.prototype), {
      atlas: 'mage_f-0',
      currentAnim: 'mage_f.run.side',
      sprite,
      scene: { textures: { exists: (k: string) => k === 'mage_f_sua-0' }, anims: { exists: () => true } },
    }) as HeroView;
    return { v, log, sprite };
  };

  it('giữ clip đang chạy và tiến độ, sprite giữ nguyên', () => {
    const { v, log, sprite } = view();
    expect(v.reskin('mage_f_sua')).toBe(true);
    expect(v.art).toBe('mage_f_sua');
    expect(v.sprite).toBe(sprite);
    expect(log).toEqual(['play mage_f_sua.run.side', 'at 0.5']);
    expect(v.reskin('mage_f_sua')).toBe(true);
    expect(log.length).toBe(2);
  });

  it('đòn đã diễn xong (đứng ở khung cuối) thì không chạy lại; hình chưa nạp thì giữ nguyên', () => {
    const done = view(false);
    done.v.reskin('mage_f_sua');
    expect(done.log.at(-1)).toBe('stop');
    const none = view();
    expect(none.v.reskin('ranger_m_kem')).toBe(true);
    expect(none.v.art).toBe('mage_f');
    expect(none.log).toEqual([]);
  });
});

describe('HP-4 · hình của bạn trong phòng', () => {
  const profile = { cls: 'mage', g: 'f' as const, lv: 3 };

  it('`lk` lạ coi như vắng; máy cũ đọc được hồ sơ mới', () => {
    expect(HeroProfile.parse({ ...profile, lk: 'sua' }).lk).toBe('sua');
    const odd = HeroProfile.parse({ ...profile, lk: 'na' });
    expect(odd.lk).toBeUndefined();
    expect(profileAtlas(odd)).toBe('mage_f');
    const Old = z.object({ cls: z.string(), g: z.enum(['m', 'f']), n: z.string().optional(), lv: z.number() });
    expect(Old.parse({ ...profile, lk: 'sua' })).toEqual(profile);
  });

  it('bé chưa đổi nghề gửi hồ sơ y như cũ (không có `lk`)', () => {
    expect(lookOf({ classId: 'guardian', flags: {} })).toEqual({});
    expect(lookOf({ classId: 'guardian', flags: { 'look:sua': true } })).toEqual({});
    expect(lookOf({ classId: 'mage', flags: { 'look:sua': true } })).toEqual({ lk: 'sua' });
  });

  it('8 bé khác cặp lần lượt vào ra phòng 3: không quá 3 cặp trong bộ nhớ; rời rồi vào lại vẫn đúng', async () => {
    const mates = PAIRS.filter((p) => p !== 'mage_f_sua').slice(0, 8);
    for (const n of [...mates, 'mage_f_sua']) net.ready.add(n);
    const s = fakeScene();
    const me = 'mage_f_sua';
    // Sprite theo chỗ: bé rời vẫn còn sprite (ẩn) cho tới khi cảnh đổi hình nó.
    const views: { texture: { key: string } }[] = [];
    const art: HeroArt = new HeroArt(s.scene, (gone) => {
      for (const v of views) if (gone.some((g) => v.texture.key === `${g}-0`)) v.texture.key = `${art.pick(me, me)}-0`;
    });
    const seats: string[] = [me];
    const frame = async () => {
      for (let i = 0; i < 3; i++) {
        art.sync(seats);
        await flush();
        s.finish();
        seats.forEach((n, j) => {
          views[j] ??= s.sprites[s.sprites.push({ texture: { key: '' } }) - 1]!;
          views[j]!.texture.key = `${art.pick(n, me)}-0`;
        });
      }
    };
    const pairsLoaded = () => heroGroups(s.groups()).filter((g) => g.split('_').length > 2);
    await frame();
    let most = 0;
    for (const [i, mate] of [...mates, mates[0]!].entries()) {
      seats[1 + (i % 2)] = mate;
      await frame();
      expect(views[1 + (i % 2)]!.texture.key, mate).toBe(`${mate}-0`);
      most = Math.max(most, pairsLoaded().length);
    }
    expect(most).toBe(3);
  });

  it('đổi chủ phòng (ghế đổi thứ tự): không tải lại, không trả gì', async () => {
    for (const n of ['mage_f_sua', 'guardian_m_kem']) net.ready.add(n);
    const s = fakeScene();
    const gone: string[] = [];
    const art = new HeroArt(s.scene, (g) => gone.push(...g));
    art.sync(['mage_f_sua', 'guardian_m_kem']);
    await flush();
    const before = s.groups().sort();
    art.sync(['guardian_m_kem', 'mage_f_sua']);
    await flush();
    expect(s.groups().sort()).toEqual(before);
    expect(gone).toEqual([]);
  });
});

describe('K-260101-223 · hình lùi của bạn', () => {
  it('bạn nghề thêm sau chưa có hình: vẽ Hộ Vệ cùng giới với bạn, không vẽ bằng hình của mình', () => {
    const s = fakeScene();
    queueHeroAtlases(s.scene, ['mage_f', 'guardian_m']);
    s.finish();
    const art = new HeroArt(s.scene, () => {});
    expect(art.pick('beastmaster_m', 'mage_f', true)).toBe('guardian_m');
    expect(art.pick('mage_f', 'mage_f')).toBe('mage_f');
  });
});

describe('K-260101-225 · nạp bù nghề thêm sau', () => {
  it('cảnh đã nạp sẵn đúng cặp của bé thì không tải thêm hình gốc (không ai trả tờ đó)', async () => {
    const s = fakeScene();
    net.ready.add('assassin_m_kem');
    s.tex.add('assassin_m_kem-0');
    const art = new HeroArt(s.scene, () => {});
    art.fetchLate('assassin_m_kem');
    await flush();
    art.sync(['assassin_m_kem']);
    await flush();
    expect(heroGroups(s.groups())).toEqual(['assassin_m_kem']);
    expect(net.asked).not.toContain('assassin_m');
  });
});

describe('PD-1045 · có mạng lại thì tải ngay', () => {
  const net_ = () => {
    const on = new Set<() => void>();
    vi.stubGlobal('addEventListener', (t: string, f: () => void) => t === 'online' && on.add(f));
    vi.stubGlobal('removeEventListener', (t: string, f: () => void) => t === 'online' && on.delete(f));
    return { on, back: () => on.forEach((f) => f()) };
  };

  it('hình nghề thêm sau của mình và cặp đã tải hỏng: xin lại ngay khi có mạng; đổi cảnh thì thôi nghe', async () => {
    const w = net_();
    const s = fakeScene();
    let told = 0;
    const art = new HeroArt(s.scene, () => {}, () => told++);
    art.fetchLate('assassin_f');
    art.sync(['mage_f_sua']);
    await flush();
    const count = (n: string) => net.asked.filter((x) => x === n).length;
    const [a, m] = [count('assassin_f'), count('mage_f_sua')];
    net.ready.add('assassin_f');
    w.back();
    art.sync(['mage_f_sua']);
    await flush();
    expect(count('assassin_f')).toBe(a + 1);
    expect(count('mage_f_sua')).toBe(m + 1);
    expect(told).toBe(1);
    expect(art.pick('assassin_f', 'assassin_f')).toBe('assassin_f');
    art.dispose();
    expect(w.on.size).toBe(0);
  });

  it('lượt xin đang dở lúc có mạng lại mà vẫn hỏng: xin lại ngay, không chờ 30 giây', async () => {
    const w = net_();
    const s = fakeScene();
    const art = new HeroArt(s.scene, () => {});
    art.fetchLate('assassin_f');
    w.back(); // lượt đầu chưa xong
    await flush();
    expect(net.asked.filter((x) => x === 'assassin_f').length).toBeGreaterThanOrEqual(2);
    art.dispose();
  });
});
