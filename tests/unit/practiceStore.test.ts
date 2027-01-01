// K-260101-102 DN-11 (TECH-100 7, AC-100-6-4): đang thử nghề thì không có gì được ghi. So TOÀN BỘ kho trước và sau.
import { describe, expect, it, vi } from 'vitest';
import type { CharacterView } from '@/domain/commands/types';
import { content, factories, harness, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { LocalAccountStore } from '@/app/accountId';
import { serviceBridge, SyncedAccountStore, type AccountApi } from '@/app/accountServer';
import type { StorageAdapter } from '@/storage/types';

// Đủ mọi lệnh đang đăng ký (registry): lệnh mới thêm sau này cũng đi qua cùng một cửa `dispatch`.
const COMMANDS = [
  'character.rest', 'character.change', 'character.starterKit', 'character.playtime', 'character.fireflies', 'boss.pick', 'pet.choose', 'pet.skin',
  'mapskin.choose', 'cart.name', 'craft.sparkle', 'dev.grant', 'reward.claim', 'item.equip', 'item.unequip', 'item.setFlags', 'item.sell', 'sales.buyback',
  'sales.trim', 'grants.trim', 'autosell.setPolicy', 'autosell.apply', 'inventory.useConsumable', 'shop.open', 'shop.buy', 'shop.pin', 'shop.unpin',
  'shop.buyConsumable', 'craft.make', 'craft.exchangeBadges', 'quest.workshopUnlock', 'maze.save', 'maze.end', 'region.leave', 'story.mark',
  'story.ending', 'skill.upgrade', 'skill.booksToPages', 'skill.learnVariant', 'skill.setForm', 'kit.setSlot', 'talent.buy', 'talent.pick',
  'talent.respec', 'talent.mastery', 'rune.craft', 'rune.equip', 'cheat.apply', 'trade.prepare', 'trade.commit', 'trade.abort',
];

const dump = async (s: StorageAdapter) => ({
  data: await s.exportData(),
  saveVersion: await s.getMeta('saveVersion'),
  restored: await s.getMeta('autoRestored'),
  backups: await s.readBackups(),
});
const WRITES = ['commit', 'deleteCharacter', 'replaceAll', 'setMeta', 'writeBackup'] as const;
/** Nhân vật tạm tối thiểu: đổi nghề, để thấy `view()` trả bản tạm. */
const asRanger = (v: CharacterView): CharacterView => ({ ...v, character: { ...v.character, classId: 'ranger', gold: 999_999 } });

async function played(make: () => Promise<StorageAdapter>) {
  const storage = await make();
  const h = await harness(storage, 'guardian');
  await h.ok('dev.grant', { gold: 500, level: 20 });
  await h.ok('character.starterKit');
  await h.ok('maze.save', { mazeKey: 'active', levelId: 'gen:forest:s1|t=forest_path|d=medium', seed: 's1', runId: 'r1', state: { x: 1 } });
  await h.svc.backupNow();
  return h;
}

describe.each(factories)('Phòng Thử: kho không đổi · $name', ({ make }) => {
  it('mọi lệnh và mọi đường ghi của dịch vụ bị chặn; không một lần gọi xuống kho', async () => {
    const h = await played(make);
    const before = await dump(h.storage);
    const file = await h.svc.exportSave();
    const one = await h.svc.exportCharacter(h.charId);
    const spies = WRITES.map((m) => vi.spyOn(h.storage, m));

    h.svc.startTrial(h.charId, asRanger);
    expect(h.svc.inTrial).toBe(true);
    expect(h.svc.view(h.charId)!.character.classId).toBe('ranger');
    for (const type of COMMANDS) {
      const r = await h.run(type, { gold: 9, mazeKey: 'active', levelId: 'village', consumableId: 'hp_potion', classId: 'mage', amount: 5, ms: 5000 });
      expect(r, type).toMatchObject({ ok: false, error: { code: 'TRIAL' } });
    }
    await h.svc.openCharacter(h.charId);
    await expect(h.svc.createCharacter({ name: 'Khác', classId: 'mage', gender: 'male' })).rejects.toThrow();
    await expect(h.svc.deleteCharacter(h.charId)).rejects.toThrow();
    await expect(h.svc.importSave(file)).rejects.toThrow();
    await expect(h.svc.importCharacter(one)).rejects.toThrow();
    await h.svc.backupNow();
    await h.svc.clearAutoRestored(h.charId);
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    // Xuất bản lưu (đường của đồng bộ) đọc từ kho: không thấy nhân vật tạm.
    expect(JSON.parse(await h.svc.exportCharacter(h.charId)).character.classId).toBe('guardian');
    expect(await dump(h.storage)).toEqual(before);

    h.svc.endTrial();
    expect(h.svc.inTrial).toBe(false);
    expect(h.svc.view(h.charId)!.character).toEqual(before.data.characters[0]);
    await h.ok('dev.grant', { gold: 1 }); // thử xong thì ghi lại được
    expect((await h.storage.exportData()).characters[0]!.gold).toBe(before.data.characters[0]!.gold + 1);
  });

  it('tắt app / tải lại giữa lúc thử: mở lại thấy đúng nhân vật thật, kho y nguyên', async () => {
    const h = await played(make);
    const before = await dump(h.storage);
    h.svc.startTrial(h.charId, asRanger);
    await h.run('dev.grant', { gold: 1 });
    // Không gọi endTrial: trang bị đóng ngang.
    const svc = new LocalGameService(h.storage, content, { allowDev: true, now });
    await svc.init();
    await svc.openCharacter(h.charId);
    expect(svc.inTrial).toBe(false);
    expect(svc.view(h.charId)!.character).toEqual(before.data.characters[0]);
    expect(await dump(h.storage)).toEqual(before);
  });
});

describe('Phòng Thử: đồng bộ máy chủ', () => {
  it('đang thử thì không hỏi, không đẩy, không kéo; mất mạng cũng vậy', async () => {
    const h = await played(factories[0]!.make);
    const calls: string[] = [];
    const api: AccountApi = {
      create: async () => (calls.push('create'), Promise.reject(new Error('offline'))),
      get: async () => (calls.push('get'), Promise.reject(new Error('offline'))),
      put: async () => (calls.push('put'), Promise.reject(new Error('offline'))),
    };
    const m = new Map<string, string>();
    const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
    const local = new LocalAccountStore(kv);
    const acc = new SyncedAccountStore(local, api, serviceBridge(() => h.svc), kv);
    await local.adopt(h.charId, 'ABCD1');
    const saved = new Map(m);
    h.svc.startTrial(h.charId, asRanger);
    expect(await acc.sync(h.charId)).toBe('skipped');
    expect(await acc.push(h.charId)).toBe(false);
    expect(calls).toEqual([]);
    expect(m).toEqual(saved);
    h.svc.endTrial();
  });
});
