// K-251231-805 / 825 (PD-761, cổng G8): máy gặp dữ liệu do bản game mới hơn ghi thì KHÔNG ghi gì vào dữ liệu đó.
import { getContent } from '@/content';
import { SAVE_VERSION } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { StorageAdapter } from '@/storage/types';
import { LocalGameService } from './LocalGameService';

const content = getContent();
let clock = 1_000;
const now = () => ++clock;
const make = (storage: StorageAdapter) => new LocalGameService(storage, content, { allowDev: true, now });

/** Ổ đĩa đã bị bản mới hơn ghi: 1 nhân vật 77 vàng, bản sao cũ 0 vàng. */
async function newerDisk() {
  const disk = new MemoryStorage();
  const svc = make(disk);
  await svc.init();
  const c = await svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' });
  await svc.backupNow();
  await svc.openCharacter(c.id);
  await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: 'g', gold: 77 });
  await disk.setMeta('saveVersion', SAVE_VERSION + 1);
  return { disk, charId: c.id };
}
const snapshot = async (d: StorageAdapter) => ({ data: await d.exportData(), version: await d.getMeta('saveVersion'), backups: await d.readBackups() });

async function open(disk: StorageAdapter) {
  const svc = make(disk);
  const events: string[] = [];
  svc.onEvent((e) => events.push(e.type));
  await svc.init();
  return { svc, events };
}

describe('dữ liệu trên máy mới hơn app', () => {
  it('mở app: báo save.newer, không khôi phục bản sao, không hạ số; mở lần hai cũng vậy', async () => {
    const { disk } = await newerDisk();
    const before = await snapshot(disk);
    for (let i = 0; i < 2; i++) {
      const { svc, events } = await open(disk);
      expect(events).toEqual(['save.newer']);
      expect(svc.newerData).toBe(true);
    }
    expect(await snapshot(disk)).toEqual(before);
  });

  it('dữ liệu bản cũ coi là hỏng (bản ghi lạ) cũng không khôi phục đè', async () => {
    const { disk } = await newerDisk();
    await disk.commit([{ store: 'stacks', op: 'put', value: { charId: 'khong-co', key: 'mat:moss_shard', qty: 1 } as never }]);
    const before = await snapshot(disk);
    await open(disk);
    expect(await snapshot(disk)).toEqual(before);
  });

  it('chơi, tạo, xoá, sao lưu, nhập bản lưu: chạy trong bộ nhớ, ổ đĩa không đổi', async () => {
    const { disk, charId } = await newerDisk();
    const before = await snapshot(disk);
    const { svc } = await open(disk);
    await svc.openCharacter(charId);
    const r = await svc.dispatch({ type: 'dev.grant', charId, requestId: 'g2', gold: 5 });
    expect(r.ok).toBe(true);
    expect(svc.view(charId)!.character.gold).toBe(82);
    const other = await svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true });
    await svc.backupNow();
    const one = await svc.exportCharacter(charId);
    await svc.deleteCharacter(other.id);
    await svc.importCharacter(one);
    await svc.importSave(await svc.exportSave());
    expect(await snapshot(disk)).toEqual(before);
  });

  it('số bằng app: ghi xuống ổ như thường', async () => {
    const { disk, charId } = await newerDisk();
    await disk.setMeta('saveVersion', SAVE_VERSION);
    const { svc, events } = await open(disk);
    expect(events).toEqual([]);
    await svc.openCharacter(charId);
    await svc.dispatch({ type: 'dev.grant', charId, requestId: 'g3', gold: 5 });
    expect((await disk.exportData()).characters[0]!.gold).toBe(82);
  });
});
