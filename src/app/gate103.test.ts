// K-260101-448: cổng C14 (tắt nhanh từng tính năng, mức đơn vị), C13 (cỡ bản lưu ≤ 70 % trần) và bằng chứng cho TECH-DOI-KHO
// (bản máy chủ CŨ HƠN bị kéo về đè máy này: lý do phải đóng ghi trước khi chép kho).
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { craftItemSpec, makeItemRecord } from '@/domain/items/items';
import { CLASS_OPEN, HERO_GATE, classFlag } from '@/domain/commands/heroCommands';
import { talentLive, talentMaxTier } from '@/domain/character/talents';
import { appModes, appSwitches, openQuests, peerCodes } from '@/party/modes';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalAccountStore } from './accountId';
import { ApiError, SyncedAccountStore, serviceBridge, type AccountApi } from './accountServer';
import { HE_LIVE, HERO_PICK_LIVE, HX_LIVE, heFlag, hxFlag } from './App';

const content = getContent();
let clock = 1_000_000;
const make = async () => {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const charId = (await svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true })).id;
  return { disk, svc, charId };
};

describe('C14 · tắt nhanh từng tính năng', () => {
  it.each(Object.keys(CLASS_OPEN) as (keyof typeof CLASS_OPEN)[])('nghề mới %s: đổi một dòng trong CLASS_OPEN là khoá', (flag) => {
    expect(classFlag(flag, '')).toBe(true);
    CLASS_OPEN[flag] = false;
    try {
      expect(classFlag(flag, '')).toBe(false);
    } finally {
      CLASS_OPEN[flag] = true;
    }
    expect(classFlag(flag, `?${flag}=0`)).toBe(false);
  });

  it('đổi nghề (HERO_PICK_LIVE): tắt thì lệnh bị từ chối, bé đang là nghề mới vẫn mở được', async () => {
    expect(HERO_PICK_LIVE).toBe(true);
    const t = await make();
    await t.svc.openCharacter(t.charId);
    const was = { ...HERO_GATE };
    HERO_GATE.live = false;
    try {
      const r = await t.svc.dispatch({ type: 'character.change', charId: t.charId, requestId: 'h1', classId: 'ranger', levelId: 'village' } as never);
      expect(r.ok).toBe(false);
    } finally {
      HERO_GATE.live = was.live;
    }
    const alc = (await t.svc.createCharacter({ name: 'Sữa', classId: 'alchemist', gender: 'female' }, { starterKit: true })).id;
    CLASS_OPEN.cls3 = false;
    try {
      expect((await t.svc.openCharacter(alc)).character.classId).toBe('alchemist');
    } finally {
      CLASS_OPEN.cls3 = true;
    }
  });

  it('hệ và phản ứng hệ: đang tắt; `?he` / `?hx` bật thử, `=0` tắt', () => {
    expect([HE_LIVE, HX_LIVE, heFlag(''), hxFlag('')]).toEqual([false, false, false, false]);
    expect([heFlag('?he=0'), hxFlag('?hx=0')]).toEqual([false, false]);
  });

  it('trò chơi chung: `open` trong modes.json là công tắc từng trò', () => {
    const shown = (modes: typeof content.modes, q = '') => appModes(modes, { ...appSwitches(q, modes), coop: true }).map((m) => m.id);
    expect(shown(content.modes)).toEqual(['story', 'free', 'coop']);
    for (const id of ['coop', 'gate', 'lamp', 'quiz']) {
      const off = content.modes.map((m) => (m.id === id ? { ...m, open: false } : m));
      expect(shown(off)).not.toContain(id);
      expect(peerCodes(off, appSwitches('', off))).not.toContain(id);
    }
  });

  it('nhiệm vụ đội: từng `open` riêng; đang tắt cả; `?coop=0` tắt hết', () => {
    expect(openQuests(content.coopQuests, '').size).toBe(0);
    for (const q of content.coopQuests) {
      const one = content.coopQuests.map((x) => ({ ...x, open: x.id === q.id }));
      expect([...openQuests(one, '')]).toEqual([q.id]);
      expect(openQuests(one, '?coop=0').size).toBe(0);
    }
  });

  it('phòng 6 bé và thú đội: tắt khi không có tham số', () => {
    const s = appSwitches('', content.modes);
    expect([s.party6, s.petPick]).toEqual([false, false]);
  });

  it('cây Trấn Phái: `live` và `t4Live` trong talents.json', () => {
    const off = { ...content, talents: { ...content.talents, live: false, t4Live: false } };
    expect([talentLive(off), talentMaxTier(off)]).toEqual([false, 3]);
    expect(talentLive(content)).toBe(true);
  });
});

describe('C13 · cỡ bản lưu', () => {
  it('3.000 món chưa bán: thân nén ≤ 70 % trần 512 KB, thân thô ≤ 70 % trần 4 MB', async () => {
    const t = await make();
    const rarities = content.rarities.map((r) => r.id);
    const tpl = [...content.itemTemplates.values()].filter((i) => !i.quest);
    const items = Array.from({ length: 3000 }, (_, i) => {
      const d = tpl[i % tpl.length]!;
      const spec = craftItemSpec(content, { template: d, level: 1 + (i % 40), rarity: rarities[i % rarities.length] as never, forClass: 'guardian', variant: 'defense' as never });
      return { store: 'items' as const, op: 'put' as const, value: makeItemRecord(spec, { id: crypto.randomUUID(), charId: t.charId, source: 'DROP', now: ++clock }) };
    });
    await t.disk.commit(items);
    const save = JSON.parse(await t.svc.exportCharacter(t.charId)) as { items: unknown[] };
    const body = JSON.stringify({ save, updatedAt: clock });
    const raw = Buffer.byteLength(body);
    const zip = gzipSync(body).length;
    console.log(`C13 món ${save.items.length} · thô ${raw} B (${((raw / (4 * 1024 * 1024)) * 100).toFixed(1)} % của 4 MB) · nén ${zip} B (${((zip / (512 * 1024)) * 100).toFixed(1)} % của 512 KB)`);
    expect(zip).toBeLessThanOrEqual(0.7 * 512 * 1024);
    expect(raw).toBeLessThanOrEqual(0.7 * 4 * 1024 * 1024);
  });
});

describe('dời kho: bản máy chủ cũ hơn', () => {
  it('máy không đổi gì từ lần đồng bộ trước sẽ KÉO bản cũ về đè tiến độ', async () => {
    const t = await make();
    type Save = { character: { gold: number; updatedAt: number } };
    const server = { save: null as Save | null, updatedAt: 0 };
    const api: AccountApi = {
      create: async (name, save, updatedAt) => (Object.assign(server, { save, updatedAt }), { id: 'B4821', name, updatedAt: updatedAt! }),
      get: async (id) => {
        if (!server.save) throw new ApiError(404, 'not_found');
        return { id, name: 'Bơ', ...server };
      },
      put: async (_, save, updatedAt) => (Object.assign(server, { save, updatedAt }), { saved: true, updatedAt }),
    };
    const m = new Map<string, string>();
    const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
    const store = new SyncedAccountStore(new LocalAccountStore(kv), api, serviceBridge(() => t.svc), kv);
    await store.ensure(t.charId, 'Bơ');
    const stale = structuredClone(server); // bản chép sang kho mới TRƯỚC khi bé chơi tiếp
    await t.svc.openCharacter(t.charId);
    await t.svc.dispatch({ type: 'dev.grant', charId: t.charId, requestId: 'g1', gold: 100 });
    expect(await store.sync(t.charId)).toBe('pushed');
    Object.assign(server, stale); // chuyển sang kho mới chép thiếu lượt ghi cuối
    expect(await store.sync(t.charId)).toBe('pulled');
    expect((await t.disk.listCharacters())[0]!.gold).toBe(stale.save!.character.gold);
  });
});
