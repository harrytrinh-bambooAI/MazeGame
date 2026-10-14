import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { Rng } from '@/core/rng';
import { uuidFrom } from '@/core/ids';
import type { RewardResult } from '@/domain/commands/rewardCommands';
import { bagCounts, queryEquipment } from '@/domain/inventory/query';
import { getTemplate, makeItemRecord, rollItemSpec } from '@/domain/items/items';
import { SAVE_VERSION, type Change } from '@/domain/records';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import { fnv1a } from '@/storage/saveBundle';
import { LocalGameService } from './LocalGameService';
import { content, now } from './testkit';

describe('BAG-01 · balo rất lớn', () => {
  it('100.000 món: vẫn nhặt được, không báo đầy, truy vấn trang nhanh', async () => {
    const storage = new MemoryStorage();
    const svc = new LocalGameService(storage, content, { allowDev: true, now });
    await svc.init();
    const c = await svc.createCharacter({ name: 'Kho', classId: 'guardian', gender: 'male' });
    const rng = new Rng('bag');
    const templates = content.itemTemplateList.filter((t) => !t.craftOnly);
    const changes: Change[] = [];
    for (let i = 0; i < 100_000; i++) {
      const t = templates[i % templates.length]!;
      const spec = rollItemSpec(content, rng, { template: t, level: t.minLevel, rarity: 'common', forClass: null });
      changes.push({ store: 'items', op: 'put', value: makeItemRecord(spec, { id: uuidFrom(rng), charId: c.id, source: 'DROP', now: i }) });
    }
    await storage.commit(changes);
    const view = await svc.openCharacter(c.id);
    expect(view.items.size).toBe(100_000);

    let t0 = performance.now();
    let got = 0;
    for (let i = 0; i < 30; i++) {
      const r = await svc.dispatch<RewardResult>({
        type: 'reward.claim',
        charId: c.id,
        requestId: `big-${i}`,
        source: { kind: 'chest', key: `big:${i}`, regionId: 'forest', level: 5, tier: 'treasure' },
      });
      expect(r.ok).toBe(true);
      if (r.ok) got += r.value.items.length;
    }
    const claimMs = (performance.now() - t0) / 30;
    expect(got).toBeGreaterThanOrEqual(30); // kho báu luôn có đồ
    expect(svc.view(c.id)!.items.size).toBe(100_000 + got);

    t0 = performance.now();
    const page = queryEquipment(content, svc.view(c.id)!, { slot: 'weapon', search: 'kiem' }, { offset: 100, limit: 50 });
    const all = queryEquipment(content, svc.view(c.id)!, {}, { offset: 0, limit: 50 });
    const queryMs = performance.now() - t0;
    expect(page.items).toHaveLength(50);
    expect(page.items.every((i) => getTemplate(content, i.templateId).name.startsWith('Kiếm'))).toBe(true);
    expect(all.total).toBe(100_000 + got);
    expect(bagCounts(svc.view(c.id)!).equipment).toBe(100_000 + got);
    // Ngân sách thoáng cho máy CI chậm; đo thực tế ghi ở báo cáo.
    expect(claimMs).toBeLessThan(250);
    expect(queryMs).toBeLessThan(1_500);
  }, 120_000);
});

describe('nâng phiên bản save v1 → v2', () => {
  const v1Char = {
    id: 'c1',
    name: 'Cũ',
    classId: 'guardian',
    gender: 'male',
    level: 3,
    exp: 10,
    gold: 55,
    hp: 100,
    mana: 40,
    unlockedRegions: ['village', 'forest'],
    flags: {},
    equipment: { weapon: 'i1' },
    petId: null,
    teleports: ['village'],
    createdAt: 1,
    updatedAt: 1,
    contentVersion: 1,
  };
  const v1Item = {
    id: 'i1',
    charId: 'c1',
    templateId: 'forest_sword',
    level: 1,
    rarity: 'common',
    slot: 'weapon',
    setId: null,
    stats: [{ stat: 'atk', value: 4 }],
    source: 'STARTER',
    locked: false,
    favorite: false,
    isNew: false,
    state: 'OWNED',
    acquiredAt: 1,
  };

  it('IndexedDB v1 (schema bước 1) → mở game: thêm store mới + nâng bản ghi, không coi là hỏng', async () => {
    const factory = new IDBFactory();
    // Dựng DB đúng như bản v1 cũ.
    await new Promise<void>((resolve, reject) => {
      const open = factory.open('old', 1);
      open.onupgradeneeded = () => {
        const db = open.result;
        db.createObjectStore('characters');
        db.createObjectStore('items').createIndex('charId', 'charId');
        db.createObjectStore('stacks').createIndex('charId', 'charId');
        db.createObjectStore('ledger').createIndex('charId', 'charId');
        db.createObjectStore('grants').createIndex('charId', 'charId');
        db.createObjectStore('meta');
        db.createObjectStore('backups');
      };
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction(['characters', 'items', 'meta'], 'readwrite');
        tx.objectStore('characters').put(v1Char, 'c1');
        tx.objectStore('items').put(v1Item, 'i1');
        tx.objectStore('meta').put(1, 'saveVersion');
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
      open.onerror = () => reject(open.error);
    });
    const storage = await IdbStorage.open('old', factory);
    const svc = new LocalGameService(storage, content, { allowDev: true, now });
    const events: string[] = [];
    svc.onEvent((e) => events.push(e.type));
    await svc.init();
    expect(events).not.toContain('save.restored');
    expect(await storage.getMeta('saveVersion')).toBe(SAVE_VERSION);
    const v = await svc.openCharacter('c1');
    expect(v.character).toMatchObject({ gold: 55, autosell: { enabled: false, rarities: ['common'] } });
    expect(v.items.get('i1')).toMatchObject({ affixes: [], paidPrice: null, junk: false });
    expect(v.sales.size).toBe(0);
    expect(v.mazes.size).toBe(0);
    // Dùng được ngay với lệnh mới.
    const r = await svc.dispatch({ type: 'shop.open', charId: 'c1', requestId: 'x' });
    expect(r.ok).toBe(true);
  });

  it('nhập file save v1 → tự nâng lên v2', async () => {
    const data = { characters: [v1Char], items: [v1Item], stacks: [], ledger: [], grants: [] };
    const bundle = { format: 'mca-save', saveVersion: 1, exportedAt: 1, data, checksum: fnv1a(JSON.stringify(data)) };
    const storage = new MemoryStorage();
    const svc = new LocalGameService(storage, content, { allowDev: true, now });
    await svc.init();
    await svc.importSave(JSON.stringify(bundle));
    const v = await svc.openCharacter('c1');
    expect(v.character.autosell.enabled).toBe(false);
    expect(v.items.get('i1')!.affixes).toEqual([]);
  });
});
