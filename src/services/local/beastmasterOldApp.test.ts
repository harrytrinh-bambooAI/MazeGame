// K-260101-11 (K993 BT-13): phần chạy được bằng vitest. TC-099-9-6 đã có: party/cls4.test.ts «chủ thiếu cờ…», ui/lobbyStart.test.ts «Gọi Thú: khách đủ cờ…».
import { describe, expect, it, vi } from 'vitest';
import { ClassId } from '@/content';
import { MemoryStorage } from '@/storage/memoryStorage';
import { fnv1a } from '@/storage/saveBundle';
import { content, harness } from './testkit';

describe('BT-13 · app bản lưu 5 (0.9.8) nhập tệp bản 6 (AC-099-1-7, TC-099-1-10)', () => {
  it('từ chối với câu «hãy cập nhật game», dữ liệu đang có y nguyên', async () => {
    vi.resetModules();
    vi.doMock('@/domain/records', async (o) => ({ ...(await o<object>()), SAVE_VERSION: 5 }));
    const { LocalGameService } = await import('./LocalGameService'); // cùng mã, đóng vai app bản lưu 5
    vi.doUnmock('@/domain/records');
    const disk = new MemoryStorage();
    const svc = new LocalGameService(disk, content, { allowDev: true });
    await svc.init();
    await svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' });
    const before = await disk.exportData();
    const data = { ...before, characters: [] };
    const file = JSON.stringify({ format: 'mca-save', saveVersion: 6, exportedAt: 1, data, checksum: fnv1a(JSON.stringify(data)) });
    await expect(svc.importSave(file)).rejects.toThrow('File save từ phiên bản game mới hơn — hãy cập nhật game.');
    expect(await disk.exportData()).toEqual(before);
  });
});

describe('BT-13 · cls4 tắt: Balo của 5 nghề không có món Gọi Thú (AC-099-7-6, TC-099-7-6)', () => {
  it.each(ClassId.options.filter((c) => c !== 'beastmaster'))('%s: đồ khởi đầu và mọi món đang hiện không món nào cls4Only', async (cls) => {
    const h = await harness(new MemoryStorage(), cls);
    await h.ok('character.starterKit');
    const bag = [...h.view().items.values()];
    expect(bag.length).toBeGreaterThan(0);
    expect(bag.filter((i) => content.itemTemplates.get(i.templateId)!.cls4Only)).toEqual([]);
  });
});
