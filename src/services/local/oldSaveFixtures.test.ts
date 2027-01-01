// K-260101-22: bản lưu THẬT do mã v0.9.6 (bản 4) và 0.9.8 (rc/0.9.8, bản 5) xuất ra, mã ID / giờ đã thay bằng số giả.
// TC-100-1-2, TC-100-X-1 (AC-100-2-1, 8-6), TC-099-1-8, TC-099-X-1 (AC-099-1-6, 2-8).
import { describe, expect, it } from 'vitest';
import { SAVE_VERSION } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { fnv1a } from '@/storage/saveBundle';
import type { SaveBundle, SaveData } from '@/storage/types';
import { LocalGameService } from './LocalGameService';
import v4 from './fixtures/save-v096-v4.json';
import v5 from './fixtures/save-v098-v5.json';
import { content, now } from './testkit';

const FILES = [
  ['0.9.6 (bản 4)', v4, 4],
  ['0.9.8 (bản 5)', v5, 5],
] as const;
const D1 = '00000000-0000-4000-8000-000000000001';

/** Bỏ đúng hai thứ TC cho phép khác: `updatedAt` và số phiên bản. */
const strip = (data: unknown) => {
  const d = structuredClone(data) as SaveData;
  for (const c of d.characters) delete (c as { updatedAt?: number }).updatedAt;
  return d;
};
/** D1 thêm ⭐ vào tệp (bé trong tệp mẫu chưa có dấu thành thạo). */
function withStar(file: object): SaveBundle {
  const b = structuredClone(file) as SaveBundle;
  b.data.characters[0]!.flags['mastery:guardian:giao_xuyen_nay:2'] = true;
  b.checksum = fnv1a(JSON.stringify(b.data));
  return b;
}
async function service(storage = new MemoryStorage()) {
  const svc = new LocalGameService(storage, content, { allowDev: true, now });
  await svc.init();
  return { svc, storage };
}
const summary = (d: SaveData) => d.characters.map((c) => [c.name, c.classId, c.level, c.gold, d.items.filter((i) => i.charId === c.id).length, Object.keys(c.flags).filter((f) => f.startsWith('kitslot:')).sort()]);

describe.each(FILES)('tệp thật %s', (_n, file, version) => {
  it('tệp đúng là bản cũ, đủ D1 như TC (cấp 40, 12 345 vàng, 8 ô) và có 2 nhân vật', () => {
    expect([file.saveVersion, SAVE_VERSION]).toEqual([version, 6]);
    const d = file.data as unknown as SaveData;
    expect(d.characters).toHaveLength(2);
    const d1 = d.characters[0]!;
    expect([d1.id, d1.classId, d1.gender, d1.level, d1.gold, Object.keys(d1.equipment).length]).toEqual([D1, 'guardian', 'male', 40, 12345, 8]);
    expect(Object.keys(d1.flags).filter((f) => f.startsWith('kitslot:'))).toHaveLength(3);
  });

  it('nhập tệp: mọi trường giống hệt, mở lại 2 lần không đổi', async () => {
    const b = withStar(file);
    const { svc, storage } = await service();
    await svc.importSave(JSON.stringify(b));
    for (const c of b.data.characters) await svc.openCharacter(c.id);
    const out = JSON.parse(await svc.exportSave()) as SaveBundle;
    expect(out.saveVersion).toBe(SAVE_VERSION);
    expect(strip(out.data)).toEqual(strip(b.data));
    expect(summary(out.data)).toEqual(summary(b.data));
    const once = await storage.exportData();
    for (let i = 0; i < 2; i++) {
      const again = await service(storage);
      for (const c of b.data.characters) await again.svc.openCharacter(c.id);
      expect(await storage.exportData()).toEqual(once);
    }
  });

  it('mở máy đang có dữ liệu bản cũ: mọi trường giống hệt', async () => {
    const b = withStar(file);
    const disk = new MemoryStorage();
    await disk.replaceAll(structuredClone(b.data));
    await disk.setMeta('saveVersion', version);
    const { svc } = await service(disk);
    for (const c of b.data.characters) expect(await svc.openCharacter(c.id), c.name).toBeTruthy();
    expect(strip(await disk.exportData())).toEqual(strip(b.data));
    expect(await disk.getMeta('saveVersion')).toBe(SAVE_VERSION);
  });

  it('TC-099-X-1: sau khi nâng, tạo bé Gọi Thú rồi xuất, nhập lại: bé cũ y nguyên, bé mới còn đủ', async () => {
    const { svc } = await service();
    await svc.importSave(JSON.stringify(file));
    const kid = await svc.createCharacter({ name: 'Thú', classId: 'beastmaster', gender: 'female' }, { starterKit: true });
    const text = await svc.exportSave();
    const other = await service();
    await other.svc.importSave(text);
    await other.svc.openCharacter(kid.id);
    const data = strip(await other.storage.exportData());
    const old = strip(file.data);
    for (const c of old.characters) expect(data.characters.find((x) => x.id === c.id)).toEqual(c);
    for (const i of old.items) expect(data.items.find((x) => x.id === i.id)).toEqual(i);
    const me = data.characters.find((x) => x.id === kid.id)!;
    expect(me.classId).toBe('beastmaster');
    const weapon = data.items.find((i) => i.id === me.equipment.weapon)!;
    expect(weapon.templateId).toBe('forest_whistle');
  });
});

describe('TC-100-X-1 · chuỗi 4 → 5 → 6', () => {
  it('máy từng có bản 4, đã lên 5, mở ở bản 6: không mất trường nào so với tệp bản 4', async () => {
    // 0.9.8 mở dữ liệu bản 4 chỉ đổi số phiên bản (hai bước nâng 3→4→5 rỗng): dựng lại máy như vậy rồi mở bằng bản đang thử
    const disk = new MemoryStorage();
    await disk.replaceAll(structuredClone(v4.data) as unknown as SaveData);
    await disk.setMeta('saveVersion', 5);
    const { svc } = await service(disk);
    await svc.openCharacter(D1);
    expect(strip(await disk.exportData())).toEqual(strip(v4.data));
  });
});
