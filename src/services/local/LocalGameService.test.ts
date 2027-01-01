import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import fc from 'fast-check';
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { SAVE_VERSION } from '@/domain/records';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import { migrateData, SaveFormatError } from '@/storage/saveBundle';
import type { StorageAdapter } from '@/storage/types';
import { LocalGameService } from './LocalGameService';

const content = getContent();

type Factory = { name: string; make: () => Promise<StorageAdapter> };
const factories: Factory[] = [
  { name: 'MemoryStorage', make: async () => new MemoryStorage() },
  { name: 'IdbStorage', make: () => IdbStorage.open('test', new IDBFactory()) },
];

let clock = 1_000;
const now = () => ++clock;

async function setup(storage: StorageAdapter, allowDev = true) {
  const svc = new LocalGameService(storage, content, { allowDev, now });
  await svc.init();
  const c = await svc.createCharacter({ name: '  Bảo  ', classId: 'guardian', gender: 'male' });
  await svc.openCharacter(c.id);
  return { svc, charId: c.id };
}

const grant = (charId: string, extra: Record<string, unknown>, requestId = newRequestId()) => ({
  type: 'dev.grant',
  charId,
  requestId,
  ...extra,
});

describe.each(factories)('LocalGameService trên $name', ({ make }) => {
  it('tạo nhân vật với chỉ số cấp 1 và tên đã chuẩn hóa', async () => {
    const { svc, charId } = await setup(await make());
    const c = svc.view(charId)!.character;
    expect(c).toMatchObject({ name: 'Bảo', level: 1, gold: 0, hp: 120, unlockedRegions: ['village', 'forest'] });
  });

  it('SAVE-01 · lưu, đóng, mở lại vẫn giữ tiến trình', async () => {
    const storage = await make();
    const { svc, charId } = await setup(storage);
    await svc.dispatch(grant(charId, { exp: 1000, gold: 77, stacks: { 'mat:moss_shard': 3 } }));
    const svc2 = new LocalGameService(storage, content, { allowDev: true, now });
    await svc2.init();
    const v = await svc2.openCharacter(charId);
    expect(v.character).toMatchObject({ gold: 77, level: 4, exp: 320 });
    expect(v.stacks.get('mat:moss_shard')?.qty).toBe(3);
  });

  it('CRAFT-05/SHOP-02 · gửi lại cùng requestId chỉ có tác dụng một lần, kể cả gửi dồn song song', async () => {
    const { svc, charId } = await setup(await make());
    const cmd = grant(charId, { gold: 10 });
    const results = await Promise.all([1, 2, 3, 4, 5].map(() => svc.dispatch(cmd)));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(results.filter((r) => r.ok && !r.replayed)).toHaveLength(1);
    expect(svc.view(charId)!.character.gold).toBe(10);
  });

  it('lệnh dev bị từ chối ở bản phát hành', async () => {
    const { svc, charId } = await setup(await make(), false);
    const r = await svc.dispatch(grant(charId, { gold: 10 }));
    expect(r).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } });
  });

  it('phát sự kiện lên cấp và mở khóa kỹ năng K ở cấp 3', async () => {
    const { svc, charId } = await setup(await make());
    const events: string[] = [];
    svc.onEvent((e) => e.type === 'domain' && events.push(String(e.event.type) + ':' + String(e.event['unlock'] ?? '')));
    await svc.dispatch(grant(charId, { exp: 150 + 220 }));
    expect(events).toEqual(['character.levelUp:', 'character.unlock:skill_k_intro']);
  });

  it('xuất/nhập save giữ nguyên dữ liệu; file bị sửa bị từ chối', async () => {
    const { svc, charId } = await setup(await make());
    await svc.dispatch(grant(charId, { gold: 42 }));
    const text = await svc.exportSave();
    const other = (await setup(await make())).svc;
    await other.importSave(text);
    expect((await other.openCharacter(charId)).character.gold).toBe(42);
    await expect(other.importSave(text.replace('"gold":42', '"gold":99999'))).rejects.toThrow(SaveFormatError);
    await expect(other.importSave('not json')).rejects.toThrow(SaveFormatError);
  });

  it('bất biến: vàng hiện có = tổng biến động trong sổ giao dịch', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.record({ gold: fc.integer({ min: 0, max: 500 }), exp: fc.integer({ min: 0, max: 3000 }), dup: fc.boolean() }), {
          maxLength: 15,
        }),
        async (steps) => {
          const storage = await make();
          const { svc, charId } = await setup(storage);
          let last: Record<string, unknown> | undefined;
          for (const st of steps) {
            const cmd = st.dup && last ? last : grant(charId, { gold: st.gold, exp: st.exp });
            await svc.dispatch(cmd as never);
            last = cmd;
          }
          const data = await storage.exportData();
          const ledgerSum = data.ledger.reduce((a, l) => a + l.goldAfter - l.goldBefore, 0);
          expect(svc.view(charId)!.character.gold).toBe(ledgerSum);
          expect(data.characters[0]!.gold).toBe(ledgerSum);
          storage.close();
        },
      ),
      { numRuns: 25 },
    );
  });
});

describe('an toàn dữ liệu (MemoryStorage)', () => {
  it('lỗi giữa giao dịch → không thay đổi gì, thử lại thành công', async () => {
    const storage = new MemoryStorage();
    const { svc, charId } = await setup(storage);
    storage.failNextCommit = true;
    const cmd = grant(charId, { gold: 5, stacks: { a: 1, b: 2, c: 3 } });
    const r = await svc.dispatch(cmd);
    expect(r).toMatchObject({ ok: false, error: { code: 'SAVE_FAILED' } });
    expect(svc.view(charId)!.character.gold).toBe(0);
    expect((await storage.exportData()).stacks).toHaveLength(0);
    expect((await svc.dispatch(cmd)).ok).toBe(true);
    expect(svc.view(charId)!.character.gold).toBe(5);
  });

  it('dữ liệu hỏng khi mở game → khôi phục từ bản sao lưu gần nhất', async () => {
    const storage = new MemoryStorage();
    const { svc, charId } = await setup(storage);
    await svc.dispatch(grant(charId, { gold: 30 }));
    await svc.backupNow();
    storage.corrupt('characters', charId, { id: charId, name: 123 });
    const restored: string[] = [];
    const svc2 = new LocalGameService(storage, content, { allowDev: true, now });
    svc2.onEvent((e) => restored.push(e.type));
    await svc2.init();
    expect(restored).toContain('save.restored');
    expect((await svc2.openCharacter(charId)).character.gold).toBe(30);
  });

  for (const ok of [true, false]) {
    it(`K-251231-902 · ${ok ? 'khôi phục được → save.restored, không save.error' : 'không khôi phục được → chỉ save.error, không báo đã khôi phục'}`, async () => {
      const storage = new MemoryStorage();
      const { svc, charId } = await setup(storage);
      await svc.backupNow();
      if (!ok) storage.readBackups = async () => [];
      storage.corrupt('characters', charId, { id: charId, name: 123 });
      const events: string[] = [];
      const svc2 = new LocalGameService(storage, content, { allowDev: true, now });
      svc2.onEvent((e) => events.push(e.type));
      await svc2.init();
      expect(events.filter((e) => e.startsWith('save.'))).toEqual([ok ? 'save.restored' : 'save.error']);
    });
  }

  it('bản sao lưu xoay vòng 2 khe', async () => {
    const storage = new MemoryStorage();
    const { svc } = await setup(storage);
    for (let i = 0; i < 5; i++) await svc.backupNow();
    expect((await storage.readBackups()).map((b) => b.slot).sort()).toEqual([0, 1]);
  });

  it('migration chạy tuần tự từng bước', () => {
    const steps = Array.from({ length: SAVE_VERSION }, (_, i) => ({
      from: i,
      migrate: (d: Record<string, unknown[]>) => ({ ...d, log: [...(d['log'] ?? []), i] }),
    }));
    expect(migrateData({}, 0, steps)['log']).toEqual(Array.from({ length: SAVE_VERSION }, (_, i) => i));
    expect(() => migrateData({}, -1, steps)).toThrow(/Thiếu bước/);
  });
});
