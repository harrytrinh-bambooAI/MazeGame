// K-260101-419: đồng bộ kéo bản máy chủ về trong lúc bé đang ghi (cầu nối và service thật).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalAccountStore } from './accountId';
import { ApiError, SyncedAccountStore, serviceBridge, type AccountApi } from './accountServer';

const content = getContent();
const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};
type Save = { character: { gold: number; exp: number; updatedAt: number } };

async function setup() {
  const disk = new MemoryStorage();
  let clock = 1_000_000;
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const charId = (await svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true })).id;
  const server = { save: null as Save | null, updatedAt: 0 };
  const api: AccountApi = {
    create: async (name, save, updatedAt) => (Object.assign(server, { save, updatedAt }), { id: 'B4821', name, updatedAt: updatedAt! }),
    get: async (id) => {
      if (!server.save) throw new ApiError(404, 'not_found');
      return { id, name: 'Bơ', ...server };
    },
    put: async (_, save, updatedAt) => (Object.assign(server, { save, updatedAt }), { saved: true, updatedAt }),
  };
  const bridge = serviceBridge(() => svc);
  const store = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge, mem());
  await store.ensure(charId, 'Bơ');
  /** Máy khác chơi thêm: máy chủ có bản EXP cao hơn, 999 vàng. */
  const playElsewhere = () => {
    const s = server.save!;
    server.save = { ...s, character: { ...s.character, gold: 999, exp: s.character.exp + 5, updatedAt: s.character.updatedAt + 10 } };
    server.updatedAt += 10;
  };
  let seq = 0;
  const grant = async () => {
    await svc.openCharacter(charId);
    expect((await svc.dispatch({ type: 'dev.grant', charId, requestId: `s${++seq}`, gold: 7 })).ok).toBe(true);
  };
  const gold = async () => (await disk.listCharacters())[0]!.gold;
  return { disk, store, bridge, server, charId, playElsewhere, grant, gold };
}

describe('K-419 đồng bộ', () => {
  it.each([8, 30, 80])('bé ghi trong lúc kéo về (ghi chậm %i ms): không đè, lượt sau chọn theo luật cũ', async (ms) => {
    const t = await setup();
    const before = await t.gold();
    t.playElsewhere();
    const write = t.disk.writeBackup.bind(t.disk);
    t.disk.writeBackup = async (b) => {
      t.disk.writeBackup = write;
      await t.grant();
      await new Promise((r) => setTimeout(r, ms));
      return write(b);
    };
    expect(await t.store.sync(t.charId)).toBe('skipped');
    expect(await t.gold()).toBe(before + 7);
    expect(await t.store.sync(t.charId)).toBe('pulled'); // cả hai cùng đổi: EXP máy chủ cao hơn thì máy chủ thắng, như cũ
    expect(await t.gold()).toBe(999);
    expect(await t.store.sync(t.charId)).toBe('same');
  });

  it('bé ghi ngay sau khi bản kéo về đã vào kho: lượt sau đẩy lên, không bị coi là đã đồng bộ', async () => {
    const t = await setup();
    t.playElsewhere();
    (t.bridge as { refresh?: () => Promise<void> }).refresh = t.grant;
    expect(await t.store.sync(t.charId)).toBe('pulled');
    (t.bridge as { refresh?: () => Promise<void> }).refresh = undefined;
    expect(await t.store.sync(t.charId)).toBe('pushed');
    expect(t.server.save!.character.gold).toBe(1006);
  });
});
