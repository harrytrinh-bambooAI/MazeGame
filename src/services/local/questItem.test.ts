// US-M4X-15 (PD-426): vật phẩm nhiệm vụ (cờ `quest` ở content) không bán / tự bán / dùng nhầm — chặn ở tầng nghiệp vụ,
// lý do "🔒 Vật nhiệm vụ", vật vẫn còn. Balo không có lệnh vứt (không có đường xoá món nào khác). Content hiện chưa có món
// mang cờ → test bật cờ tạm trên một mẫu thật (module content riêng cho tệp này).
import { previewAutosell } from '@/domain/autosell/autosell';
import { useKey } from '@/domain/inventory/keys';
import { isQuestItem, pickTemplate, QUEST_ITEM_REASON } from '@/domain/items/items';
import { Rng } from '@/core/rng';
import { content, factories, harness } from './testkit';

const QUEST_TPL = 'forest_helmet';
const QUEST_USE = 'hp_potion';

describe.each(factories)('TC-M4X-15-1 · vật phẩm nhiệm vụ trên $name', ({ make }) => {
  beforeAll(() => {
    (content.itemTemplates.get(QUEST_TPL) as { quest?: boolean }).quest = true;
    (content.consumables.get(QUEST_USE) as { quest?: boolean }).quest = true;
  });
  afterAll(() => {
    delete (content.itemTemplates.get(QUEST_TPL) as { quest?: boolean }).quest;
    delete (content.consumables.get(QUEST_USE) as { quest?: boolean }).quest;
  });

  it('thử bán / tự bán / dùng → bị chặn, có lý do; vật phẩm vẫn còn', async () => {
    const h = await harness(await make());
    const { itemIds } = await h.ok<{ itemIds: string[] }>('dev.grant', {
      items: [{ templateId: QUEST_TPL, level: 1, rarity: 'common' }],
      stacks: { [useKey(QUEST_USE)]: 1 },
    });
    const id = itemIds[0]!;
    expect(isQuestItem(content, h.view().items.get(id)!)).toBe(true);

    // Bán (kể cả có xác nhận) → QUEST_ITEM, lý do icon khóa + chữ ngắn.
    for (const confirm of [false, true]) {
      const r = await h.run('item.sell', { itemIds: [id], confirm });
      expect(r).toMatchObject({ ok: false, error: { code: 'QUEST_ITEM' } });
      if (!r.ok) expect(r.error.message.startsWith(QUEST_ITEM_REASON)).toBe(true);
    }
    // Tự bán bỏ qua, lý do giữ = 'quest'.
    await h.ok('autosell.setPolicy', { policy: { enabled: true, rarities: ['common', 'uncommon'] } });
    expect(previewAutosell(content, h.view()).items.map((x) => x.itemId)).not.toContain(id);
    await h.ok('autosell.apply', { itemIds: [id] }).catch(() => undefined);
    // Dùng vật phẩm nhiệm vụ → QUEST_ITEM, không trừ.
    const u = await h.run('inventory.useConsumable', { consumableId: QUEST_USE });
    expect(u).toMatchObject({ ok: false, error: { code: 'QUEST_ITEM' } });
    if (!u.ok) expect(u.error.message.startsWith(QUEST_ITEM_REASON)).toBe(true);

    expect(h.view().items.get(id)?.state).toBe('OWNED');
    expect(h.view().stacks.get(useKey(QUEST_USE))?.qty).toBe(1);
    expect(h.view().character.gold).toBe(0);
  });

  it('mẫu nhiệm vụ không rơi ngẫu nhiên / không bán ở quầy', () => {
    const rng = new Rng('m4x15');
    for (let i = 0; i < 300; i++) expect(pickTemplate(content, rng, { level: 1, classId: null, slot: 'helmet' })?.id).not.toBe(QUEST_TPL);
  });
});
