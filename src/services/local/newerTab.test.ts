// K-251231-838 L3: tab cũ đang mở không được ghi sau khi tab khác nâng số bản lưu (hai kết nối IndexedDB chung một kho).
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { getContent } from '@/content';
import { SAVE_VERSION } from '@/domain/records';
import { IdbStorage } from '@/storage/idbStorage';
import { LocalGameService } from './LocalGameService';

const content = getContent();
let clock = 1_000;
const now = () => ++clock;

async function oldTab() {
  const factory = new IDBFactory();
  const disk = await IdbStorage.open('t', factory);
  const svc = new LocalGameService(disk, content, { allowDev: true, now });
  const events: string[] = [];
  svc.onEvent((e) => events.push(e.type));
  await svc.init();
  const c = await svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' });
  await svc.openCharacter(c.id);
  const grant = (gold: number, requestId: string) => svc.dispatch({ type: 'dev.grant', charId: c.id, requestId, gold });
  return { factory, svc, events, charId: c.id, grant, other: await IdbStorage.open('t', factory) };
}
const snapshot = async (d: IdbStorage) => ({ data: await d.exportData(), version: await d.getMeta('saveVersion'), backups: await d.readBackups() });
type Tab = Awaited<ReturnType<typeof oldTab>>;

describe('tab khác nâng số bản lưu khi tab cũ còn mở', () => {
  it('cùng số: tự lưu, sao lưu, tạo, xoá, nhập bản lưu vẫn xuống ổ như cũ', async () => {
    const t = await oldTab();
    expect((await t.grant(5, 'a')).ok).toBe(true);
    await t.svc.backupNow();
    const more = await t.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true });
    await t.svc.importSave(await t.svc.exportSave());
    await t.svc.deleteCharacter(more.id);
    expect((await t.other.exportData()).characters.map((c) => [c.name, c.gold])).toEqual([['Kem', 5]]);
    expect((await t.other.readBackups()).length).toBeGreaterThan(0);
    expect(t.svc.newerData).toBe(false);
    expect(t.events).not.toContain('save.newer');
  });

  const writes: [string, (t: Tab) => Promise<unknown>][] = [
    ['tự lưu qua lệnh', (t) => t.grant(50, 'x')],
    ['sao lưu', (t) => t.svc.backupNow()],
    ['tạo nhân vật', (t) => t.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })],
    ['xoá nhân vật', (t) => t.svc.deleteCharacter(t.charId)],
    ['nhập bản lưu', async (t) => t.svc.importSave(await t.svc.exportSave())],
    ['xuất nhân vật để đồng bộ', (t) => t.svc.exportCharacter(t.charId)],
  ];
  it.each(writes)('%s: ổ đĩa không đổi, chuyển sang không lưu, báo save.newer một lần', async (_n, act) => {
    const t = await oldTab();
    await t.other.setMeta('saveVersion', SAVE_VERSION + 1);
    const before = await snapshot(t.other);
    await act(t);
    expect(await snapshot(t.other)).toEqual(before);
    expect(t.svc.newerData).toBe(true);
    expect(t.events.filter((e) => e === 'save.newer')).toEqual(['save.newer']);
  });

  it('nâng số chen giữa lúc init đọc và lúc ghi: không hạ số', async () => {
    const t = await oldTab();
    const disk = await IdbStorage.open('t', t.factory);
    const read = disk.exportData.bind(disk);
    let once = true;
    disk.exportData = async () => {
      const data = await read();
      if (once) {
        once = false;
        await t.other.setMeta('saveVersion', SAVE_VERSION + 1);
      }
      return data;
    };
    const svc = new LocalGameService(disk, content, { allowDev: true, now });
    await svc.init();
    expect(await t.other.getMeta('saveVersion')).toBe(SAVE_VERSION + 1);
    expect(svc.newerData).toBe(true);
  });
});
