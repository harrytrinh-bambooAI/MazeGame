// Property test kinh tế (Docs/PLAN E7/4.1): chuỗi lệnh ngẫu nhiên mua/bán/mua lại/craft/nhận thưởng/tự bán →
//   vàng = tổng sổ giao dịch, món sở hữu = Σ vào − Σ ra (không nhân đôi/biến mất),
//   không bán được món đang mặc / đã khóa / đồ hiếm khi chưa xác nhận.
import fc from 'fast-check';
import { Rng } from '@/core/rng';
import { newRequestId } from '@/core/ids';
import { previewAutosell } from '@/domain/autosell/autosell';
import type { ShopState } from '@/domain/commands/shopCommands';
import { matKey } from '@/domain/inventory/keys';
import { equippedIds } from '@/domain/items/equipment';
import { rarityTier } from '@/domain/items/items';
import type { OfferRecord } from '@/domain/records';
import { MemoryStorage } from '@/storage/memoryStorage';
import { checkLedgerInvariants, content, factories, harness, type Harness } from './testkit';

interface World {
  h: Harness;
  oldOffers: OfferRecord[];
  lastCmd: { type: string; args: Record<string, unknown>; requestId: string } | null;
  keys: number;
}

const OPS = 14;

async function step(w: World, op: number, a: number, flag: boolean): Promise<void> {
  const { h } = w;
  const v = h.view();
  const owned = [...v.items.values()].filter((i) => i.state === 'OWNED');
  const pick = <T>(list: readonly T[]) => (list.length ? list[a % list.length] : undefined);
  const send = async (type: string, args: Record<string, unknown> = {}) => {
    const requestId = newRequestId();
    w.lastCmd = { type, args, requestId };
    return h.run(type, args, requestId);
  };

  switch (op % OPS) {
    case 0: {
      // Nhận thưởng: khóa mới hoặc trùng khóa cũ (LOOT-02).
      const key = flag && w.keys > 0 ? `k${a % w.keys}` : `k${w.keys++}`;
      const kinds = [
        { kind: 'enemy', key, enemyId: 'moss_wolf', level: 1 + (a % 10) },
        { kind: 'chest', key, regionId: 'forest', level: 1 + (a % 10) },
        { kind: 'chest', key, regionId: 'forest', level: 10, tier: 'treasure' },
        { kind: 'boss', key, bossId: 'moss_bear', regionId: 'forest', level: 10 },
      ];
      await send('reward.claim', { source: kinds[a % kinds.length] });
      break;
    }
    case 1: {
      const s = await send('shop.open');
      if (s.ok) w.oldOffers.push(...(s.value as ShopState).offers);
      break;
    }
    case 2: {
      // Mua: đề nghị hiện tại hoặc đề nghị cũ (phải bị từ chối nếu hết hiệu lực).
      const offer = flag ? pick(v.shop?.offers ?? []) : pick(w.oldOffers);
      if (offer) await send('shop.buy', { offerId: offer.offerId, visitId: offer.visitId });
      break;
    }
    case 3: {
      const offer = pick(v.shop?.offers ?? []);
      if (offer) await send(flag ? 'shop.pin' : 'shop.unpin', { offerId: offer.offerId });
      break;
    }
    case 4: {
      // Bán thủ công bất kỳ món nào (kể cả đang mặc/khóa/hiếm) — kiểm bất biến ngay sau.
      const item = pick(owned);
      if (!item) break;
      const worn = equippedIds(v.character).has(item.id);
      const r = await send('item.sell', { itemIds: [item.id], confirm: flag });
      if (r.ok) {
        expect(worn).toBe(false);
        expect(item.locked).toBe(false);
        if (rarityTier(content, item.rarity) >= 2 || item.favorite) expect(flag).toBe(true);
      }
      break;
    }
    case 5: {
      const sale = pick([...v.sales.values()]);
      if (sale) await send('sales.buyback', { saleId: sale.id });
      break;
    }
    case 6:
      await send('autosell.setPolicy', { policy: { enabled: flag, rarities: a % 2 ? ['common'] : ['common', 'uncommon'] } });
      break;
    case 7: {
      const p = previewAutosell(content, v);
      const r = await send('autosell.apply', { itemIds: p.items.map((i) => i.itemId) });
      if (r.ok) {
        // Không bao giờ tự bán đồ hiếm / bộ / đang mặc.
        for (const id of p.items.map((i) => i.itemId)) {
          const it = v.items.get(id)!;
          expect(rarityTier(content, it.rarity)).toBeLessThanOrEqual(1);
          expect(it.setId).toBeNull();
          expect(equippedIds(v.character).has(id)).toBe(false);
        }
      }
      break;
    }
    case 8: {
      const recipes = [...content.recipes.keys()];
      await send('craft.make', { recipeId: recipes[a % recipes.length], variant: flag ? 'attack' : undefined });
      break;
    }
    case 9:
      await send(flag ? 'quest.workshopUnlock' : 'craft.exchangeBadges', { regionId: 'forest' });
      break;
    case 10: {
      const item = pick(owned);
      if (item) await send('item.equip', { itemId: item.id });
      break;
    }
    case 11: {
      const item = pick(owned);
      if (item) await send('item.setFlags', { itemIds: [item.id], [a % 2 ? 'locked' : 'favorite']: flag });
      break;
    }
    case 12:
      // Gửi lại đúng lệnh trước (bấm lặp / mạng chập chờn).
      if (w.lastCmd) await h.run(w.lastCmd.type, w.lastCmd.args, w.lastCmd.requestId);
      break;
    case 13:
      // Nguồn vào: vàng + nguyên liệu (giả lập thưởng nhiệm vụ).
      await send('dev.grant', { gold: (a % 7) * 150, stacks: flag ? { [matKey('moss_shard')]: 2, [matKey('forest_badge')]: 1 } : {} });
      break;
  }
}

describe.each(factories)('bất biến kinh tế trên $name', ({ make }) => {
  it('chuỗi lệnh ngẫu nhiên: vàng & món khớp sổ giao dịch, không bán sai', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.tuple(fc.integer({ min: 0, max: OPS - 1 }), fc.nat(1000), fc.boolean()), { minLength: 5, maxLength: 60 }),
        async (steps) => {
          const storage = await make();
          const w: World = { h: await harness(storage), oldOffers: [], lastCmd: null, keys: 0 };
          for (const [op, a, flag] of steps) await step(w, op, a, flag);
          await checkLedgerInvariants(w.h);
          storage.close();
        },
      ),
      { numRuns: 20 },
    );
  }, 120_000);
});

it('10.000 bước ngẫu nhiên (MemoryStorage): bất biến giữ suốt chuỗi', async () => {
  const rng = new Rng('econ-10k');
  const w: World = { h: await harness(new MemoryStorage(), 'mage'), oldOffers: [], lastCmd: null, keys: 0 };
  for (let i = 1; i <= 10_000; i++) {
    await step(w, rng.int(0, OPS - 1), rng.int(0, 1000), rng.chance(0.5));
    if (i % 2_500 === 0) await checkLedgerInvariants(w.h);
  }
}, 300_000);
