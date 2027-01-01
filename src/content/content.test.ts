import { buildContent, ContentError, getContent, RAW_CONTENT } from './index';

describe('content', () => {
  it('dữ liệu mặc định hợp lệ', () => {
    const c = getContent();
    expect(c.classes.size).toBe(6); // + Sát Thủ (S96-07, gate ?cls2) + Dược Sĩ (S97-12, gate ?cls3) + Người Gọi Thú (GT-1, gate ?cls4)
    expect(c.slots).toHaveLength(13); // + Nhẫn 2, Áo choàng (SET-TIER-COLOR §1.4)
    expect(c.rarities.map((r) => r.id)).toEqual(['common', 'uncommon', 'rare', 'legendary', 'mythic']);
    expect(c.regions.filter((r) => r.levelRange)).toHaveLength(5);
  });

  it('khoảng cấp vùng không chồng lấn và đúng Input 7.1', () => {
    const ranges = getContent()
      .regions.filter((r) => r.levelRange)
      .map((r) => r.levelRange);
    expect(ranges).toEqual([
      [1, 10],
      [11, 20],
      [21, 30],
      [31, 40],
      [41, 50],
    ]);
  });

  it('quy tắc tay vũ khí theo DECISIONS', () => {
    const w = getContent().weaponTypes;
    const oneHand = [...w.values()].filter((x) => x.hands === 1).map((x) => x.id);
    expect(oneHand.sort()).toEqual(['bubbler', 'dagger', 'flask', 'gun', 'shuriken', 'sword', 'vinewhip', 'wand', 'whistle']); // + Còi Thú, Roi Dây Leo (GT-1) · Song Đoản Đao 1 tay × 2 lưỡi và Phi Tiêu Bóng (Sát Thủ, S96-10; K-602 BUG-01; Bình Ném + Ống Phun 1 tay, Dược Sĩ S97-12)
  });

  it('báo lỗi tiếng Việt khi dữ liệu sai', () => {
    const bad = { ...RAW_CONTENT, regions: [...(RAW_CONTENT.regions as object[]), { id: 'x' }] };
    expect(() => buildContent(bad)).toThrow(ContentError);
  });

  it('phát hiện khoảng cấp chồng lấn', () => {
    const regions = structuredClone(RAW_CONTENT.regions) as { levelRange: number[] | null }[];
    regions[2]!.levelRange = [10, 20];
    expect(() => buildContent({ ...RAW_CONTENT, regions })).toThrow(/chồng lấn/);
  });
});

describe('quái & chiến đấu', () => {
  it('mọi đòn quái báo trước đủ lâu', () => {
    const c = getContent();
    for (const e of c.enemies.values()) expect(e.attack.telegraphMs).toBeGreaterThanOrEqual(c.combat.minTelegraphMs);
  });
  it('từ chối quái báo trước quá ngắn', () => {
    const enemies = structuredClone(RAW_CONTENT.enemies) as { attack: { telegraphMs: number } }[];
    enemies[0]!.attack.telegraphMs = 100;
    expect(() => buildContent({ ...RAW_CONTENT, enemies })).toThrow(/báo trước/);
  });
});

describe('trang bị, loot, cửa hàng, chế tạo', () => {
  it('đủ mẫu đồ cho mọi ô × mọi cấp 1–50 (mọi độ hiếm), vũ khí cho mọi nghề', () => {
    const c = getContent();
    expect(c.itemTemplateList.length).toBeGreaterThan(100);
    // 3 bộ nghề cũ + Bóng Đêm Sao (S96-10) + 5 bộ vùng (B10); bộ chính gồm cả giày và dây chuyền (SLOT-01).
    expect([...c.sets.values()].filter((s) => s.classAffinity).length).toBe(7); // + 2 bộ Dược Sĩ (S97-15) + Bạn Thú Giáp (GT-1)
    expect([...c.sets.values()].filter((s) => s.regionId).map((s) => s.regionId)).toEqual(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']);
    for (const s of c.sets.values()) expect(s.slots).toEqual(expect.arrayContaining(['boots', 'necklace']));
    expect(c.materialsByRegion.size).toBe(5);
  });

  it('báo lỗi khi thiếu mẫu ở một dải cấp (Input 15.3)', () => {
    // Nhẫn bộ (IN-45) cũng phủ cấp 21–30: bỏ mọi mẫu nhẫn phủ cấp 21 để chỉ còn thiếu mẫu rơi/bán ở đó.
    const items = (structuredClone(RAW_CONTENT.items) as { slot: string; minLevel: number; maxLevel: number }[]).filter((t) => !(t.slot === 'ring' && t.minLevel <= 21 && 21 <= t.maxLevel));
    expect(() => buildContent({ ...RAW_CONTENT, items })).toThrow(/Không có mẫu ring cấp 21 cho độ hiếm common/);
  });

  it('báo lỗi khi thiếu vũ khí cho một nghề ở một dải cấp', () => {
    const items = (structuredClone(RAW_CONTENT.items) as { id: string; weaponType: string | null; minLevel: number; maxLevel: number }[]).filter((t) => !(['wand', 'scepter'].includes(t.weaponType ?? '') && t.minLevel <= 31 && 31 <= t.maxLevel)); // gồm món tay của bộ phủ cấp 31
    expect(() => buildContent({ ...RAW_CONTENT, items })).toThrow(/vũ khí cấp 31 cho nghề mage/);
  });

  it('bảng tỉ lệ loot/shop phải cộng 100%', () => {
    const shop = structuredClone(RAW_CONTENT.shop) as { rarityWeights: Record<string, number> };
    shop.rarityWeights['mythic'] = 1;
    expect(() => buildContent({ ...RAW_CONTENT, shop })).toThrow(/không cộng 100%/);
  });

  it('công thức trỏ đúng nguyên liệu/mẫu; phí craft ≥ giá bán lại', () => {
    const recipes = structuredClone(RAW_CONTENT.recipes) as { materials: Record<string, number>; feeRate: number }[];
    recipes[1]!.materials = { unknown_mat: 1 };
    recipes[2]!.feeRate = 0.1;
    expect(() => buildContent({ ...RAW_CONTENT, recipes })).toThrow(/nguyên liệu unknown_mat lạ[\s\S]*vòng lặp tạo vàng/);
  });

  it('thuộc tính phụ đủ cho Thần thoại (4) ở mọi ô × nghề mà không cần thuộc tính vô dụng', () => {
    const it = structuredClone(RAW_CONTENT.itemization) as { slotAffixPool: Record<string, string[]> };
    it.slotAffixPool['pants'] = ['def', 'hp'];
    expect(() => buildContent({ ...RAW_CONTENT, itemization: it })).toThrow(/pants × nghề guardian/);
  });

  it('mẫu nhiệm vụ gõ sai tên vùng (forrest) thì ném lỗi', () => {
    const q = structuredClone(RAW_CONTENT.quests) as { templates: { regions: string[] }[] };
    q.templates[0]!.regions = ['forrest'];
    expect(() => buildContent({ ...RAW_CONTENT, quests: q })).toThrow(ContentError);
    expect(() => buildContent({ ...RAW_CONTENT, quests: q })).toThrow(/vùng forrest không tồn tại/);
  });
});
