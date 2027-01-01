// K-251231-956: lịch sử bán chỉ giữ 100 lần gần nhất; món đã bán / đã đổi không còn ai cần thì xoá hẳn (gói nhân vật ≤ 512 KB).
import { describe, expect, it } from 'vitest';
import { MemoryStorage } from '@/storage/memoryStorage';
import { validateData } from '@/storage/saveBundle';
import type { SaveData } from '@/storage/types';
import type { ItemRecord, SaleRecord } from '@/domain/records';
import { checkLedgerInvariants, factories, harness, type Harness } from './testkit';

const grant = async (h: Harness, n: number) =>
  (await h.ok<{ itemIds: string[] }>('dev.grant', { items: Array.from({ length: n }, () => ({ templateId: 'forest_ring', level: 1, rarity: 'common' })) })).itemIds;
const sell = async (h: Harness, itemId: string) => (await h.ok<{ sold: { saleId: string }[] }>('item.sell', { itemIds: [itemId], confirm: true })).sold[0]!.saleId;
const sold = (h: Harness) => [...h.view().items.values()].filter((i) => i.state === 'SOLD').map((i) => i.id);
/** Đổi một món của mình lấy `price` vàng (phía đưa đồ). */
async function giveAway(h: Harness, tradeId: string, itemId: string) {
  await h.ok('trade.prepare', { tradeId, peer: 'B', give: { itemIds: [itemId], gold: 0 }, get: { items: [], gold: 5 } }, `trade:${tradeId}:prep`);
  await h.ok('trade.commit', { tradeId }, `trade:${tradeId}:commit`);
}

describe.each(factories)('lịch sử bán trên $name', ({ make }) => {
  it('bán 105 lần: còn 100 lần gần nhất, 5 món cũ nhất xoá cùng bản ghi bán; mở lại vẫn vậy', async () => {
    const h = await harness(await make());
    const ids = await grant(h, 105);
    const sales: string[] = [];
    for (const id of ids) sales.push(await sell(h, id));
    for (const now of [h, await h.reopen()]) {
      expect([...now.view().sales.keys()].sort()).toEqual(sales.slice(5).sort());
      expect(sold(now).sort()).toEqual(ids.slice(5).sort());
      expect(validateData(await now.storage.exportData())).toEqual([]);
    }
    expect(await h.run('sales.buyback', { saleId: sales[0] })).toMatchObject({ ok: false, error: { code: 'NOT_FOUND' } });
    await h.ok('sales.buyback', { saleId: sales[5] });
    expect(h.view().items.get(ids[5]!)?.state).toBe('OWNED');
    await checkLedgerInvariants(h);
  });

  it('bán nhiều món một lệnh quá 100: vẫn còn đúng 100, sổ khớp', async () => {
    const h = await harness(await make());
    const ids = await grant(h, 130);
    await h.ok('item.sell', { itemIds: ids, confirm: true });
    expect(h.view().sales.size).toBe(100);
    expect(sold(h)).toHaveLength(100);
    expect((await h.storage.exportData()).items).toHaveLength(100);
    await checkLedgerInvariants(h);
  });

  it('món mua lại rồi (đang có, hoặc bán lại) không mất khi bản ghi bán cũ của nó bị dọn', async () => {
    const h = await harness(await make());
    const [kept, again, ...rest] = await grant(h, 102);
    for (const id of [kept!, again!]) await h.ok('sales.buyback', { saleId: await sell(h, id) });
    await sell(h, again!);
    for (const id of rest.slice(0, 99)) await sell(h, id);
    expect(h.view().sales.size).toBe(100);
    expect(h.view().items.get(kept!)?.state).toBe('OWNED');
    expect(h.view().items.get(again!)?.state).toBe('SOLD');
    expect(validateData(await h.storage.exportData())).toEqual([]);
    await checkLedgerInvariants(h);
  });

  it('món đã đổi cho bạn: xoá ngay khi xong, gửi lại lệnh không đổi gì thêm', async () => {
    const h = await harness(await make());
    const [id] = await grant(h, 1);
    await giveAway(h, 't-1', id!);
    expect(h.view().items.get(id!)).toBeUndefined();
    const gold = h.view().character.gold;
    await h.ok('trade.commit', { tradeId: 't-1' }, 'trade:t-1:commit');
    await h.ok('trade.abort', { tradeId: 't-1' }, 'trade:t-1:abort');
    expect(h.view().character.gold).toBe(gold);
    expect((await h.storage.exportData()).items).toEqual([]);
    await checkLedgerInvariants(h);
  });

  it('món đã đổi mà lịch sử bán cũ còn nhắc tới: giữ tới khi lịch sử đó bị dọn', async () => {
    const h = await harness(await make());
    const [id, ...rest] = await grant(h, 101);
    await h.ok('sales.buyback', { saleId: await sell(h, id!) });
    await giveAway(h, 't-2', id!);
    expect(h.view().items.get(id!)?.state).toBe('SOLD');
    expect(validateData(await h.storage.exportData())).toEqual([]);
    for (const other of rest) await sell(h, other);
    expect(h.view().items.get(id!)).toBeUndefined();
    await checkLedgerInvariants(h);
  });
});

/** Bản lưu 0.9.6 đã phình: 300 lần bán, 3 món đã đổi (SOLD, không có bản ghi bán), đồ đang mặc / khoá / trong Tủ đồ. */
async function bloated() {
  const storage = new MemoryStorage();
  const h = await harness(storage, 'ranger');
  const [worn, locked, outfit, plain] = await grant(h, 4);
  await h.ok('item.equip', { itemId: worn });
  await h.ok('item.setFlags', { itemIds: [locked], locked: true });
  const data: SaveData = await storage.exportData();
  const base = data.items.find((i) => i.id === plain)!;
  const dead = (id: string): ItemRecord => ({ ...base, id, state: 'SOLD' });
  const sales: SaleRecord[] = [];
  for (let i = 0; i < 300; i++) {
    data.items.push(dead(`sold-${i}`));
    sales.push({ id: `sale-${i}`, charId: h.charId, itemId: `sold-${i}`, gold: 1, auto: false, at: 1000 + i, requestId: `r${i}`, boughtBack: false });
  }
  data.sales = sales.reverse().sort((a, b) => a.id.localeCompare(b.id)); // thứ tự trong kho không theo thời gian
  data.items.push(dead('traded-0'), dead('traded-1'), dead('traded-2'));
  data.characters[0] = { ...data.characters[0]!, outfits: { guardian: { ring: outfit! } } };
  await storage.replaceAll(data);
  return { storage, h, keep: [worn!, locked!, outfit!, plain!], updatedAt: data.characters[0]!.updatedAt };
}

describe('bản lưu cũ đã phình', () => {
  it('mở ra là gọn: 100 lần bán mới nhất; đồ đang có, đang mặc, đã khoá, trong Tủ đồ còn nguyên; giờ lưu không đổi', async () => {
    const { storage, h, keep, updatedAt } = await bloated();
    const before = (await storage.exportData()).items.filter((i) => i.state === 'OWNED');
    const now = await h.reopen();
    const data = await storage.exportData();
    expect(data.sales.map((s) => s.at).sort((a, b) => a - b)).toEqual(Array.from({ length: 100 }, (_, i) => 1200 + i));
    expect(data.items.filter((i) => i.state === 'SOLD')).toHaveLength(100);
    expect(data.items.filter((i) => i.state === 'OWNED')).toEqual(before);
    expect(before.map((i) => i.id).sort()).toEqual([...keep].sort());
    expect(now.view().character.equipment.ring).toBe(keep[0]);
    expect(now.view().character.outfits).toEqual({ guardian: { ring: keep[2] } });
    expect(now.view().character.updatedAt).toBe(updatedAt); // không được trông «mới chơi» mà đè bản trên máy chủ
    expect(validateData(data)).toEqual([]);
    const ledger = data.ledger.length;
    await now.reopen();
    expect((await storage.exportData()).ledger).toHaveLength(ledger);
  });

  it('giờ máy bị vặn lùi: lần bán vừa làm vẫn mua lại được', async () => {
    const { h, keep } = await bloated();
    const now = await h.reopen();
    const data = await now.storage.exportData();
    data.sales = data.sales.map((s) => ({ ...s, at: s.at + 1e12 }));
    await now.storage.replaceAll(data);
    const back = await now.reopen();
    const saleId = await sell(back, keep[3]!);
    await back.ok('sales.buyback', { saleId });
  });
});
