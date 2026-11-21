// Pet thứ 4 (Tí Tách, PET-01), ngoại hình pet, thẻ tên xe, bộ sưu tập (B13), trạm nhiệm vụ vùng (B12).
import { describe, expect, it } from 'vitest';
import { decos, keepsakes, petSkins, stamps } from '@/domain/character/collection';
import { stationContracts, stationNpcs, stationStory } from '@/domain/story/station';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness } from './testkit';

describe('pet & đồ sưu tập', () => {
  it('chọn Tí Tách từ cấp 10; ngoại hình cần cờ; tên xe cần thẻ', async () => {
    const h = await harness(new MemoryStorage());
    expect((await h.svc.dispatch({ type: 'pet.choose', charId: h.charId, requestId: 'p0', petId: 'titach' })).ok).toBe(false); // cấp 1
    await h.ok('dev.grant', { exp: 200_000 });
    await h.ok('pet.choose', { petId: 'titach' });
    expect(h.view().character.petId).toBe('titach');
    expect((await h.svc.dispatch({ type: 'pet.choose', charId: h.charId, requestId: 'p1', petId: 'unicorn' })).ok).toBe(false);
    expect((await h.svc.dispatch({ type: 'pet.skin', charId: h.charId, requestId: 's0', skinId: 'leaf' })).ok).toBe(false);
    await h.ok('dev.grant', { flags: ['pet_skin:leaf', 'item:cart_tag'] });
    await h.ok('pet.skin', { skinId: 'leaf' });
    expect(h.view().character.petSkin).toBe('leaf');
    await h.ok('pet.skin', { skinId: null });
    expect(h.view().character.petSkin).toBeUndefined();
    await h.ok('cart.name', { name: '  Xe   Đom Đóm siêu tốc dài quá  ' });
    expect(h.view().character.cartName).toBe('Xe Đom Đóm siêu');
  });

  it('bộ sưu tập đọc theo cờ; tem cần Sổ Tem + boss vùng', () => {
    const none = { flags: {} as Record<string, true> };
    expect(stamps(content, none).every((s) => !s.owned)).toBe(true);
    const some = { flags: { 'item:stamp_book': true, 'boss:moss_bear': true, 'item:stamp_crystal': true, 'deco:mailbox': true, 'pet_skin:gear': true } as Record<string, true> };
    expect(stamps(content, some).filter((s) => s.owned).map((s) => s.id)).toEqual(['stamp_forest', 'stamp_crystal']);
    expect(keepsakes(content, some).find((k) => k.id === 'item:stamp_book')!.owned).toBe(true);
    expect(decos(content, some).find((d) => d.id === 'mailbox')!.owned).toBe(true);
    expect(petSkins(content, some).find((d) => d.id === 'gear')!.owned).toBe(true);
    // Gợi ý lấy đúng tên nhiệm vụ trao cờ.
    expect(keepsakes(content, none).find((k) => k.id === 'item:cart_tag')!.how).toMatch(/^Nhiệm vụ "/);
  });

  it('trạm vùng: mỗi vùng có NPC trạm; hợp đồng của vùng chia hết cho các NPC, không trùng', () => {
    for (const r of content.regions.filter((x) => x.levelRange)) {
      const npcs = stationNpcs(content, r.id);
      expect(npcs.length, r.id).toBeGreaterThan(0);
      const all = npcs.flatMap((n) => stationContracts(content, n).map((t) => t.id));
      const pool = content.quests.templates.filter((t) => t.regions.includes(r.id)).map((t) => t.id);
      expect(new Set(all).size).toBe(all.length);
      expect(all.sort()).toEqual(pool.sort());
    }
    const say = content.npcs.get('say')!;
    const list = stationStory(content, { level: 1, flags: {} }, say);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((x) => x.quest.giver === 'say')).toBe(true);
  });
});
