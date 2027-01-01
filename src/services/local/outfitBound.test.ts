// K-251231-954 DN-4 (TECH-100 3.4, AC-100-5-5): món thuộc Tủ đồ của nghề khác không bán mất được.
// K-260101-177 (Harry 02/01): riêng ĐỔI ĐỒ với bạn thì cho đổi; đổi xong mới gỡ khỏi Tủ đồ.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { protection } from '@/domain/autosell/autosell';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { itemToWire, whyNotTradable } from '@/domain/trade/trade';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { SaveData } from '@/storage/types';
import { content, harness } from './testkit';

/** Xạ thủ; Tủ đồ Hộ vệ giữ một nhẫn và một mũ Thường (đã đánh dấu "không cần"); đang đội mũ Hiếm. */
async function swapped(withOutfits = true) {
  const storage = new MemoryStorage();
  const h = await harness(storage, 'ranger');
  const g = await h.ok<{ itemIds: string[] }>('dev.grant', {
    items: [
      { templateId: 'forest_ring', level: 1, rarity: 'common' },
      { templateId: 'forest_helmet', level: 1, rarity: 'common' },
      { templateId: 'forest_helmet', level: 1, rarity: 'rare' },
    ],
  });
  const [ring, helmet, worn] = g.itemIds as [string, string, string];
  await h.ok('item.equip', { itemId: worn });
  await h.ok('item.setFlags', { itemIds: [ring, helmet], junk: true });
  if (withOutfits) {
    const data = await storage.exportData();
    data.characters[0] = { ...data.characters[0]!, outfits: { guardian: { ring, helmet } } } as SaveData['characters'][number];
    await storage.replaceAll(data);
  }
  return { h: await h.reopen(), ring, helmet, worn };
}
const policy = { enabled: true, rarities: ['common'] };
const trade = (ids: string[]) => ({ tradeId: 't-1', peer: 'B', give: { itemIds: ids, gold: 0 }, get: { items: [], gold: 0 } });

describe('món thuộc bộ của nghề khác', () => {
  it('bán lẻ, bán nhiều món: từ chối OUTFIT, không đổi gì', async () => {
    const { h, ring, helmet, worn } = await swapped();
    const gold = h.view().character.gold;
    for (const ids of [[ring], [helmet]]) expect(await h.run('item.sell', { itemIds: ids, confirm: true })).toMatchObject({ ok: false, error: { code: 'OUTFIT' } });
    expect(await h.run('item.sell', { itemIds: [worn], confirm: true })).toMatchObject({ ok: false, error: { code: 'EQUIPPED' } });
    expect(h.view().character.gold).toBe(gold);
    expect(h.view().items.get(ring)?.state).toBe('OWNED');
  });

  it('tự bán và áp dụng tự bán: giữ lại, lý do outfit', async () => {
    const { h, ring, helmet } = await swapped();
    expect(protection(content, h.view().character, h.view().items, h.view().items.get(helmet)!)).toBe('outfit');
    await h.ok('autosell.setPolicy', { policy });
    await h.ok('autosell.apply', { itemIds: [ring, helmet] });
    expect([h.view().items.get(ring)?.state, h.view().items.get(helmet)?.state]).toEqual(['OWNED', 'OWNED']);
  });

  it('mượn mặc rồi tháo ra vẫn không bán được (bộ kia còn nhớ)', async () => {
    const { h, helmet } = await swapped();
    await h.ok('item.equip', { itemId: helmet });
    await h.ok('item.unequip', { slot: 'helmet' });
    expect(await h.run('item.sell', { itemIds: [helmet], confirm: true })).toMatchObject({ ok: false, error: { code: 'OUTFIT' } });
  });

  it('chưa có outfits: bán, đổi, tự bán y như cũ', async () => {
    const { h, ring, helmet } = await swapped(false);
    expect(whyNotTradable(content, h.view().character, h.view().items.get(ring))).toBeNull();
    await h.ok('autosell.setPolicy', { policy });
    await h.ok('autosell.apply', { itemIds: [helmet] });
    expect(h.view().items.get(helmet)?.state).toBe('SOLD');
    await h.ok('item.sell', { itemIds: [ring] });
    expect(h.view().items.get(ring)?.state).toBe('SOLD');
  });
});

describe('K-260101-177: đổi đồ cho cả món của nghề khác', () => {
  const owned = (h: Awaited<ReturnType<typeof swapped>>['h']) => [...h.view().items.values()].filter((i) => i.state === 'OWNED').length;
  const prepare = (h: Awaited<ReturnType<typeof swapped>>['h'], ids: string[]) => h.ok('trade.prepare', trade(ids), 'trade:t-1:prep');

  it('món trong Tủ đồ nghề khác đổi được; đang giữ chỗ thì Tủ đồ còn nguyên', async () => {
    const { h, ring, helmet } = await swapped();
    expect(whyNotTradable(content, h.view().character, h.view().items.get(ring))).toBeNull();
    await prepare(h, [ring]);
    expect(h.view().character.outfits).toEqual({ guardian: { ring, helmet } });
  });

  it('huỷ giao dịch: Tủ đồ còn nguyên, món còn trong balo', async () => {
    const { h, ring, helmet } = await swapped();
    await prepare(h, [ring]);
    await h.ok('trade.abort', { tradeId: 't-1' }, 'trade:t-1:abort');
    expect(h.view().character.outfits).toEqual({ guardian: { ring, helmet } });
    expect(h.view().items.get(ring)?.state).toBe('OWNED');
  });

  it('xong: gỡ đúng món đã đưa khỏi Tủ đồ; đổi nghề sau thấy ô trống, không nhân đôi, không mất món khác', async () => {
    const { h, ring, helmet, worn } = await swapped();
    const before = owned(h);
    await prepare(h, [ring]);
    await h.ok('trade.commit', { tradeId: 't-1' }, 'trade:t-1:commit');
    expect(h.view().character.outfits).toEqual({ guardian: { helmet } });
    expect(owned(h)).toBe(before - 1);
    expect(h.view().character.equipment.helmet).toBe(worn);

    HERO_GATE.live = true;
    try {
      const r = await h.ok<{ itemIds: string[] }>('character.change', { levelId: 'village', classId: 'guardian', kid: 'bo' });
      const eq = h.view().character.equipment;
      expect(eq.ring).toBeUndefined();
      expect(eq.helmet).toBe(helmet);
      expect(owned(h)).toBe(before - 1 + r.itemIds.length);
      expect(new Set(Object.values(eq)).size).toBe(Object.values(eq).length);
      expect(h.view().items.get(worn)?.state).toBe('OWNED');
    } finally {
      HERO_GATE.live = false;
    }
  });

  it('đưa hết món của bộ: bộ thành rỗng, đổi sang không bị mặc lại đồ đang dùng', async () => {
    const { h, ring, helmet } = await swapped();
    await prepare(h, [ring, helmet]);
    await h.ok('trade.commit', { tradeId: 't-1' }, 'trade:t-1:commit');
    expect(h.view().character.outfits).toEqual({ guardian: {} });
    HERO_GATE.live = true;
    try {
      await h.ok('character.change', { levelId: 'village', classId: 'guardian', kid: 'bo' });
      expect(h.view().character.equipment.helmet).toBeUndefined();
    } finally {
      HERO_GATE.live = false;
    }
  });

  it('các chặn khác giữ nguyên: đang mặc, khoá ⭐ — kể cả khi món cũng nằm trong Tủ đồ', async () => {
    const { h, ring, worn } = await swapped();
    expect(whyNotTradable(content, h.view().character, h.view().items.get(worn))).toBe('EQUIPPED');
    await h.ok('item.setFlags', { itemIds: [ring], junk: false, locked: true });
    expect(whyNotTradable(content, h.view().character, h.view().items.get(ring))).toBe('LOCKED');
  });

  it('bên nhận: vũ khí nghề khác vào balo, không tự mặc, mặc thử báo WRONG_CLASS', async () => {
    const { h } = await swapped(false);
    const src = await harness(new MemoryStorage(), 'mage');
    const g = await src.ok<{ itemIds: string[] }>('dev.grant', { items: [{ templateId: 'forest_wand', level: 1, rarity: 'rare' }] });
    const wire = itemToWire(src.view().items.get(g.itemIds[0]!)!);
    const equipment = { ...h.view().character.equipment };
    await h.ok('trade.prepare', { tradeId: 't-1', peer: 'B', give: { itemIds: [], gold: 0 }, get: { items: [wire], gold: 0 } }, 'trade:t-1:prep');
    const r = await h.ok<{ gotItemIds: string[] }>('trade.commit', { tradeId: 't-1' }, 'trade:t-1:commit');
    expect(h.view().items.get(r.gotItemIds[0]!)).toMatchObject({ state: 'OWNED', templateId: 'forest_wand', source: 'TRADE' });
    expect(h.view().character.equipment).toEqual(equipment);
    expect(await h.run('item.equip', { itemId: r.gotItemIds[0]! })).toMatchObject({ ok: false, error: { code: 'WRONG_CLASS' } });
  });
});

describe('quét mọi đường làm mất món', () => {
  const src = join(__dirname, '../..');
  const files = (readdirSync(src, { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testkit/.test(f))
    .map((f) => [f.replaceAll('\\', '/'), readFileSync(join(src, f), 'utf8')] as const);
  const having = (re: RegExp) => files.filter(([, text]) => re.test(text)).map(([f]) => f).sort();

  // Thêm đường mới làm mất món thì bài này đỏ: phải chặn `boundIds` ở đó (hoặc như đổi đồ: gỡ khỏi Tủ đồ khi xong) rồi mới thêm vào danh sách.
  it('chỉ có bán (selling.ts) và đổi (tradeCommands.ts) đưa món ra khỏi balo', () => {
    expect(having(/state: 'SOLD'/)).toEqual(['domain/commands/tradeCommands.ts', 'domain/inventory/selling.ts']);
    expect(having(/\bsellInto\(/)).toEqual(['domain/commands/itemCommands.ts', 'domain/commands/rewardCommands.ts', 'domain/inventory/selling.ts']);
    // changeset.ts chỉ xoá món đã SOLD (dọn lịch sử, K-956), tức đã đi qua một trong hai đường trên.
    expect(having(/store: 'items', op: 'delete'/)).toEqual(['domain/commands/changeset.ts']);
  });

  it('không nơi nào ngoài equipment.ts tự dựng danh sách "đang mặc" để chọn món bán', () => {
    expect(files.find(([f]) => f === 'ui/base.tsx')![1]).toContain('boundIds(view.character)');
  });
});
