// US-090-8/10 · logic chuỗi Lời Nhắn (domain thuần + lệnh thưởng).
import { getContent, type Content } from '@/content';
import { activeChain, chainFlag, chainOpen, nextStep, stepPlayRegion } from './chain';

const base = getContent();
const live: Content = { ...base, questChains: { ...base.questChains, live: true } };
const off: Content = { ...base, questChains: { ...base.questChains, live: false } };
const actor = (o: { flags?: Record<string, true>; unlockedRegions?: string[] } = {}) => ({ level: 1, flags: o.flags ?? {}, unlockedRegions: o.unlockedRegions ?? ['village', 'forest'] });
const chain = (id: string) => live.questChains.chains.find((c) => c.id === id)!;

describe('mở chuỗi', () => {
  it('AC-090-10-3 · chưa xong MQ01-01: L1 đóng', () => {
    expect(chainOpen(live, actor(), chain('L1'))).toBe(false);
    expect(nextStep(live, actor(), 'L1')).toBeNull();
  });
  it('AC-090-10-4 · xong MQ01-01: L1 mở (bước 1), L2–L5 vẫn đóng', () => {
    const c = actor({ flags: { 'story:MQ01-01': true } });
    expect(nextStep(live, c, 'L1')).toBe(1);
    for (const id of ['L2', 'L3', 'L4', 'L5']) expect(chainOpen(live, c, chain(id))).toBe(false);
  });
  it('AC-090-10-5 · mỗi vùng mở thì chuỗi tương ứng mở, không sớm hơn', () => {
    const order = [['crystal_mine', 'L2'], ['mist_swamp', 'L3'], ['gear_citadel', 'L4'], ['sun_moon_castle', 'L5']] as const;
    const regions = ['village', 'forest'];
    for (let i = 0; i < order.length; i++) {
      const [region, id] = order[i]!;
      const before = actor({ unlockedRegions: [...regions] });
      expect(chainOpen(live, before, chain(id))).toBe(false);
      regions.push(region);
      const after = actor({ unlockedRegions: [...regions] });
      expect(nextStep(live, after, id)).toBe(1);
      for (const [, later] of order.slice(i + 1)) expect(chainOpen(live, after, chain(later))).toBe(false);
    }
  });
  it('FC-090-8-7 · cờ tắt: không chuỗi nào mở / được chọn', () => {
    const all = actor({ flags: { 'story:MQ01-01': true }, unlockedRegions: base.regions.map((r) => r.id) });
    for (const c of off.questChains.chains) expect(chainOpen(off, all, c)).toBe(false);
    expect(activeChain(off, all, 'forest')).toBeNull();
  });
  it('AC-090-8-2 · bước kế chỉ mở khi bước trước xong; AC-090-8-6 · save cũ không lỗi', () => {
    const f = (...s: number[]) => actor({ flags: Object.fromEntries([['story:MQ01-01', true], ...s.map((n) => [chainFlag('L1', n), true])]) });
    expect(nextStep(live, f(), 'L1')).toBe(1);
    expect(nextStep(live, f(1), 'L1')).toBe(2);
    expect(nextStep(live, f(1, 2), 'L1')).toBe(3);
    expect(nextStep(live, f(1, 2, 3), 'L1')).toBeNull();
    expect(nextStep(live, f(2), 'L1')).toBe(1); // cờ bước 2 lẻ loi không nhảy cóc
    expect(nextStep(live, f(), 'L9')).toBeNull();
  });
  it('activeChain · chuỗi mở có bước chơi ở đúng vùng; vùng khác thì không', () => {
    const c = actor({ flags: { 'story:MQ01-01': true } });
    expect(activeChain(live, c, 'forest')).toEqual({ id: 'L1', step: 1 }); // bước 1 ở làng, chơi ở vùng đích Rừng
    expect(activeChain(live, c, 'crystal_mine')).toBeNull();
    expect(stepPlayRegion(live, chain('L5'), 3)).toBe('sun_moon_castle');
    expect(stepPlayRegion(live, chain('L2'), 2)).toBe('crystal_mine');
  });
});
