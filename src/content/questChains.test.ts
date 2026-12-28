// US-090-8/10 · AC-090-10-1, 10-2, 8-1, FC-090-10-14, AC-090-10-9: dữ liệu chuỗi Lời Nhắn L1–L5.
import { getContent } from '@/content';

const content = getContent();
const chains = content.questChains.chains;

const REGIONS = {
  L1: ['village', 'forest', 'village'],
  L2: ['forest', 'crystal_mine', 'forest'],
  L3: ['crystal_mine', 'mist_swamp', 'crystal_mine'],
  L4: ['mist_swamp', 'gear_citadel', 'mist_swamp'],
  L5: ['gear_citadel', 'sun_moon_castle', 'village'],
} as const;
const TYPES: Record<string, string[]> = { L1: ['pickup', 'visit'], L2: ['visit', 'escort'], L3: ['pickup', 'sequence'], L4: ['visit', 'anchor'], L5: ['rotate', 'visit'] };
const STEP_TYPES = ['light', 'visit', 'rotate', 'sequence', 'spawner', 'anchor', 'escort', 'elite', 'defeat', 'pickup'];

describe('questChains.json', () => {
  it('AC-090-10-1 · đúng 5 chuỗi L1..L5, mỗi chuỗi 3 bước, vùng theo cột "Nối"', () => {
    expect(chains.map((c) => c.id)).toEqual(['L1', 'L2', 'L3', 'L4', 'L5']);
    for (const c of chains) {
      expect(c.steps).toHaveLength(3);
      expect(c.steps.map((s) => s.region)).toEqual([...REGIONS[c.id as keyof typeof REGIONS]]);
    }
  });

  it('AC-090-10-2 · mọi template của chuỗi nằm trong tập loại của chuỗi (G9) và thuộc 10 loại bước', () => {
    for (const c of chains) for (const s of c.steps) {
      expect(TYPES[c.id]).toContain(s.template);
      expect(STEP_TYPES).toContain(s.template);
    }
  });

  it('AC-090-8-1 · vùng có trong regions.json; biến thể là mẫu có thật, có loại bước đó, dùng được ở vùng chơi', () => {
    for (const c of chains) {
      expect(content.regionById.has(c.region)).toBe(true);
      for (const s of c.steps) {
        expect(content.regionById.has(s.region)).toBe(true);
        const t = content.quests.templates.find((x) => x.id === s.variant);
        expect(t, `${c.id}:${s.variant}`).toBeTruthy();
        const play = content.regionById.get(s.region)!.levelRange ? s.region : c.region;
        expect(t!.regions).toContain(play);
        expect((t!.stages?.['medium'] ?? []).map((x) => x.type)).toContain(s.template);
      }
    }
  });

  it('FC-090-10-14 · thưởng cố định: không trường xác suất / hộp quà / đếm ngược / streak', () => {
    const text = JSON.stringify(chains);
    expect(text).not.toMatch(/prob|weight|chance|timer|countdown|streak|random|loot/i);
    for (const c of chains) expect(Object.keys(c.reward).sort()).toEqual(expect.arrayContaining(['level']));
  });

  it('AC-090-10-9 · không có câu thoại trong dữ liệu chuỗi (T.B.D theo kịch bản)', () => {
    const text = JSON.stringify(chains);
    expect(text).not.toMatch(/"(say|text|line|dialog|dialogue|speech)"/);
  });

  it('cờ chuỗi bật ở bản phát hành 0.9.0 (PD-488, DECISIONS B301-DONE)', () => {
    expect(content.questChains.live).toBe(true);
  });
});
