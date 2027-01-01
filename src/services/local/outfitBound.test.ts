// K-251231-954 DN-4 (TECH-100 3.4, AC-100-5-5): món thuộc Tủ đồ của nghề khác không bán / đổi mất được.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { protection } from '@/domain/autosell/autosell';
import { whyNotTradable } from '@/domain/trade/trade';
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

  it('đổi đồ: trade.prepare từ chối OUTFIT', async () => {
    const { h, ring } = await swapped();
    expect(whyNotTradable(content, h.view().character, h.view().items.get(ring))).toBe('OUTFIT');
    expect(await h.run('trade.prepare', trade([ring]), 'trade:t-1:prep')).toMatchObject({ ok: false, error: { code: 'OUTFIT' } });
    expect(h.view().character.trades).toBeUndefined();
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

describe('quét mọi đường làm mất món', () => {
  const src = join(__dirname, '../..');
  const files = (readdirSync(src, { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testkit/.test(f))
    .map((f) => [f.replaceAll('\\', '/'), readFileSync(join(src, f), 'utf8')] as const);
  const having = (re: RegExp) => files.filter(([, text]) => re.test(text)).map(([f]) => f).sort();

  // Thêm đường mới làm mất món thì bài này đỏ: phải chặn `boundIds` ở đó rồi mới thêm vào danh sách.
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
