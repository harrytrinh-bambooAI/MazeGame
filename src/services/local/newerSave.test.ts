// K-251231-805 / cổng G8: máy gặp dữ liệu do bản game mới hơn ghi (vd quay lui bản) thì không được ghi đè.
import { getContent } from '@/content';
import { SAVE_VERSION } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const content = getContent();
let clock = 1_000;
const now = () => ++clock;

it('bản lưu số cao hơn: giữ nguyên dữ liệu và số phiên bản, không khôi phục bản sao cũ, báo lỗi', async () => {
  const storage = new MemoryStorage();
  const svc = new LocalGameService(storage, content, { allowDev: true, now });
  await svc.init();
  const c = await svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' });
  await svc.backupNow(); // bản sao cũ: 0 vàng
  await svc.openCharacter(c.id);
  await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: 'g', gold: 77 });
  await storage.setMeta('saveVersion', SAVE_VERSION + 1); // bản game mới hơn đã ghi
  const before = await storage.exportData();
  const backups = await storage.readBackups();

  const old = new LocalGameService(storage, content, { allowDev: true, now });
  const events: string[] = [];
  old.onEvent((e) => events.push(e.type));
  await old.init();

  expect(await storage.exportData()).toEqual(before);
  expect(await storage.getMeta('saveVersion')).toBe(SAVE_VERSION + 1);
  expect(await storage.readBackups()).toEqual(backups);
  expect(events).toEqual(['save.error']);
});
