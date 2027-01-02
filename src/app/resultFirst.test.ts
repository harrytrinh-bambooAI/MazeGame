// K-260101-409 (phương án 1 của K-153): thưởng ghi xong thì hiện màn kết quả, bản sao lưu chạy sau.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { BackupRecord } from '@/storage/types';
import { App } from './App';

const content = getContent();
const within = <T,>(p: Promise<T>, ms = 1000) => Promise.race([p.then(() => 'xong'), new Promise<string>((r) => setTimeout(() => r('kẹt'), ms))]);
const tick = () => new Promise((r) => setTimeout(r, 5));

/** Kho có công tắc cho lượt ghi bản sao: `hang` = đứng giữa chừng (như tắt app), `fail` = lỗi. */
class Slow extends MemoryStorage {
  mode: 'ok' | 'hang' | 'fail' = 'ok';
  writing = 0;
  most = 0;
  override async writeBackup(b: BackupRecord) {
    if (this.mode === 'hang') return new Promise<void>(() => {});
    if (this.mode === 'fail') throw new Error('đầy bộ nhớ');
    this.most = Math.max(this.most, ++this.writing);
    await tick();
    await super.writeBackup(b);
    this.writing--;
  }
}

let now = 1_000_000;
const make = (storage: MemoryStorage) => new LocalGameService(storage, content, { allowDev: false, now: () => ++now });
async function setup() {
  const storage = new Slow();
  const service = make(storage);
  await service.init();
  const c = await service.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true });
  await service.backupNow();
  const app = new App(service, content, 'memory', false);
  return { storage, service, app, charId: c.id };
}
const party = () => ({ info: { start: { level: 'gen:forest:abc12345', seed: 'hai-den' }, mySeat: 0 }, mySeat: 0, isHost: true, returned: false, session: {}, teamCard: () => ({ heroes: [] }), close: () => {} });
/** Các đường tới màn thắng qua `completeLevel`. */
const PATHS: [string, string, 'solo' | 'host' | 'client'][] = [
  ['ván thường', 'gen:forest:abc12345', 'solo'],
  ['màn làm tay', 'forest_01', 'solo'],
  ['hạ trùm', 'boss:forest', 'solo'],
  ['thử luyện', 'boss:forest|s=TL-guardian-10', 'solo'],
  ['ván đội, chủ', 'gen:forest:abc12345', 'host'],
  ['ván đội, khách', 'gen:forest:abc12345', 'client'],
];
async function win(t: Awaited<ReturnType<typeof setup>>, levelId: string, role: 'solo' | 'host' | 'client') {
  await t.app.play(t.charId, levelId);
  if (role !== 'solo') (t.app as unknown as { party: unknown }).party = { ...party(), isHost: role === 'host' };
  return t.app.completeLevel();
}

describe('K-409 màn kết quả không đợi sao lưu', () => {
  beforeEach(() => void vi.stubGlobal('location', new URL('http://localhost/')));

  it.each(PATHS)('%s: sao lưu đứng giữa chừng vẫn hiện màn, thưởng đã ghi', async (_, levelId, role) => {
    const t = await setup();
    t.storage.mode = 'hang';
    expect(await within(win(t, levelId, role))).toBe('xong');
    expect(t.app.store.get().screen).toBe('victory');
    const saved = (await t.storage.listCharacters())[0]!;
    expect(saved.fireflies).toBe(t.app.store.get().summary!.fireflies!.total);
    expect(saved.fireflies).toBeGreaterThan(0);
  });

  it('tắt app trong lúc sao lưu: lần mở sau không mất thưởng và tự sao lưu bù', async () => {
    const t = await setup();
    t.storage.mode = 'hang';
    await within(win(t, 'gen:forest:abc12345', 'solo'));
    const saved = (await t.storage.listCharacters())[0]!;
    const newest = async () => Math.max(...(await t.storage.readBackups()).map((b) => b.at));
    expect(await newest()).toBeLessThan(saved.updatedAt);
    t.storage.mode = 'ok'; // tiến trình cũ chết, mở lại app trên cùng kho
    const again = make(t.storage);
    await again.init();
    await vi.waitFor(async () => expect(await newest()).toBeGreaterThanOrEqual(saved.updatedAt));
    expect((await t.storage.listCharacters())[0]).toEqual(saved);
    const copy = (await t.storage.readBackups()).sort((a, b) => b.at - a.at)[0]!;
    expect(copy.bundle.data.characters[0]!.fireflies).toBe(saved.fireflies);
  });

  it('mở app khi bản sao đã mới nhất thì không sao lưu thêm', async () => {
    const t = await setup();
    const before = await t.storage.readBackups();
    await make(t.storage).init();
    await tick();
    await tick();
    expect(await t.storage.readBackups()).toEqual(before);
  });

  it('hai lượt sao lưu gọi liền nhau chạy lần lượt, ghi hai chỗ khác nhau', async () => {
    const t = await setup();
    await Promise.all([t.service.backupNow(), t.service.backupNow()]);
    expect(t.storage.most).toBe(1);
    expect((await t.storage.readBackups()).map((b) => b.slot).sort()).toEqual([0, 1]);
    const [a, b] = await t.storage.readBackups();
    expect(a!.at).not.toBe(b!.at);
  });

  it('sao lưu lỗi: màn kết quả vẫn hiện, lượt sau sao lưu được', async () => {
    const t = await setup();
    t.storage.mode = 'fail';
    expect(await within(win(t, 'gen:forest:abc12345', 'solo'))).toBe('xong');
    expect(t.app.store.get().screen).toBe('victory');
    await tick();
    t.storage.mode = 'ok';
    await expect(t.service.backupNow()).resolves.toBeUndefined();
  });

  it('thua / thắng «Giữ Cổng»: bảng hiện trước khi sao lưu xong', async () => {
    const t = await setup();
    await t.app.play(t.charId, 'hold:gate:forest:abc12345');
    t.storage.mode = 'hang';
    void t.app.holdWin('run:hold-x-0:win', true);
    await vi.waitFor(() => expect(t.app.store.get().holdEnd).toMatchObject({ won: true, pending: false }));
  });
});
