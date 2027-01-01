// K-251231-954 DN-1 (TECH-100 mục 3.1): Tủ đồ nghề `outfits` trong bản lưu 6.
import { describe, expect, it } from 'vitest';
import { ClassId, SlotId } from '@/content';
import { CharacterRecord, SAVE_VERSION } from '@/domain/records';
import { makeCharacterBundle } from '@/storage/characterBundle';
import { MemoryStorage } from '@/storage/memoryStorage';
import { fnv1a, readBundle, validateData } from '@/storage/saveBundle';
import type { SaveData } from '@/storage/types';
import { content, harness } from './testkit';

const bundleOf = (data: SaveData, saveVersion = SAVE_VERSION) => ({ format: 'mca-save', saveVersion, exportedAt: 1, data, checksum: fnv1a(JSON.stringify(data)) });

async function played() {
  const storage = new MemoryStorage();
  const h = await harness(storage, 'guardian');
  await h.ok('character.starterKit');
  const g = await h.ok<{ itemIds: string[] }>('dev.grant', { gold: 500, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });
  return { storage, h, helmet: g.itemIds[0]! };
}

/** Ghi thẳng vào ổ (chưa có lệnh đổi nghề): `outfits` cho nhân vật thử. */
async function putOutfits(storage: MemoryStorage, outfits: unknown) {
  const data = await storage.exportData();
  data.characters[0] = { ...data.characters[0]!, outfits } as SaveData['characters'][number];
  await storage.replaceAll(data);
  return data;
}

describe('bản lưu chưa có outfits (AC-100-2-1)', () => {
  it.each([4, 5, 6])('bản %i mở ra mọi trường giống hệt (mở máy và nhập tệp)', async (version) => {
    const { storage, h } = await played();
    const before = await storage.exportData();
    await storage.setMeta('saveVersion', version);
    await h.reopen();
    expect(await storage.exportData()).toEqual(before);
    expect(readBundle(bundleOf(before, version))).toEqual(before);
    expect(before.characters[0]).not.toHaveProperty('outfits');
  });
});

describe('outfits', () => {
  it('giữ nguyên qua tệp sao lưu và tệp nhân vật (AC-100-8-8)', async () => {
    const { storage, h, helmet } = await played();
    const data = await putOutfits(storage, { mage: { helmet } });
    expect(readBundle(bundleOf(data)).characters[0]!.outfits).toEqual({ mage: { helmet } });
    await h.svc.importCharacter(await h.svc.exportCharacter(h.charId));
    expect((await storage.exportData()).characters[0]!.outfits).toEqual({ mage: { helmet } });
  });

  it('mã món hỏng chỉ bỏ món đó; không báo hỏng, không khôi phục bản sao', async () => {
    const { storage, h, helmet } = await played();
    await h.svc.backupNow();
    await h.ok('dev.grant', { gold: 111 }); // tiến độ mới hơn bản sao
    const data = await putOutfits(storage, { mage: { helmet, ring: 7, weapon: 'khong-co-mon-nay', nothing: 'x' }, ranger: 'rác', nghela: { helmet } });
    expect(validateData(data)).toEqual([]);
    expect(readBundle(bundleOf(data)).characters[0]!.outfits).toEqual({ mage: { helmet } });
    const back = await h.reopen();
    expect(back.view().character.gold).toBe(611);
  });

  it('outfits không phải đối tượng thì bỏ cả trường, bản lưu vẫn đọc được', async () => {
    const { storage } = await played();
    const data = await putOutfits(storage, 'rác');
    expect(validateData(data)).toEqual([]);
    expect(readBundle(bundleOf(data)).characters[0]!.outfits).toBeUndefined();
  });

  it('nhân vật nặng nhất (200 món, 6 bộ Tủ đồ, mọi cờ Trấn Phái) ≤ 358 KB, 70 % trần máy chủ 512 KB (AC-100-8-9)', async () => {
    const { storage, h } = await played();
    const templates = [...content.itemTemplates.values()].filter((t) => t.slot !== 'pet' && !t.quest && !t.questOnly);
    const items = Array.from({ length: 200 }, (_, i) => templates[i % templates.length]!).map((t) => ({ templateId: t.id, level: t.minLevel, rarity: 'mythic' }));
    for (let i = 0; i < items.length; i += 20) await h.ok('dev.grant', { items: items.slice(i, i + 20) });
    const data = await storage.exportData();
    const ids = data.items.map((i) => i.id);
    const outfits = Object.fromEntries(ClassId.options.map((c, n) => [c, Object.fromEntries(SlotId.options.map((s, i) => [s, ids[(n * 12 + i) % ids.length]!]))]));
    const flags = { ...data.characters[0]!.flags };
    for (const cls of ClassId.options) for (let i = 0; i < 60; i++) flags[`tal:${cls}:duong_so_${i % 4}.t${i}`] = true;
    data.characters[0] = CharacterRecord.parse({ ...data.characters[0]!, outfits, flags });
    const size = Buffer.byteLength(JSON.stringify({ save: makeCharacterBundle(data, h.charId, 1), updatedAt: 1 }));
    console.log(`K-954 bản lưu nặng: ${size} byte, ${data.items.length} món; outfits ${Buffer.byteLength(JSON.stringify(outfits))} byte`);
    expect(Object.keys(data.characters[0]!.outfits!)).toHaveLength(6);
    expect(size).toBeLessThanOrEqual(358 * 1024);
  }, 120_000);
});
