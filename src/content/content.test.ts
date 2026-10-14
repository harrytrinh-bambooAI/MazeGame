import { buildContent, ContentError, getContent, RAW_CONTENT } from './index';

describe('content', () => {
  it('dữ liệu mặc định hợp lệ', () => {
    const c = getContent();
    expect(c.classes.size).toBe(3);
    expect(c.slots).toHaveLength(11);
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
    expect(oneHand.sort()).toEqual(['gun', 'sword', 'wand']);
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
