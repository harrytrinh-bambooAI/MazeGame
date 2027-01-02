// K-260101-419: «đọc cả kho, chờ, ghi lại cả kho» không được nuốt lệnh ghi xen giữa (bé khác, chính bé, thẻ khác).
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { StorageAdapter } from '@/storage/types';
import { LocalGameService } from './LocalGameService';

const content = getContent();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let clock = 1_000_000;
const now = () => ++clock;
let seq = 0;

type Open = () => Promise<StorageAdapter>;
const KINDS: [string, () => Open][] = [
  ['IndexedDB', () => { const f = new IDBFactory(); return () => IdbStorage.open('race', f); }],
  ['bộ nhớ', () => { const m = new MemoryStorage(); return async () => m; }],
];

async function tab(open: Open) {
  const storage = await open();
  const svc = new LocalGameService(storage, content, { allowDev: true, now });
  await svc.init();
  return { storage, svc };
}
async function setup(open: Open) {
  const t = await tab(open);
  const ids: string[] = [];
  for (const name of ['Bơ', 'Sữa']) ids.push((await t.svc.createCharacter({ name, classId: 'guardian', gender: 'male' }, { starterKit: true })).id);
  await t.svc.backupNow();
  return { ...t, a: ids[0]!, b: ids[1]! };
}
const gold = async (s: StorageAdapter, id: string) => (await s.listCharacters()).find((c) => c.id === id)?.gold;
async function grant(svc: LocalGameService, charId: string, n = 7) {
  await svc.openCharacter(charId);
  const r = await svc.dispatch({ type: 'dev.grant', charId, requestId: `g${++seq}`, gold: n });
  expect(r.ok).toBe(true);
}
/** Chạy `during` giữa chừng lượt gọi đầu tiên của một hàm kho, rồi chờ thêm `ms`. */
function inject<K extends 'writeBackup' | 'setMeta' | 'exportData' | 'commit'>(s: StorageAdapter, key: K, ms: number, during: () => Promise<unknown>, after = false) {
  const own = s as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>;
  const orig = own[key]!.bind(s);
  own[key] = async (...args) => {
    own[key] = orig;
    const out = after ? await orig(...args) : undefined;
    await during();
    await sleep(ms);
    return after ? out : orig(...args);
  };
}

describe.each(KINDS)('K-419 %s', (_, make) => {
  describe.each([8, 30, 80])('ghi chậm %i ms', (ms) => {
    it('kéo bản của bé A: lệnh bé B ghi xen giữa còn nguyên', async () => {
      const t = await setup(make());
      const save = await t.svc.exportCharacter(t.a);
      const before = (await gold(t.storage, t.b))!;
      inject(t.storage, 'writeBackup', ms, () => grant(t.svc, t.b));
      await t.svc.importCharacter(save);
      expect(await gold(t.storage, t.b)).toBe(before + 7);
    });

    it('kéo bản của bé A: bé A ghi xen giữa thì không đè, báo lại để lượt sau chọn', async () => {
      const t = await setup(make());
      const snap = JSON.parse(await t.svc.exportCharacter(t.a)) as { character: { gold: number } };
      const server = { ...snap, character: { ...snap.character, gold: 999 } };
      const before = (await gold(t.storage, t.a))!;
      inject(t.storage, 'writeBackup', ms, () => grant(t.svc, t.a));
      await expect(t.svc.importCharacter(JSON.stringify(server), { unchangedFrom: snap })).rejects.toThrow();
      expect(await gold(t.storage, t.a)).toBe(before + 7);
      await grant(t.svc, t.a, 1); // phiên của bé vẫn chơi tiếp được
    });

    it('bé A lưu mê cung xen giữa (giờ sửa nhân vật không đổi) cũng không bị đè', async () => {
      const t = await setup(make());
      const snap = JSON.parse(await t.svc.exportCharacter(t.a)) as object;
      inject(t.storage, 'writeBackup', ms, async () => {
        await t.svc.openCharacter(t.a);
        const r = await t.svc.dispatch({ type: 'maze.save', charId: t.a, requestId: `m${++seq}`, mazeKey: 'k', levelId: 'forest_01', seed: 's', runId: 'r1', state: {} });
        expect(r.ok).toBe(true);
      });
      await expect(t.svc.importCharacter(snap && JSON.stringify(snap), { unchangedFrom: snap })).rejects.toThrow();
      expect((await t.storage.loadCharacterState(t.a))!.mazes).toHaveLength(1);
    });

    it('không có gì xen giữa: bản kéo về được nhận', async () => {
      const t = await setup(make());
      const snap = JSON.parse(await t.svc.exportCharacter(t.a)) as { character: { gold: number } };
      await t.svc.importCharacter(JSON.stringify({ ...snap, character: { ...snap.character, gold: 999 } }), { unchangedFrom: snap });
      expect(await gold(t.storage, t.a)).toBe(999);
    });

    it('mở app gặp bé A hỏng: thẻ khác ghi cho bé B trong lúc khôi phục, không mất', async () => {
      const open = make();
      const t = await setup(open);
      const other = await tab(open);
      const c = (await t.storage.listCharacters()).find((x) => x.id === t.a)!;
      await t.storage.commit([{ store: 'characters', op: 'put', value: { ...c, gold: -5 } }]);
      const before = (await gold(t.storage, t.b))!;
      const s = await open();
      inject(s, 'setMeta', ms, () => grant(other.svc, t.b));
      await new LocalGameService(s, content, { allowDev: true, now }).init();
      expect(await gold(s, t.a)).toBeGreaterThanOrEqual(0);
      expect(await gold(s, t.b)).toBe(before + 7);
    });

    it('mở app nâng bản lưu: thẻ khác ghi sau khi đã đọc kho, không mất', async () => {
      const open = make();
      const t = await setup(open);
      const other = await tab(open);
      await t.storage.setMeta('saveVersion', 2);
      const before = (await gold(t.storage, t.b))!;
      const s = await open();
      inject(s, 'exportData', ms, () => grant(other.svc, t.b), true);
      await new LocalGameService(s, content, { allowDev: true, now }).init();
      expect(await gold(s, t.b)).toBe(before + 7);
    });

    it('xoá bé A trong lúc lệnh của bé đang ghi: không sống lại, bé B nguyên', async () => {
      const t = await setup(make());
      await t.svc.openCharacter(t.a);
      let del: Promise<unknown> = Promise.resolve();
      inject(t.storage, 'commit', ms, async () => void (del = t.svc.deleteCharacter(t.a)));
      await t.svc.dispatch({ type: 'dev.grant', charId: t.a, requestId: `d${++seq}`, gold: 7 });
      await del;
      expect((await t.storage.listCharacters()).map((x) => x.id)).toEqual([t.b]);
      expect((await t.storage.exportData()).stacks.filter((x) => x.charId === t.a)).toHaveLength(0);
    });

    it('sao lưu bù: lệnh ghi xen giữa không bị ghi đè', async () => {
      const t = await setup(make());
      const before = (await gold(t.storage, t.b))!;
      inject(t.storage, 'writeBackup', ms, () => grant(t.svc, t.b));
      await t.svc.backupNow();
      expect(await gold(t.storage, t.b)).toBe(before + 7);
    });
  });
});

// K-260101-439 (F-1 của K-426): mở lại bé đúng lúc đang đợi lệnh ghi dở không được để lại phiên cũ.
describe.each(KINDS)('K-439 %s', (_, make) => {
  /** Bé A có một lệnh +100 đang ghi dở; `release` cho ghi xong. */
  async function pending(ms: number) {
    const t = await setup(make());
    await t.svc.openCharacter(t.a);
    const before = (await gold(t.storage, t.a))!;
    const snap = JSON.parse(await t.svc.exportCharacter(t.a)) as object;
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    inject(t.storage, 'commit', 0, () => gate);
    const first = t.svc.dispatch({ type: 'dev.grant', charId: t.a, requestId: `p${++seq}`, gold: 100 });
    await sleep(ms);
    return { ...t, before, snap, release, first };
  }
  const add7 = (svc: LocalGameService, charId: string) => svc.dispatch({ type: 'dev.grant', charId, requestId: `p${++seq}`, gold: 7 });

  describe.each([8, 30, 80])('ghi chậm %i ms', (ms) => {
    it('nhận bản lưu: mở lại bé trong lúc đợi, lệnh kế không đè thưởng vừa nhận', async () => {
      const t = await pending(ms);
      const pull = t.svc.importCharacter(JSON.stringify(t.snap), { unchangedFrom: t.snap }).catch((e: unknown) => e);
      await sleep(ms);
      const reopen = t.svc.openCharacter(t.a);
      await sleep(ms);
      t.release();
      await Promise.all([t.first, pull, reopen]);
      expect((await add7(t.svc, t.a)).ok).toBe(true);
      expect(await gold(t.storage, t.a)).toBe(t.before + 107);
    });

    it('nhận bản lưu: mở lại rồi bấm NGAY khi lệnh cũ chưa ghi xong cũng không mất', async () => {
      const t = await pending(ms);
      const pull = t.svc.importCharacter(JSON.stringify(t.snap), { unchangedFrom: t.snap }).catch((e: unknown) => e);
      await sleep(ms);
      const play = t.svc.openCharacter(t.a).then(() => add7(t.svc, t.a));
      await sleep(ms);
      t.release();
      await Promise.all([t.first, pull, play]);
      expect(await gold(t.storage, t.a)).toBe(t.before + 107);
    });

    it('xoá bé: mở lại trong lúc đợi, lệnh kế không làm bé sống lại', async () => {
      const t = await pending(ms);
      const del = t.svc.deleteCharacter(t.a);
      await sleep(ms);
      const reopen = t.svc.openCharacter(t.a).catch(() => {});
      await sleep(ms);
      t.release();
      await Promise.all([t.first, del, reopen]);
      expect((await add7(t.svc, t.a)).ok).toBe(false);
      expect((await t.storage.listCharacters()).map((x) => x.id)).toEqual([t.b]);
    });

    it('phụ huynh nhập tệp cả máy: lệnh đang ghi dở không đè lên tệp vừa nhập', async () => {
      const t = await setup(make());
      const file = await t.svc.exportSave();
      const before = (await gold(t.storage, t.a))!;
      await t.svc.openCharacter(t.a);
      let load: Promise<unknown> = Promise.resolve();
      inject(t.storage, 'commit', ms, async () => {
        load = t.svc.importSave(file);
        await sleep(ms);
      });
      await add7(t.svc, t.a);
      await load;
      expect(await gold(t.storage, t.a)).toBe(before);
    });

    it('kho đang đọc phiên thì bản máy chủ vào: phiên không giữ bản đọc cũ', async () => {
      const t = await setup(make());
      const svc = new LocalGameService(t.storage, content, { allowDev: true, now }); // app vừa mở: chưa bé nào có phiên
      await svc.init();
      const snap = JSON.parse(await svc.exportCharacter(t.a)) as { character: { gold: number } };
      let release!: () => void;
      const gate = new Promise<void>((r) => (release = r));
      const load = t.storage.loadCharacterState.bind(t.storage);
      t.storage.loadCharacterState = async (id) => {
        t.storage.loadCharacterState = load;
        const old = await load(id);
        await gate;
        return old;
      };
      const opening = svc.openCharacter(t.a);
      await sleep(ms);
      await svc.importCharacter(JSON.stringify({ ...snap, character: { ...snap.character, gold: 999 } }));
      release();
      await opening;
      expect((await add7(svc, t.a)).ok).toBe(true);
      expect(await gold(t.storage, t.a)).toBe(1006);
    });

    it('ghi lỗi lúc kéo bản về (đầy bộ nhớ): bé đang mở vẫn chơi tiếp được', async () => {
      const t = await setup(make());
      await t.svc.openCharacter(t.a);
      const snap = await t.svc.exportCharacter(t.a);
      const orig = t.storage.rewrite.bind(t.storage);
      t.storage.rewrite = async () => {
        t.storage.rewrite = orig;
        await sleep(ms);
        throw new Error('đầy bộ nhớ');
      };
      await expect(t.svc.importCharacter(snap)).rejects.toThrow('đầy');
      expect((await add7(t.svc, t.a)).ok).toBe(true);
    });
  });
});
