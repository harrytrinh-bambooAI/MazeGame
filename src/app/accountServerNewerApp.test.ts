// K-260101-22 · TC-100-1-4 (b), AC-100-8-6: bản trên máy chủ do app MỚI HƠN ghi thì chỉ bản đó bị từ chối.
// (a) nhập tệp bản mới hơn đã có: services/local/beastmasterOldApp.test.ts (BT-13).
import { describe, expect, it } from 'vitest';
import { SAVE_VERSION } from '@/domain/records';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalAccountStore } from './accountId';
import { serviceBridge, SyncedAccountStore, type AccountApi } from './accountServer';

const kv = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};

describe('TC-100-1-4 · TC-103I-1-7-2 · đăng nhập ID khi máy chủ giữ bản mới hơn app', () => {
  it('báo newer, không nhận phiên, không ghi gì ở máy hay máy chủ; bé đang có vẫn chơi được', async () => {
    const disk = new MemoryStorage();
    const svc = new LocalGameService(disk, content, { allowDev: true, now });
    await svc.init();
    const kid = await svc.createCharacter({ name: 'Bé', classId: 'ranger', gender: 'female' }, { starterKit: true });
    const other = await svc.createCharacter({ name: 'Bạn', classId: 'guardian', gender: 'male' });
    const save = { ...JSON.parse(await svc.exportCharacter(other.id)), saveVersion: SAVE_VERSION + 1 };
    await svc.deleteCharacter(other.id); // ID kia chỉ còn ở máy chủ
    const before = await disk.exportData();

    const calls: string[] = [];
    const api: AccountApi = {
      create: async () => {
        throw new Error('không được cấp ID');
      },
      get: async (id, o) => {
        calls.push(o?.login ? 'login' : 'get');
        return { id, name: 'Bạn', save, updatedAt: now() + 1_000_000, token: 't' };
      },
      put: async (_id, _save, updatedAt) => {
        calls.push('put');
        return { saved: true, updatedAt };
      },
    };
    const store = new SyncedAccountStore(new LocalAccountStore(kv()), api, serviceBridge(() => svc), kv());
    expect(await store.login('ABCD1')).toMatchObject({ ok: false, newer: true });
    expect(calls).toEqual(['get']);
    expect(await disk.exportData()).toEqual(before);

    await svc.openCharacter(kid.id);
    expect((await svc.dispatch({ type: 'dev.grant', charId: kid.id, requestId: 'p', gold: 7 } as never)).ok).toBe(true);
    expect(svc.view(kid.id)!.character.gold).toBe(7);
  });
});
