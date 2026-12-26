// T1 · INTERNET-PLAY §5.3 "Unit giao dịch": lệnh trade.prepare/commit/abort trên cả MemoryStorage và IdbStorage.
// (Ở services vì cần bộ xử lý + sổ ledger; domain không được import services.)
import { BAG_CAPACITY, itemToWire, tradePriceTiers } from '@/domain/trade/trade';
import { checkLedgerInvariants, content, factories, harness, type Harness } from './testkit';

const TPL = 'forest_helmet';
const id = (n: string) => `t-${n}`;
const req = (tid: string, step: string) => `trade:${tid}:${step}`;

async function pair(make: () => Promise<import('@/storage/types').StorageAdapter>, rarity: 'common' | 'rare' = 'rare') {
  const a = await harness(await make());
  const b = await harness(await make());
  const g = await a.ok<{ itemIds: string[] }>('dev.grant', { items: [{ templateId: TPL, level: 1, rarity }] });
  await b.ok('dev.grant', { gold: 1000 });
  const item = a.view().items.get(g.itemIds[0]!)!;
  const price = tradePriceTiers(content, item)[0]!;
  const wire = itemToWire(item);
  return { a, b, item, price, wire };
}

const prepA = (a: Harness, tid: string, itemId: string, price: number) =>
  a.run('trade.prepare', { tradeId: tid, peer: 'B', give: { itemIds: [itemId], gold: 0 }, get: { items: [], gold: price } }, req(tid, 'prep'));
const prepB = (b: Harness, tid: string, wire: ReturnType<typeof itemToWire>, price: number) =>
  b.run('trade.prepare', { tradeId: tid, peer: 'A', give: { itemIds: [], gold: price }, get: { items: [wire], gold: 0 } }, req(tid, 'prep'));

describe.each(factories)('trade.* trên $name', ({ make }) => {
  it('prepare → commit: đổi đúng một lần, commit gửi hai lần cùng requestId không đổi thêm', async () => {
    const { a, b, item, price, wire } = await pair(make);
    expect((await prepA(a, id('1'), item.id, price)).ok).toBe(true);
    expect((await prepB(b, id('1'), wire, price)).ok).toBe(true);
    expect(b.view().character.gold).toBe(1000 - price);
    expect(b.view().character.escrowGold).toBe(price);
    const r1 = await a.run('trade.commit', { tradeId: id('1') }, req(id('1'), 'commit'));
    const r2 = await a.run('trade.commit', { tradeId: id('1') }, req(id('1'), 'commit'));
    expect(r1.ok && r2.ok && r2.replayed).toBe(true);
    await b.ok('trade.commit', { tradeId: id('1') }, req(id('1'), 'commit'));
    await b.run('trade.commit', { tradeId: id('1') }, req(id('1'), 'commit'));
    expect(a.view().character.gold).toBe(price);
    expect(a.view().items.get(item.id)?.state).toBe('SOLD');
    expect(b.view().character.gold).toBe(1000 - price);
    expect(b.view().character.escrowGold).toBe(0);
    const owned = [...b.view().items.values()].filter((i) => i.state === 'OWNED');
    expect(owned).toHaveLength(1);
    expect(owned[0]).toMatchObject({ templateId: TPL, rarity: 'rare', level: 1, source: 'TRADE' });
    expect(owned[0]!.stats).toEqual(item.stats);
    expect(owned[0]!.affixes).toEqual(item.affixes);
    await checkLedgerInvariants(a);
    await checkLedgerInvariants(b);
  });

  it('commit lại sau done trả kết quả cũ, vàng không đổi', async () => {
    const { a, item, price } = await pair(make);
    await prepA(a, id('2'), item.id, price);
    await a.ok('trade.commit', { tradeId: id('2') }, req(id('2'), 'commit'));
    const r = await a.run('trade.commit', { tradeId: id('2') }, req(id('2'), 'commit'));
    expect(r.ok).toBe(true);
    expect(a.view().character.gold).toBe(price);
  });

  it('prepare → abort trả đúng vàng/đồ; abort lặp và abort sau done không làm gì', async () => {
    const { a, b, item, price, wire } = await pair(make);
    await prepA(a, id('3'), item.id, price);
    await prepB(b, id('3'), wire, price);
    expect(a.view().items.get(item.id)?.state).toBe('OWNED');
    const sell = await a.run('item.sell', { itemIds: [item.id], confirm: true });
    expect(sell).toMatchObject({ ok: false, error: { code: 'HELD' } });
    expect(await b.ok('trade.abort', { tradeId: id('3') }, req(id('3'), 'abort'))).toEqual({ state: 'void' });
    await b.run('trade.abort', { tradeId: id('3') }, req(id('3'), 'abort'));
    expect(b.view().character.gold).toBe(1000);
    expect(b.view().character.escrowGold).toBe(0);
    expect(await a.ok('trade.abort', { tradeId: id('3') }, req(id('3'), 'abort'))).toEqual({ state: 'void' });
    // món được nhả: bán được lại
    expect((await a.run('item.sell', { itemIds: [item.id], confirm: true })).ok).toBe(true);
    // abort khi chưa từng prepare → none; commit trên giao dịch đã void bị từ chối
    expect(await b.ok('trade.abort', { tradeId: id('x') }, req(id('x'), 'abort'))).toEqual({ state: 'none' });
    expect(await b.run('trade.commit', { tradeId: id('3') }, req(id('3'), 'commit'))).toMatchObject({ ok: false, error: { code: 'TRADE_VOID' } });
    // abort sau done không làm gì
    const c = await pair(make);
    await prepA(c.a, id('4'), c.item.id, c.price);
    await c.a.ok('trade.commit', { tradeId: id('4') }, req(id('4'), 'commit'));
    expect(await c.a.ok('trade.abort', { tradeId: id('4') }, req(id('4'), 'abort'))).toEqual({ state: 'done' });
    expect(c.a.view().character.gold).toBe(c.price);
  });

  it('giao dịch thứ hai khi đang mở bị từ chối; sau abort mở được', async () => {
    const { a, b, item, price, wire } = await pair(make);
    expect((await prepB(b, id('5'), wire, price)).ok).toBe(true);
    expect(await prepB(b, id('6'), wire, price)).toMatchObject({ ok: false, error: { code: 'TRADE_BUSY' } });
    expect(b.view().character.gold).toBe(1000 - price);
    await b.ok('trade.abort', { tradeId: id('5') }, req(id('5'), 'abort'));
    expect((await prepB(b, id('6'), wire, price)).ok).toBe(true);
    // đồ đã giữ không đưa vào giao dịch khác
    await prepA(a, id('7'), item.id, price);
    expect(await prepA(a, id('8'), item.id, price)).toMatchObject({ ok: false });
  });

  it('ItemWire sai bị từ chối (zero-trust): mẫu lạ, độ hiếm lạ, cấp, chỉ số ngoài khoảng, dòng thừa, đồ nhiệm vụ/pet', async () => {
    const { b, price, wire } = await pair(make);
    const bad = (w: typeof wire) => prepB(b, id('w'), w, price);
    const cases: [string, typeof wire][] = [
      ['WIRE_TEMPLATE', { ...wire, id: 'khong_co' }],
      ['WIRE_RARITY', { ...wire, rarity: 'xyz' }],
      ['WIRE_LEVEL', { ...wire, lv: 900 }],
      ['WIRE_STAT', { ...wire, lines: wire.lines.map((l, i) => (i === 0 ? { ...l, v: l.v * 50 } : l)) }],
      ['WIRE_STAT', { ...wire, lines: wire.lines.map((l, i) => (i === 0 ? { ...l, v: Number.NaN } : l)) }],
      ['WIRE_STAT', { ...wire, lines: wire.lines.map((l, i) => (i === 0 ? { ...l, s: 'crit' } : l)) }],
      ['WIRE_LINES', { ...wire, lines: [] }],
      ['WIRE_LINES', { ...wire, lines: [...wire.lines, ...wire.lines, ...wire.lines] }],
    ];
    for (const [code, w] of cases) expect(await bad(w), code).toMatchObject({ ok: false, error: { code } });
    expect(b.view().character.gold).toBe(1000);
    expect(b.view().character.trades ?? {}).toEqual({});
    // giá ngoài ba bậc, hoặc không đủ vàng
    expect(await prepB(b, id('p'), wire, price + 1)).toMatchObject({ ok: false, error: { code: 'BAD_PRICE' } });
    expect(await b.run('trade.prepare', { tradeId: id('q'), peer: 'A', give: { itemIds: [], gold: price }, get: { items: [wire], gold: 0 } }, 'sai-requestId')).toMatchObject({ ok: false, error: { code: 'BAD_REQUEST' } });
  });

  it('đồ đang mặc / khoá / không phải của mình không đổi được; hai món một lần bị từ chối', async () => {
    const { a, item, price } = await pair(make);
    await a.ok('dev.grant', { items: [{ templateId: TPL, level: 1, rarity: 'rare' }] });
    const [i1, i2] = [...a.view().items.keys()];
    expect(await a.run('trade.prepare', { tradeId: id('m'), peer: 'B', give: { itemIds: [i1, i2], gold: 0 }, get: { items: [], gold: price } }, req(id('m'), 'prep'))).toMatchObject({ ok: false, error: { code: 'BAD_REQUEST' } });
    await a.ok('item.setFlags', { itemIds: [item.id], locked: true });
    expect(await prepA(a, id('n'), item.id, price)).toMatchObject({ ok: false, error: { code: 'LOCKED' } });
    await a.ok('item.setFlags', { itemIds: [item.id], locked: false });
    await a.ok('character.rest', {});
    await a.ok('item.equip', { itemId: item.id }).catch(() => undefined);
    if (a.view().character.equipment.helmet === item.id) expect(await prepA(a, id('o'), item.id, price)).toMatchObject({ ok: false, error: { code: 'EQUIPPED' } });
    expect(await prepA(a, id('p'), 'khong-co-id', price)).toMatchObject({ ok: false, error: { code: 'NOT_OWNED' } });
  });

  it('dừng giữa prepare và commit, mở lại dịch vụ rồi chạy lại: đổi đúng một lần', async () => {
    const { a, item, price } = await pair(make);
    await prepA(a, id('r'), item.id, price);
    const a2 = await a.reopen(); // giả lập tắt app khi đang prep
    expect(a2.view().character.trades?.[id('r')]?.state).toBe('prep');
    expect((await a2.run('trade.prepare', { tradeId: id('r'), peer: 'B', give: { itemIds: [item.id], gold: 0 }, get: { items: [], gold: price } }, req(id('r'), 'prep'))).ok).toBe(true); // replay ledger, không đổi
    await a2.ok('trade.commit', { tradeId: id('r') }, req(id('r'), 'commit'));
    const a3 = await a2.reopen();
    await a3.run('trade.commit', { tradeId: id('r') }, req(id('r'), 'commit'));
    expect(a3.view().character.gold).toBe(price);
    await checkLedgerInvariants(a3);
  });

  const prepBx = (b: Harness, tid: string, wire: ReturnType<typeof itemToWire>, price: number, canExpire: boolean) =>
    b.run('trade.prepare', { tradeId: tid, peer: 'A', give: { itemIds: [], gold: price }, get: { items: [wire], gold: 0 }, canExpire }, req(tid, 'prep'));

  it('prep của bên đưa vàng (canExpire) quá 24 giờ tự huỷ khi mở giao dịch mới (không ai mất gì)', async () => {
    const { b, price, wire } = await pair(make);
    await prepBx(b, id('s'), wire, price, true);
    // đồng hồ testkit tăng 1 mỗi lệnh → chỉnh `at` về quá khứ trong bộ nhớ để mô phỏng 25 giờ
    const t = b.view().character.trades![id('s')]!;
    (b.view().character.trades as Record<string, typeof t>)[id('s')] = { ...t, at: t.at - 25 * 3_600_000 };
    expect((await prepB(b, id('s2'), wire, price)).ok).toBe(true);
    expect(b.view().character.trades?.[id('s')]?.state).toBe('void');
    expect(b.view().character.gold).toBe(1000 - price);
    expect(b.view().character.escrowGold).toBe(price);
  });

  it('BUG-041-08: prep không có cờ canExpire (bên sau / save cũ) quá 24 giờ KHÔNG tự hoàn (bạn có thể đã commit → nhân đôi); giữ nguyên vàng, TRADE_BUSY', async () => {
    const { b, price, wire } = await pair(make);
    await prepB(b, id('s'), wire, price); // không cờ = save cũ
    const t = b.view().character.trades![id('s')]!;
    (b.view().character.trades as Record<string, typeof t>)[id('s')] = { ...t, at: t.at - 25 * 3_600_000 };
    const r = await prepB(b, id('s2'), wire, price);
    expect(r.ok).toBe(false);
    expect(b.view().character.trades?.[id('s')]?.state).toBe('prep');
    expect(b.view().character.gold).toBe(1000 - price);
    expect(b.view().character.escrowGold).toBe(price);
    // gặp lại bạn đã commit → tDo → commit bù: vàng bên mua chốt, escrow về 0
    await b.ok('trade.commit', { tradeId: id('s') }, req(id('s'), 'commit'));
    expect(b.view().character.escrowGold).toBe(0);
    expect(b.view().character.gold).toBe(1000 - price);
  });

  it('balo bên nhận đầy (TRD-02): prepare bị từ chối BAG_FULL, không trừ vàng/đồ bên nào; còn đúng 1 chỗ thì được', async () => {
    const { a, b, item, price, wire } = await pair(make);
    const fill = (n: number) => b.ok('dev.grant', { items: Array.from({ length: n }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    await fill(BAG_CAPACITY);
    const r = await prepB(b, id('f1'), wire, price);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('BAG_FULL');
    expect(b.view().character.gold).toBe(1000);
    expect(b.view().character.escrowGold ?? 0).toBe(0);
    expect(b.view().character.trades?.[id('f1')]).toBeUndefined();
    expect((await prepA(a, id('f1'), item.id, price)).ok).toBe(true); // bên đưa món không bị chặn
    expect(a.view().character.trades?.[id('f1')]?.state).toBe('prep');
    expect([...a.view().items.values()].filter((i) => i.state === 'OWNED')).toHaveLength(1);
    await checkLedgerInvariants(b);
  });

  it('balo còn đúng 1 chỗ: prepare được', async () => {
    const { b, price, wire } = await pair(make);
    await b.ok('dev.grant', { items: Array.from({ length: BAG_CAPACITY - 1 }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    expect((await prepB(b, id('f0'), wire, price)).ok).toBe(true);
  });

  it('balo đầy lúc commit (sau prepare): commit từ chối BAG_FULL, không đổi gì; abort trả lại vàng', async () => {
    const { b, price, wire } = await pair(make);
    expect((await prepB(b, id('f2'), wire, price)).ok).toBe(true);
    await b.ok('dev.grant', { items: Array.from({ length: BAG_CAPACITY }, () => ({ templateId: TPL, level: 1, rarity: 'common' })) });
    const goldBefore = b.view().character.gold;
    const c = await b.run('trade.commit', { tradeId: id('f2') }, req(id('f2'), 'commit'));
    expect(c.ok).toBe(false);
    if (!c.ok) expect(c.error.code).toBe('BAG_FULL');
    expect(b.view().character.gold).toBe(goldBefore);
    expect(b.view().character.trades?.[id('f2')]?.state).toBe('prep');
    expect([...b.view().items.values()].filter((i) => i.state === 'OWNED' && i.source === 'TRADE')).toHaveLength(0);
    await b.ok('trade.abort', { tradeId: id('f2') }, req(id('f2'), 'abort'));
    expect(b.view().character.gold).toBe(1000);
    expect(b.view().character.escrowGold ?? 0).toBe(0);
    await checkLedgerInvariants(b);
  });
});
