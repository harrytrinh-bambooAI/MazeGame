// Chạy ở bản sao rc/0.9.8 @ 6b46091e (TC-099-1-10).
import { expect, it } from 'vitest';
import { SAVE_VERSION } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { fnv1a } from '@/storage/saveBundle';
import { content, harness } from './testkit';

it('tệp bản 6 nhập vào app 0.9.8: từ chối, dữ liệu không đổi', async () => {
  const h = await harness(new MemoryStorage(), 'mage');
  await h.ok('character.starterKit');
  const before = await h.storage.exportData();
  const data = structuredClone(before) as any;
  data.characters[0].classId = 'beastmaster';
  const bundle = { format: 'mca-save', saveVersion: 6, exportedAt: 1, data, checksum: fnv1a(JSON.stringify(data)) };
  let msg = '';
  try { await (h.svc as any).importSave(JSON.stringify(bundle)); } catch (e) { msg = (e as Error).message; }
  expect(msg).toBe('File save từ phiên bản game mới hơn — hãy cập nhật game.');
  expect(await h.storage.exportData()).toEqual(before);
  process.stdout.write(`@@ 1-10 ${JSON.stringify({ appSaveVersion: SAVE_VERSION, chars: before.characters!.length, msg, unchanged: true })}\n`);
  void content;
});
