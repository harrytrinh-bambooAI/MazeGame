import { getContent } from '@/content';
import { mainOrder, partyStoryQuest, stageOf, storyIndex } from './partyStory';
import { storyFlag } from './story';

const content = getContent();
const order = mainOrder(content);
const actor = (done: number) => ({ level: 99, flags: Object.fromEntries(order.slice(0, done).map((q) => [storyFlag(q.id), true as const])) });

describe('chơi chung · màn cốt truyện của đội', () => {
  it('thứ tự chiến dịch: 8 nhiệm vụ chính mỗi vùng, vùng theo thứ tự', () => {
    expect(order.length).toBeGreaterThanOrEqual(8);
    expect(stageOf(content, order[0]!)).toEqual({ no: 1, total: order.filter((q) => q.region === order[0]!.region).length });
  });
  it('tiến độ = nhiệm vụ chính đầu tiên chưa xong', () => {
    expect(storyIndex(content, actor(0))).toBe(0);
    expect(storyIndex(content, actor(2))).toBe(2);
    expect(storyIndex(content, actor(order.length))).toBe(order.length);
  });
  it('3 bé (đã xong 1, 4, 6 màn → đang ở 2/8, 5/8, 7/8): đội đi màn 2/8', () => {
    const idx = [1, 4, 6].map((n) => storyIndex(content, actor(n)));
    const q = partyStoryQuest(content, idx)!;
    expect(q.id).toBe(order[1]!.id);
    expect(stageOf(content, q)).toMatchObject({ no: 2 });
  });
  it('hoàn thành 2/8: bé 2/8 lên 3/8, bé khác giữ nguyên, màn đội tính lại theo bé thấp nhất (5/8 → không, vẫn là 3/8)', () => {
    const a = actor(1);
    const after = { ...a, flags: { ...a.flags, [storyFlag(order[1]!.id)]: true as const } };
    expect(storyIndex(content, after)).toBe(2);
    expect(storyIndex(content, actor(4))).toBe(4); // người ở trước không lùi
    expect(partyStoryQuest(content, [storyIndex(content, after), 4, 6])!.id).toBe(order[2]!.id);
  });
  it('người đã qua màn mà ở lại đội: cờ giữ nguyên, tiến độ không giảm khi đội chơi lại màn cũ', () => {
    const ahead = actor(4);
    const replay = { ...ahead, flags: { ...ahead.flags, [storyFlag(order[1]!.id)]: true as const } };
    expect(storyIndex(content, replay)).toBe(4);
  });
  it('rỗng hoặc xong hết → null', () => {
    expect(partyStoryQuest(content, [])).toBeNull();
    expect(partyStoryQuest(content, [order.length, order.length])).toBeNull();
  });
});
