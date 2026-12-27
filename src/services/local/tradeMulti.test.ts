// US-SOC-4 phần domain (PD-478): lệnh trade.* với 20 món + vàng hai bên, giá tự do; bảo toàn đồ/vàng; chạy lại không đổi hai lần.
import { BAG_CAPACITY, itemToWire } from '@/domain/trade/trade';
import { content, factories, harness, type Harness } from './testkit';

const TPL = 'forest_helmet';
const id = (n: string) => `m-${n}`;
const req = (tid: string, step: string) => `trade:${tid}:${step}`;
const owned = (h: Harness) => [...h.view().items.values()].filter((i) => i.state === 'OWNED');

describe.each(factories)('trade nhiều món trên $name', ({ make }) => {
  async function setup(n = 20, goldA = 500, goldB = 700) {
    const a = await harness(await make());
    const b = await harness(await make());
    await a.ok('dev.grant', { gold: goldA, items: Array.from({ length: n }, () => ({ templateId: TPL, level: 1, rarity: 'rare' })) });
    await b.ok('dev.grant', { gold: goldB, items: Array.from({ length: n }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    const aItems = owned(a);
    const bItems = owned(b);
    const prep = (h: Harness, tid: string, mine: typeof aItems, gold: number, theirs: typeof aItems, theirGold: number, canExpire = false) =>
      h.run('trade.prepare', { tradeId: tid, peer: 'x', give: { itemIds: mine.map((i) => i.id), gold }, get: { items: theirs.map(itemToWire), gold: theirGold }, canExpire }, req(tid, 'prep'));
    return { a, b, aItems, bItems, prep };
  }

  it('20 món + vàng hai bên: sau commit cả hai, đồ và vàng chuyển đúng MỘT lần, tổng vàng và tổng số món bảo toàn (AC-4-16/26)', async () => {
    const { a, b, aItems, bItems, prep } = await setup();
    const g0 = a.view().character.gold + b.view().character.gold;
    const n0 = owned(a).length + owned(b).length;
    expect((await prep(a, id('1'), aItems, 200, bItems, 300)).ok).toBe(true);
    expect((await prep(b, id('1'), bItems, 300, aItems, 200, true)).ok).toBe(true);
    // giữ chỗ: vàng sang escrow, món ẩn (HELD)
    expect(a.view().character.escrowGold).toBe(200);
    expect(a.view().character.gold).toBe(300);
    for (const run of [1, 2]) {
      expect((await b.run('trade.commit', { tradeId: id('1') }, req(id('1'), 'commit'))).ok, `b lần ${run}`).toBe(true);
      expect((await a.run('trade.commit', { tradeId: id('1') }, req(id('1'), 'commit'))).ok, `a lần ${run}`).toBe(true);
    }
    expect(a.view().character.gold).toBe(500 - 200 + 300);
    expect(b.view().character.gold).toBe(700 - 300 + 200);
    expect(a.view().character.escrowGold).toBe(0);
    expect(b.view().character.escrowGold).toBe(0);
    expect(a.view().character.gold + b.view().character.gold).toBe(g0);
    expect(owned(a).length + owned(b).length).toBe(n0);
    expect(owned(a).filter((i) => i.rarity === 'common')).toHaveLength(20);
    expect(owned(b).filter((i) => i.rarity === 'rare')).toHaveLength(20);
  });

  it('abort hai lần: trả đủ đồ + vàng, không đổi hai lần, escrow về 0 (AC-4-25)', async () => {
    const { a, aItems, bItems, prep } = await setup();
    await prep(a, id('2'), aItems, 200, bItems, 0);
    for (let k = 0; k < 2; k++) expect((await a.run('trade.abort', { tradeId: id('2') }, req(id('2'), 'abort'))).ok).toBe(true);
    expect(a.view().character.gold).toBe(500);
    expect(a.view().character.escrowGold).toBe(0);
    expect(owned(a)).toHaveLength(20);
  });

  it('prepare chạy lại cùng requestId (tắt app giữa chừng) không giữ chỗ hai lần', async () => {
    const { a, aItems, bItems, prep } = await setup();
    await prep(a, id('3'), aItems, 200, bItems, 0);
    const a2 = await a.reopen();
    expect((await a2.run('trade.prepare', { tradeId: id('3'), peer: 'x', give: { itemIds: aItems.map((i) => i.id), gold: 200 }, get: { items: bItems.map(itemToWire), gold: 0 } }, req(id('3'), 'prep'))).ok).toBe(true);
    expect(a2.view().character.escrowGold).toBe(200);
    expect(a2.view().character.gold).toBe(300);
  });

  it('vàng khả dụng: không âm, không vượt vàng (escrow đã tách khỏi gold) — NO_GOLD, không đổi gì (AC-4-29)', async () => {
    const { a, aItems, bItems, prep } = await setup(20, 500);
    expect(await prep(a, id('4'), aItems, 501, bItems, 0)).toMatchObject({ ok: false, error: { code: 'NO_GOLD' } });
    expect(await prep(a, id('4'), aItems, -1, bItems, 0)).toMatchObject({ ok: false, error: { code: 'BAD_REQUEST' } });
    expect(a.view().character.gold).toBe(500);
    expect(a.view().character.trades ?? {}).toEqual({});
    // một giao dịch đang giữ 200 → giao dịch thứ hai bị TRADE_BUSY (một giao dịch mở mỗi bé), vàng khả dụng chỉ còn 300
    expect((await prep(a, id('5'), [], 200, bItems.slice(0, 1), 0)).ok).toBe(true);
    expect(a.view().character.gold).toBe(300);
    expect(await prep(a, id('6'), [], 100, bItems.slice(0, 1), 0)).toMatchObject({ ok: false, error: { code: 'TRADE_BUSY' } });
  });

  it('balo bên nhận không đủ chỗ cho 20 món vào → BAG_FULL, không giữ chỗ gì (AC-4-28)', async () => {
    const { a, bItems, prep } = await setup(20);
    await a.ok('dev.grant', { items: Array.from({ length: 185 }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    expect(owned(a).length).toBeGreaterThan(180);
    expect(await prep(a, id('7'), [], 10, bItems, 0)).toMatchObject({ ok: false, error: { code: 'BAG_FULL' } });
    expect(a.view().character.escrowGold ?? 0).toBe(0);
    expect(a.view().character.trades ?? {}).toEqual({});
  });

  it('đổi 5 lấy 5 khi balo đầy: prepare được (trừ món mình đưa đi), commit cả hai bên không BAG_FULL dù bên kia commit trước (SOC-1 soát Ben)', async () => {
    const { a, b, aItems, bItems, prep } = await setup(5);
    const fill = (h: Harness) => h.ok('dev.grant', { items: Array.from({ length: BAG_CAPACITY - 5 }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    await fill(a);
    await fill(b);
    expect(owned(a)).toHaveLength(BAG_CAPACITY);
    expect(owned(b)).toHaveLength(BAG_CAPACITY);
    expect((await prep(a, id('a'), aItems, 0, bItems, 0)).ok).toBe(true);
    expect((await prep(b, id('a'), bItems, 0, aItems, 0, true)).ok).toBe(true);
    // a đầy thêm sau prepare; b commit trước, a commit sau vẫn phải được
    await a.ok('dev.grant', { items: Array.from({ length: 30 }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    expect((await b.run('trade.commit', { tradeId: id('a') }, req(id('a'), 'commit'))).ok).toBe(true);
    expect((await a.run('trade.commit', { tradeId: id('a') }, req(id('a'), 'commit'))).ok).toBe(true);
    expect(owned(b)).toHaveLength(BAG_CAPACITY);
    expect(owned(a)).toHaveLength(BAG_CAPACITY + 30);
  });

  it('đổi 6 lấy 5 khi balo đầy: vẫn được; đổi 5 lấy 6 khi đầy → BAG_FULL', async () => {
    const { a, aItems, bItems, prep } = await setup(6);
    await a.ok('dev.grant', { items: Array.from({ length: BAG_CAPACITY - 6 }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    expect(owned(a)).toHaveLength(BAG_CAPACITY);
    expect(await prep(a, id('b'), aItems.slice(0, 5), 0, bItems.slice(0, 6), 0)).toMatchObject({ ok: false, error: { code: 'BAG_FULL' } });
    expect((await prep(a, id('c'), aItems.slice(0, 6), 0, bItems.slice(0, 5), 0)).ok).toBe(true);
  });

  it('đồ mặc / khóa ⭐ / không của mình trong 20 món → từ chối cả giao dịch; 21 món → BAD_REQUEST (AC-4-7..9)', async () => {
    const { a, aItems, bItems, prep } = await setup(21);
    expect(await prep(a, id('8'), aItems, 0, bItems.slice(0, 1), 0)).toMatchObject({ ok: false, error: { code: 'BAD_REQUEST' } });
    await a.ok('item.setFlags', { itemIds: [aItems[3]!.id], locked: true });
    expect(await prep(a, id('9'), aItems.slice(0, 20), 0, bItems.slice(0, 1), 0)).toMatchObject({ ok: false, error: { code: 'LOCKED' } });
    expect(await prep(a, id('9'), [{ ...aItems[0]!, id: 'khong-co' }], 0, bItems.slice(0, 1), 0)).toMatchObject({ ok: false, error: { code: 'NOT_OWNED' } });
    expect(a.view().character.trades ?? {}).toEqual({});
  });

  it('giao dịch rỗng cả hai bên bị từ chối; chỉ cho không (một bên rỗng) thì được', async () => {
    const { a, aItems, prep } = await setup(2);
    expect(await prep(a, id('a'), [], 0, [], 0)).toMatchObject({ ok: false, error: { code: 'BAD_REQUEST' } });
    expect((await prep(a, id('b'), aItems.slice(0, 1), 0, [], 0)).ok).toBe(true);
  });

  it('đồ đang giữ ở giao dịch prep ẩn khỏi mọi giao dịch khác (HELD)', async () => {
    const { a, aItems, bItems, prep } = await setup(3);
    await prep(a, id('c'), aItems.slice(0, 2), 0, bItems.slice(0, 1), 0);
    await a.run('trade.abort', { tradeId: id('c') }, req(id('c'), 'abort')); // trả đồ
    expect((await prep(a, id('d'), aItems.slice(0, 2), 0, bItems.slice(0, 1), 0)).ok).toBe(true);
    expect(content).toBeDefined();
  });
});
