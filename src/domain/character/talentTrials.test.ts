// K-251231-980 · mỗi nghề: đủ cấp và xong bốn Thử Luyện thì được 12/12 điểm; Thử Luyện nào cũng hiện đúng một lần.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { storyFlag } from '../story/story';
import { talentEarned, talentFlag, talentOwned, talentPendingRitual, talentQuestsFor, talentSpend, talentTreeOf } from './talents';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger', 'assassin', 'alchemist', 'beastmaster'] as const;
const MARKS = [10, 20, 30, 40];

describe.each(CLASSES)('K-980 · %s', (cls) => {
  const ids = MARKS.map((m) => `TL-${cls}-${m}`);
  const done = (list: string[]) => Object.fromEntries(list.map((id) => [storyFlag(id), true as const]));

  it('cấp 40: bốn Thử Luyện, mỗi cái hiện đúng một lần, xong hết được 12 điểm', () => {
    const shown = talentQuestsFor(content, cls, 40, {}).map((x) => x.quest.id);
    expect([...shown].sort()).toEqual(ids);
    expect(talentEarned(content, cls, done(shown))).toBe(12);
    expect(talentQuestsFor(content, cls, 40, done(shown)).map((x) => x.status)).toEqual(['done', 'done', 'done', 'done']);
  });

  it('cấp 39 chưa thấy mốc 40; xong ba mốc lên 40 thì được nhắc mốc 40', () => {
    expect(talentQuestsFor(content, cls, 39, {}).map((x) => x.quest.id)).not.toContain(ids[3]);
    const three = done(ids.slice(0, 3));
    expect(talentPendingRitual(content, cls, 39, three)).toBeNull();
    expect(talentPendingRitual(content, cls, 40, three)).toBe(content.storyById.get(ids[3]!)!.title);
    expect(talentPendingRitual(content, cls, 40, done(ids))).toBeNull();
  });

  it('bản lưu cũ (xong ba mốc, đã mua nút) đọc như trước và còn nhận được mốc 40', () => {
    const tree = talentTreeOf(content, cls)!;
    const first = tree.branches.flatMap((b) => b.nodes).find((n) => !n.auto && n.cost > 0 && n.requires.length === 0)!;
    const flags = { ...done(ids.slice(0, 3)), [talentFlag(cls, first.id)]: true as const };
    expect(talentSpend(content, tree, talentOwned(content, cls, flags), 40, flags)).toMatchObject({ spent: first.cost, left: 8 - first.cost });
    expect(talentQuestsFor(content, cls, 40, flags).find((x) => x.quest.id === ids[3])?.status).toBe('available');
  });
});
