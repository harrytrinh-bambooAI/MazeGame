// Tích hợp E7–E9 qua LocalGameService (CommandProcessor + lưu trữ thật/giả lập), chạy trên cả bộ nhớ và IndexedDB.
import { newRequestId } from '@/core/ids';
import { previewAutosell } from '@/domain/autosell/autosell';
import type { CraftResult } from '@/domain/commands/craftCommands';
import type { SellResult } from '@/domain/commands/itemCommands';
import type { RewardResult } from '@/domain/commands/rewardCommands';
import type { ShopState } from '@/domain/commands/shopCommands';
import { matKey, useKey } from '@/domain/inventory/keys';
import { queryEquipment } from '@/domain/inventory/query';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import { buyPrice, getTemplate, rarityTier, usableByClass } from '@/domain/items/items';
import { MemoryStorage } from '@/storage/memoryStorage';
import { checkLedgerInvariants, content, factories, harness, type Harness } from './testkit';

const AUTOSELL_ON = { enabled: true, rarities: ['common', 'uncommon'] };
const boss = (key = 'run1:boss') => ({ source: { kind: 'boss', key, bossId: 'moss_bear', regionId: 'forest', level: 10 } });
const enemy = (key: string, level = 5) => ({ source: { kind: 'enemy', key, enemyId: 'moss_wolf', level } });
const treasure = (key: string, level = 10) => ({ source: { kind: 'chest', key, regionId: 'forest', level, tier: 'treasure' } });

/** Cho nhân vật đồ thử: trả id món theo thứ tự. */
async function give(h: Harness, items: { templateId: string; level: number; rarity: string }[], extra: Record<string, unknown> = {}) {
  return (await h.ok<{ itemIds: string[] }>('dev.grant', { items, ...extra })).itemIds;
}

describe.each(factories)('E7–E9 trên $name', ({ make }) => {
  describe('rơi đồ & tự nhặt', () => {
    it('LOOT-01 · hạ quái: đồ ghi thẳng vào balo, có tóm tắt gọn', async () => {
      const h = await harness(await make());
      let got: RewardResult | undefined;
      for (let i = 0; i < 60 && !got?.items.length; i++) got = await h.ok<RewardResult>('reward.claim', enemy(`m:e${i}`));
      expect(got!.items.length).toBeGreaterThan(0);
      for (const it of got!.items) expect(h.view().items.get(it.itemId)?.state).toBe('OWNED');
      expect(got!.summary.text).toMatch(/^Đã nhặt \d+ món · Giữ \d+ · \+\d+ vàng$/);
      expect(got!.summary.kept).toBe(got!.summary.picked);
      await checkLedgerInvariants(h);
    });

    it('LOOT-02 · boss: thưởng bảo đảm, tải lại game không nhận trùng, không mất', async () => {
      const storage = await make();
      const h = await harness(storage, 'mage');
      const r = await h.ok<RewardResult>('reward.claim', boss());
      const stacks = Object.fromEntries(r.stacks.map((s) => [s.key, s.qty]));
      expect(stacks[matKey('moss_shard')]).toBeGreaterThanOrEqual(2);
      expect(stacks[matKey('forest_badge')]).toBe(1);
      expect(r.items.length).toBeGreaterThanOrEqual(1);
      expect(usableByClass(content, getTemplate(content, r.items[0]!.templateId), 'mage')).toBe(true);
      expect(r.exp).toBeGreaterThan(0);
      const h2 = await h.reopen();
      const again = await h2.ok<RewardResult>('reward.claim', boss());
      expect(again.duplicate).toBe(true);
      expect(h2.view().stacks.get(matKey('moss_shard'))?.qty).toBe(stacks[matKey('moss_shard')]);
      for (const it of r.items) expect(h2.view().items.get(it.itemId)?.state).toBe('OWNED');
      expect(h2.view().character.flags['boss:moss_bear']).toBe(true);
      await checkLedgerInvariants(h2);
    });

    it('từ chối boss không thuộc vùng', async () => {
      const h = await harness(await make());
      const r = await h.run('reward.claim', { source: { kind: 'boss', key: 'x', bossId: 'eclipse_dragon', regionId: 'forest', level: 10 } });
      expect(r.ok).toBe(false);
    });
  });

  describe('balo, mặc đồ, tự bán', () => {
    it('mặc búa 2 tay → khiên tự cất; không đeo khiên khi cầm 2 tay; nghỉ hồi đúng HP có trang bị', async () => {
      const h = await harness(await make());
      const [sword, hammer, shield, armor] = await give(
        h,
        [
          { templateId: 'forest_sword', level: 1, rarity: 'common' },
          { templateId: 'forest_hammer', level: 1, rarity: 'common' },
          { templateId: 'forest_shield', level: 1, rarity: 'common' },
          { templateId: 'forest_armor', level: 1, rarity: 'rare' },
        ],
      );
      await h.ok('item.equip', { itemId: sword });
      await h.ok('item.equip', { itemId: shield });
      const r = await h.ok<{ unequipped: string[] }>('item.equip', { itemId: hammer });
      expect(r.unequipped.sort()).toEqual([sword!, shield!].sort());
      expect(h.view().character.equipment).toEqual({ weapon: hammer });
      expect(await h.run('item.equip', { itemId: shield })).toMatchObject({ ok: false, error: { code: 'SHIELD_LOCKED' } });
      await h.ok('item.equip', { itemId: armor });
      const hp = await h.ok<{ hp: number }>('character.rest');
      expect(hp.hp).toBe(characterStats(content, { ...h.view().character, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, h.view().items).hp); // nghỉ lưu theo chỉ số ván chơi (kit)
      expect(hp.hp).toBeGreaterThan(120);
    });

    it('SELL-01 · bật tự bán rồi nhận đồ tím/vàng/bạch kim, đồ bộ, nguyên liệu → tất cả được giữ', async () => {
      const h = await harness(await make());
      // Mặc đủ đồ mạnh để có mốc so sánh (đồ trắng/xanh rơi ra có thể bị bán).
      const strong = await give(
        h,
        ['weapon', 'helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'shield', 'ring', 'necklace'].map((slot) => ({
          templateId: slot === 'weapon' ? 'castle_sword' : `castle_${slot}`,
          level: 50,
          rarity: 'mythic',
        })),
        { exp: 500_000 },
      );
      for (const id of strong) await h.ok('item.equip', { itemId: id });
      await h.ok('autosell.setPolicy', { policy: AUTOSELL_ON });
      let autoSold = 0;
      // Rơi đồ ngẫu nhiên: nhận tối thiểu 40 lần, nhận thêm (trần 400) đến khi có ít nhất một món bị tự bán → ca không còn tùy may rủi.
      for (let i = 0; i < 400 && (i < 40 || autoSold === 0); i++) {
        const r = await h.ok<RewardResult>('reward.claim', i % 2 ? treasure(`t${i}`) : { source: { kind: 'chest', key: `c${i}`, regionId: 'forest', level: 10 } });
        for (const it of r.items) {
          const item = h.view().items.get(it.itemId)!;
          if (rarityTier(content, it.rarity) >= 2 || it.setId) {
            expect(it.autoSold).toBe(false);
            expect(item.state).toBe('OWNED');
          }
          if (it.autoSold) {
            autoSold++;
            expect(item.state).toBe('SOLD');
          }
        }
        for (const s of r.stacks) expect(h.view().stacks.get(s.key)!.qty).toBeGreaterThanOrEqual(s.qty);
        if (r.summary.autoSold) expect(r.summary.text).toContain(`Tự bán ${r.summary.autoSold}`);
      }
      expect(autoSold).toBeGreaterThan(0);
      await checkLedgerInvariants(h);
    });

    it('SELL-03 · đồ vừa mua / vừa craft / chưa đủ cấp không tự bán; SELL-04 · đổi quy tắc không quét bán khi chưa xác nhận', async () => {
      const h = await harness(await make());
      const [weapon] = await give(h, [{ templateId: 'mine_sword', level: 11, rarity: 'uncommon' }], { exp: 20_000, gold: 5_000 });
      await h.ok('item.equip', { itemId: weapon });
      const junk = await give(h, [0, 1, 2, 3].map(() => ({ templateId: 'forest_sword', level: 2, rarity: 'common' })));
      const future = await give(h, [{ templateId: 'castle_sword', level: 45, rarity: 'common' }]);
      // Một món mua từ shop (cấp thấp, trắng nếu có).
      const shop = await h.ok<ShopState>('shop.open');
      const cheap = shop.offers.filter((o) => o.slot === 'weapon' && o.rarity === 'common' && o.level <= 11).sort((a, b) => a.price - b.price)[0];
      const bought = cheap ? (await h.ok<{ itemId: string }>('shop.buy', { offerId: cheap.offerId, visitId: shop.visitId })).itemId : null;

      const goldBefore = h.view().character.gold;
      await h.ok('autosell.setPolicy', { policy: AUTOSELL_ON });
      // SELL-04: không có gì bị bán chỉ vì bật/đổi quy tắc.
      expect(h.view().character.gold).toBe(goldBefore);
      for (const id of junk) expect(h.view().items.get(id)!.state).toBe('OWNED');

      const preview = previewAutosell(content, h.view());
      const ids = preview.items.map((i) => i.itemId);
      expect(ids.sort()).toEqual([...junk].sort());
      expect(ids).not.toContain(future[0]);
      if (bought) expect(ids).not.toContain(bought);

      const applied = await h.ok<SellResult & { kept: string[] }>('autosell.apply', { itemIds: [...ids, weapon, future[0]] });
      expect(applied.sold.map((s) => s.itemId).sort()).toEqual([...junk].sort());
      expect(applied.kept.sort()).toEqual([weapon!, future[0]!].sort());
      expect(h.view().character.gold).toBe(goldBefore + preview.totalGold);
      await checkLedgerInvariants(h);
    });

    it('bán thủ công: không bán đồ đang mặc/khóa; đồ hiếm cần xác nhận', async () => {
      const h = await harness(await make());
      const [worn, locked, rare] = await give(h, [
        { templateId: 'forest_sword', level: 1, rarity: 'common' },
        { templateId: 'forest_helmet', level: 1, rarity: 'common' },
        { templateId: 'forest_ring', level: 1, rarity: 'legendary' },
      ]);
      await h.ok('item.equip', { itemId: worn });
      await h.ok('item.setFlags', { itemIds: [locked], locked: true });
      expect(await h.run('item.sell', { itemIds: [worn] })).toMatchObject({ ok: false, error: { code: 'EQUIPPED' } });
      expect(await h.run('item.sell', { itemIds: [locked] })).toMatchObject({ ok: false, error: { code: 'LOCKED' } });
      expect(await h.run('item.sell', { itemIds: [rare] })).toMatchObject({ ok: false, error: { code: 'NEEDS_CONFIRM' } });
      expect(h.view().character.gold).toBe(0);
      const sold = await h.ok<SellResult>('item.sell', { itemIds: [rare], confirm: true });
      expect(sold.gold).toBe(Math.floor(0.2 * buyPrice(content, h.view().items.get(rare!)!)));
      await checkLedgerInvariants(h);
    });

    it('SELL-05 · mua lại món đã bán: trừ đúng vàng đã nhận, khôi phục nguyên trạng, không lấy lần hai', async () => {
      const h = await harness(await make());
      const [id] = await give(h, [{ templateId: 'forest_gloves', level: 4, rarity: 'uncommon' }]);
      const snapshot = structuredClone(h.view().items.get(id!)!);
      const sold = await h.ok<SellResult>('item.sell', { itemIds: [id] });
      const saleId = sold.sold[0]!.saleId;
      await h.ok('dev.grant', { gold: 1_000 });
      const before = h.view().character.gold;
      await h.ok('sales.buyback', { saleId });
      expect(h.view().character.gold).toBe(before - sold.gold);
      const back = h.view().items.get(id!)!;
      expect(back).toMatchObject({ state: 'OWNED', stats: snapshot.stats, affixes: snapshot.affixes, level: snapshot.level, rarity: snapshot.rarity });
      expect(await h.run('sales.buyback', { saleId })).toMatchObject({ ok: false, error: { code: 'ALREADY_BOUGHT_BACK' } });
      expect(h.view().sales.get(saleId)!.boughtBack).toBe(true);
      await checkLedgerInvariants(h);
    });

    it('mua lại cần đủ vàng', async () => {
      const h = await harness(await make());
      const [id] = await give(h, [{ templateId: 'forest_gloves', level: 4, rarity: 'uncommon' }]);
      const sold = await h.ok<SellResult>('item.sell', { itemIds: [id] });
      await h.ok('shop.buyConsumable', { consumableId: 'hp_potion', qty: 1 }); // tiêu hết vàng vừa bán
      expect(h.view().character.gold).toBeLessThan(sold.gold);
      expect(await h.run('sales.buyback', { saleId: sold.sold[0]!.saleId })).toMatchObject({ ok: false, error: { code: 'NOT_ENOUGH_GOLD' } });
    });

    it('dùng vật phẩm: trừ đúng 1, hết thì báo', async () => {
      const h = await harness(await make());
      await h.ok('dev.grant', { stacks: { [useKey('hp_potion')]: 1 } });
      expect(await h.ok('inventory.useConsumable', { consumableId: 'hp_potion' })).toMatchObject({ left: 0, effect: { type: 'heal_hp' } });
      expect(await h.run('inventory.useConsumable', { consumableId: 'hp_potion' })).toMatchObject({ ok: false });
    });
  });

  describe('cửa hàng', () => {
    it('SHOP-01/02 · mỗi lần mở = lượt mới 8 ô; gửi lại cùng requestId không tạo lượt mới', async () => {
      const h = await harness(await make());
      const rid = newRequestId();
      const a = await h.ok<ShopState>('shop.open', {}, rid);
      const again = await h.run<ShopState>('shop.open', {}, rid);
      expect(again).toMatchObject({ ok: true, replayed: true, value: { visitId: a.visitId } });
      expect(h.view().shop!.visitCount).toBe(1);
      const b = await h.ok<ShopState>('shop.open');
      expect(b.visitId).not.toBe(a.visitId);
      expect(b.offers).toHaveLength(8);
      expect(new Set(b.offers.map((o) => o.offerId)).size).toBe(8);
      expect(b.counter.map((c) => c.consumableId)).toContain('hp_potion');
      expect(h.view().shop!.visitCount).toBe(2);
    });

    it('SHOP-03 · ghim giữ nguyên giá/thuộc tính qua mở lại shop, thoát game, lên cấp; quầy chính vẫn đổi', async () => {
      const h = await harness(await make());
      const s1 = await h.ok<ShopState>('shop.open');
      const target = s1.offers[0]!;
      await h.ok('shop.pin', { offerId: target.offerId });
      const h2 = await h.reopen();
      await h2.ok('dev.grant', { exp: 3_000 });
      const s2 = await h2.ok<ShopState>('shop.open');
      expect(s2.pins).toEqual([target]);
      expect(s2.offers.map((o) => o.offerId)).not.toContain(target.offerId);
      await h2.ok('dev.grant', { gold: target.price });
      const bought = await h2.ok<{ itemId: string; fromPin: boolean }>('shop.buy', { offerId: target.offerId });
      expect(bought.fromPin).toBe(true);
      const item = h2.view().items.get(bought.itemId)!;
      expect(item).toMatchObject({ source: 'SHOP', paidPrice: target.price, stats: target.stats, affixes: target.affixes, level: target.level });
      expect(h2.view().shop!.pins).toHaveLength(0);
      await checkLedgerInvariants(h2);
    });

    it('ghim tối đa 10 món, bỏ ghim để dành chỗ', async () => {
      const h = await harness(await make());
      const s = await h.ok<ShopState>('shop.open');
      for (const o of s.offers) await h.ok('shop.pin', { offerId: o.offerId });
      const s2 = await h.ok<ShopState>('shop.open');
      const fresh = s2.offers.filter((o) => !s2.pins.some((p) => p.offerId === o.offerId));
      for (const o of fresh.slice(0, 2)) await h.ok('shop.pin', { offerId: o.offerId });
      expect(h.view().shop!.pins).toHaveLength(10);
      expect(await h.run('shop.pin', { offerId: fresh[2]!.offerId })).toMatchObject({ ok: false, error: { code: 'PIN_LIMIT' } });
      await h.ok('shop.unpin', { offerId: s.offers[0]!.offerId });
      await h.ok('shop.pin', { offerId: fresh[2]!.offerId });
      expect(h.view().shop!.pins).toHaveLength(10);
    });

    it('SHOP-04 · hàng đã bán, đề nghị cũ hết hiệu lực, thiếu vàng → từ chối an toàn', async () => {
      const h = await harness(await make());
      const s1 = await h.ok<ShopState>('shop.open');
      const o = s1.offers[0]!;
      expect(await h.run('shop.buy', { offerId: o.offerId, visitId: s1.visitId })).toMatchObject({ ok: false, error: { code: 'NOT_ENOUGH_GOLD' } });
      expect(h.view().items.size).toBe(0);
      await h.ok('dev.grant', { gold: 100_000 });
      await h.ok('shop.buy', { offerId: o.offerId, visitId: s1.visitId });
      const gold = h.view().character.gold;
      expect(await h.run('shop.buy', { offerId: o.offerId, visitId: s1.visitId })).toMatchObject({ ok: false, error: { code: 'SOLD_OUT' } });
      await h.ok('shop.open');
      expect(await h.run('shop.buy', { offerId: s1.offers[1]!.offerId, visitId: s1.visitId })).toMatchObject({ ok: false, error: { code: 'OFFER_EXPIRED' } });
      expect(await h.run('shop.buy', { offerId: s1.offers[1]!.offerId })).toMatchObject({ ok: false, error: { code: 'OFFER_EXPIRED' } });
      expect(h.view().character.gold).toBe(gold);
      expect(h.view().items.size).toBe(1);
      await checkLedgerInvariants(h);
    });

    it('SHOP-06 · mua rồi bán ngay không có lời', async () => {
      const h = await harness(await make());
      await h.ok('dev.grant', { gold: 1_000_000 });
      for (let v = 0; v < 5; v++) {
        const s = await h.ok<ShopState>('shop.open');
        for (const o of s.offers) {
          const before = h.view().character.gold;
          const { itemId } = await h.ok<{ itemId: string }>('shop.buy', { offerId: o.offerId, visitId: s.visitId });
          await h.ok('item.sell', { itemIds: [itemId], confirm: true });
          expect(h.view().character.gold).toBeLessThan(before);
          expect(before - h.view().character.gold).toBeGreaterThanOrEqual(o.price - Math.floor(o.price * 0.2));
        }
      }
      await checkLedgerInvariants(h);
    });
  });

  describe('chế tạo & nhiệm vụ "Ánh Lửa Trong Xưởng"', () => {
    it('CRAFT-01 · chưa làm nhiệm vụ: không craft được, báo điều kiện', async () => {
      const h = await harness(await make());
      await h.ok('dev.grant', { stacks: { [matKey('moss_shard')]: 10 }, gold: 10_000 });
      const r = await h.run('craft.make', { recipeId: 'moss_weapon' });
      expect(r).toMatchObject({ ok: false, error: { code: 'LOCKED' } });
      expect(!r.ok && r.error.message).toMatch(/Ánh Lửa Trong Xưởng/);
      expect(await h.run('quest.workshopUnlock')).toMatchObject({ ok: false, error: { code: 'NOT_READY' } });
      expect(h.view().stacks.get(matKey('moss_shard'))!.qty).toBe(10);
    });

    it('CRAFT-02 · hạ Gấu Rêu → mở xưởng vĩnh viễn + một lượt hướng dẫn miễn phí đủ đầu vào', async () => {
      const h = await harness(await make(), 'ranger');
      await h.ok('dev.grant', { exp: 3_000 }); // cấp 7
      await h.ok('reward.claim', boss());
      const q = await h.ok<{ tutorialLevel: number; alreadyUnlocked: boolean }>('quest.workshopUnlock');
      expect(q).toMatchObject({ alreadyUnlocked: false, tutorialLevel: h.view().character.level });
      const h2 = await h.reopen();
      expect(h2.view().character.flags['workshop_unlocked']).toBe(true);
      const shards = h2.view().stacks.get(matKey('moss_shard'))!.qty;
      const gold = h2.view().character.gold;
      const t = await h2.ok<CraftResult>('craft.make', { recipeId: 'tutorial_moss' });
      expect(t).toMatchObject({ fee: 0, tutorial: true, item: { rarity: 'uncommon', level: q.tutorialLevel } });
      expect(usableByClass(content, getTemplate(content, t.item.templateId), 'ranger')).toBe(true);
      expect(h2.view().stacks.get(matKey('moss_shard'))!.qty).toBe(shards - 2);
      expect(h2.view().character.gold).toBe(gold);
      // Một lần duy nhất, kể cả nhận lại nhiệm vụ.
      expect(await h2.run('craft.make', { recipeId: 'tutorial_moss' })).toMatchObject({ ok: false, error: { code: 'LOCKED' } });
      expect(await h2.ok('quest.workshopUnlock')).toMatchObject({ alreadyUnlocked: true });
      expect(await h2.run('craft.make', { recipeId: 'tutorial_moss' })).toMatchObject({ ok: false });
      await checkLedgerInvariants(h2);
    });

    it('CRAFT-03 · boss không rơi lõi vẫn tích huy hiệu và đổi 4 → 1 lõi', async () => {
      const h = await harness(await make());
      for (let i = 0; i < 4; i++) await h.ok('reward.claim', boss(`run${i}:boss`));
      expect(h.view().stacks.get(matKey('forest_badge'))!.qty).toBe(4);
      const cores = h.view().stacks.get(matKey('forest_core'))?.qty ?? 0;
      await h.ok('craft.exchangeBadges', { regionId: 'forest' });
      expect(h.view().stacks.get(matKey('forest_badge'))!.qty).toBe(0);
      expect(h.view().stacks.get(matKey('forest_core'))!.qty).toBe(cores + 1);
      expect(await h.run('craft.exchangeBadges', { regionId: 'forest' })).toMatchObject({ ok: false, error: { code: 'NOT_ENOUGH' } });
    });

    it('CRAFT-04 · craft hợp lệ: đúng món 100%, trừ đúng nguyên liệu + phí 25%, đầu ra được bảo vệ', async () => {
      const h = await harness(await make(), 'mage');
      await h.ok('dev.grant', { flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { [matKey('moss_shard')]: 5 }, gold: 1_000, exp: 20_000 });
      const r = await h.ok<CraftResult>('craft.make', { recipeId: 'moss_weapon' });
      expect(r.item).toMatchObject({ templateId: 'craft_moss_wand', rarity: 'uncommon', level: 10 });
      expect(r.item.affixes.map((a) => a.stat)).toEqual(['mana']); // biến thể mặc định Pháp sư = Năng lượng
      expect(r.fee).toBe(Math.ceil(0.25 * buyPrice(content, r.item)));
      expect(h.view().character.gold).toBe(1_000 - r.fee);
      expect(h.view().stacks.get(matKey('moss_shard'))!.qty).toBe(1);
      const item = h.view().items.get(r.itemId)!;
      expect(item.source).toBe('CRAFT');
      await h.ok('autosell.setPolicy', { policy: AUTOSELL_ON });
      expect(previewAutosell(content, h.view()).items.map((i) => i.itemId)).not.toContain(r.itemId);
      // Thiếu nguyên liệu → báo rõ, không trừ gì.
      expect(await h.run('craft.make', { recipeId: 'moss_weapon', variant: 'attack' })).toMatchObject({ ok: false, error: { code: 'MISSING_MATERIALS', message: 'Còn thiếu 3 Mảnh Rêu Sáng.' } });
      await checkLedgerInvariants(h);
    });

    it('CRAFT-05 · bấm lặp cùng requestId → một kết quả; ngắt giữa giao dịch không mất đầu vào', async () => {
      const storage = await make();
      const h = await harness(storage);
      await h.ok('dev.grant', { flags: ['workshop_unlocked', 'recipe:moss_armor'], stacks: { [matKey('moss_shard')]: 8 }, gold: 1_000 });
      const rid = newRequestId();
      const all = await Promise.all([1, 2, 3, 4, 5].map(() => h.run<CraftResult>('craft.make', { recipeId: 'moss_armor' }, rid)));
      expect(all.every((r) => r.ok)).toBe(true);
      expect(new Set(all.map((r) => r.ok && r.value.itemId)).size).toBe(1);
      expect(h.view().items.size).toBe(1);
      expect(h.view().stacks.get(matKey('moss_shard'))!.qty).toBe(4);
      if (storage instanceof MemoryStorage) {
        storage.failNextCommit = true;
        const gold = h.view().character.gold;
        const failed = await h.run('craft.make', { recipeId: 'moss_armor' });
        expect(failed).toMatchObject({ ok: false, error: { code: 'SAVE_FAILED' } });
        expect(h.view().stacks.get(matKey('moss_shard'))!.qty).toBe(4);
        expect(h.view().character.gold).toBe(gold);
        expect(h.view().items.size).toBe(1);
      }
      await checkLedgerInvariants(h);
    });
  });

  describe('mê cung đang chơi dở', () => {
    it('lưu (ghi đè), đọc lại sau khi thoát, kết thúc thì xóa', async () => {
      const h = await harness(await make());
      const base = { mazeKey: 'forest_01', levelId: 'forest_01', seed: 'abc', runId: 'r1' };
      await h.ok('maze.save', { ...base, state: { pos: [1, 2], opened: ['d1'] } });
      await h.ok('maze.save', { ...base, state: { pos: [3, 4], opened: ['d1', 'd2'] } });
      const h2 = await h.reopen();
      expect(h2.view().mazes.get('forest_01')).toMatchObject({ ...base, state: { pos: [3, 4], opened: ['d1', 'd2'] } });
      expect(await h2.ok('maze.end', { mazeKey: 'forest_01' })).toEqual({ ended: true });
      const h3 = await h2.reopen();
      expect(h3.view().mazes.size).toBe(0);
      expect(await h3.ok('maze.end', { mazeKey: 'forest_01' })).toEqual({ ended: false });
    });
  });

  it('truy vấn balo: lọc slot/độ hiếm/dùng được/tìm tiếng Việt không dấu, phân trang', async () => {
    const h = await harness(await make());
    await give(h, [
      { templateId: 'mine_sword', level: 12, rarity: 'legendary' },
      { templateId: 'forest_sword', level: 1, rarity: 'common' },
      { templateId: 'forest_helmet', level: 1, rarity: 'uncommon' },
    ]);
    const q = (f: Parameters<typeof queryEquipment>[2]) => queryEquipment(content, h.view(), f).items.map((i) => i.templateId);
    expect(q({ search: 'kiem binh minh' })).toEqual(['mine_sword']);
    expect(q({ slot: 'weapon', usableNow: true })).toEqual(['forest_sword']);
    expect(q({ tooHighLevel: true })).toEqual(['mine_sword']);
    expect(q({ rarities: ['uncommon'] })).toEqual(['forest_helmet']);
    expect(queryEquipment(content, h.view(), {}, { offset: 1, limit: 1 })).toMatchObject({ total: 3 });
  });
});
