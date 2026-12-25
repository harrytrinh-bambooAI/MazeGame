// Helen (QT-1) · TC-PARTY-23-0-2: 200 giao dịch ngẫu nhiên giữa hai bé (dịch vụ thật, bộ nhớ), tổng vàng bất biến; vòng mua 🪙🪙🪙 rồi bán lại 🪙 luôn lỗ
import { itemToWire, tradePriceTiers } from '@/domain/trade/trade';
import { checkLedgerInvariants, content, factories, harness } from '@/services/local/testkit';
const TPL = 'forest_helmet';
const RAR = ['common', 'uncommon', 'rare', 'legendary', 'mythic'] as const;
function rng(seed: number) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32); }
describe('TC-PARTY-23-0-2 bảo toàn vàng', () => {
  it('200 giao dịch ngẫu nhiên: tổng vàng (gồm escrow) bất biến, không âm; mỗi món chỉ ở một bên', async () => {
    const mk = factories[0]!.make;
    const A = await harness(await mk()); const B = await harness(await mk());
    await A.ok('dev.grant', { gold: 3000 }); await B.ok('dev.grant', { gold: 3000 });
    const R = rng(20261226);
    const tg = (h: typeof A) => h.view().character.gold + (h.view().character.escrowGold ?? 0);
    const total = () => tg(A) + tg(B);
    const T0 = total();
    let done = 0, refused = 0, minGold = 1e9;
    for (let n = 0; n < 200; n++) {
      const [S, Bu] = R() < 0.5 ? [A, B] : [B, A];
      const g = await S.ok<{ itemIds: string[] }>('dev.grant', { items: [{ templateId: TPL, level: 1, rarity: RAR[Math.floor(R() * 5)]! }] });
      const T1 = total() ;
      const item = S.view().items.get(g.itemIds[0]!)!;
      const tiers = tradePriceTiers(content, item); const price = tiers[Math.floor(R() * tiers.length)]!;
      const tid = `r${n}`; const wire = itemToWire(item);
      const ps = await S.run('trade.prepare', { tradeId: tid, peer: 'X', give: { itemIds: [item.id], gold: 0 }, get: { items: [], gold: price } }, `trade:${tid}:prep`);
      const pb = await Bu.run('trade.prepare', { tradeId: tid, peer: 'Y', give: { itemIds: [], gold: price }, get: { items: [wire], gold: 0 } }, `trade:${tid}:prep`);
      if (R() < 0.15 || !ps.ok || !pb.ok) { if (ps.ok) await S.run('trade.abort', { tradeId: tid }, `trade:${tid}:abort`); if (pb.ok) await Bu.run('trade.abort', { tradeId: tid }, `trade:${tid}:abort`); refused++; }
      else { await S.ok('trade.commit', { tradeId: tid }, `trade:${tid}:commit`); await Bu.ok('trade.commit', { tradeId: tid }, `trade:${tid}:commit`); done++; }
      // dev.grant món là tạo đồ (không tạo vàng): tổng vàng phải bằng T0
      expect(total(), `bước ${n}`).toBe(T0); void T1;
      minGold = Math.min(minGold, A.view().character.gold, B.view().character.gold);
    }
    expect(minGold).toBeGreaterThanOrEqual(0);
    await checkLedgerInvariants(A); await checkLedgerInvariants(B);
    process.stderr.write(`MONEY done=${done} abort=${refused} totalVàng=${total()} (đầu ${T0}) minVàng=${minGold}\n`);
  });
  it('vòng mua 🪙🪙🪙 rồi bán lại 🪙 luôn lỗ (mọi độ hiếm)', async () => {
    const out: string[] = [];
    for (const r of RAR) {
      const A = await (await import('@/services/local/testkit')).harness(await factories[0]!.make());
      const item = (await (async () => { const g = await A.ok<{ itemIds: string[] }>('dev.grant', { items: [{ templateId: TPL, level: 1, rarity: r }] }); return A.view().items.get(g.itemIds[0]!)!; })());
      const tiers = tradePriceTiers(content, item);
      const buy = tiers[tiers.length - 1]!, sell = tiers[0]!;
      expect(sell, `${r}: bán lại ${sell} < mua ${buy}`).toBeLessThan(buy);
      out.push(`${r}: mua ${buy} → bán lại ${sell} (lỗ ${buy - sell})`);
    }
    process.stderr.write("LOOP " + out.join(" | ") + "\n");
  });
});
