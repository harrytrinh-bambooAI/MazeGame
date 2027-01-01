// K-251231-936: thẻ chạy mã 0.9.x còn mở trên cùng máy không được ghi đè kho của bản mới; bản mới không treo khi bị chặn.
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { IdbStorage } from '@/storage/idbStorage';

const wait = <T>(r: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

/** Đúng cách mã 0.9.0–0.9.8 mở kho: số cấu trúc 2, có (hoặc không) tự đóng khi thẻ khác nâng số. */
async function openAs096(factory: IDBFactory, closes = true) {
  const open = factory.open('t', 2);
  open.onupgradeneeded = () => {
    for (const s of ['characters', 'items', 'stacks', 'ledger', 'grants', 'meta', 'backups', 'sales', 'shops', 'mazes']) {
      const os = open.result.createObjectStore(s);
      if (!['characters', 'meta', 'backups'].includes(s)) os.createIndex('charId', 'charId');
    }
  };
  const db = await wait(open);
  if (closes) db.onversionchange = () => db.close();
  return db;
}
const write = (db: IDBDatabase, gold: number) => wait(db.transaction('meta', 'readwrite').objectStore('meta').put(gold, 'gold'));

describe('thẻ mã cũ và bản mới chung một kho', () => {
  it('thẻ cũ mở trước: bản mới mở là thẻ cũ hết ghi được, dữ liệu giữ nguyên', async () => {
    const factory = new IDBFactory();
    const old = await openAs096(factory);
    await write(old, 500);
    const disk = await IdbStorage.open('t', factory);
    await disk.setMeta('gold', 1500);
    expect(() => old.transaction('meta', 'readwrite')).toThrow(expect.objectContaining({ name: 'InvalidStateError' }));
    expect(await disk.getMeta('gold')).toBe(1500);
  });

  it('bản mới mở trước: mã cũ không mở được kho nữa', async () => {
    const factory = new IDBFactory();
    await (await IdbStorage.open('t', factory)).setMeta('gold', 1500);
    await expect(openAs096(factory)).rejects.toMatchObject({ name: 'VersionError' });
  });

  it('thẻ cũ chưa chịu đóng kho: báo onBlocked, đóng xong thì mở tiếp, dữ liệu còn', async () => {
    const factory = new IDBFactory();
    const old = await openAs096(factory, false);
    await write(old, 500);
    let blocked = 0;
    const disk = await IdbStorage.open('t', factory, () => {
      blocked++;
      old.close();
    });
    expect(blocked).toBe(1);
    expect(await disk.getMeta('gold')).toBe(500);
  }, 5_000);
});
