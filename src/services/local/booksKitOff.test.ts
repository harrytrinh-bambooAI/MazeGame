// S99-14 AC-SB-7: cờ classKit tắt → nhận sách như cũ, không đổi sách đã có.
import { expect, it, vi } from 'vitest';
import { content, factories, harness } from './testkit';

vi.mock('@/domain/character/classKit', async (orig) => ({ ...(await orig<object>()), CLASS_KIT_LIVE: false }));

it('AC-SB-7: nhận thưởng ra sách, mở lại vẫn là sách', async () => {
  const h = await harness(await factories[0]!.make(), 'guardian');
  await h.ok('dev.grant', { exp: 50_000_000, flags: content.storyById.get('SQ-THU-03')!.prereq.map((p) => `story:${p}`) });
  await h.ok('reward.claim', { source: { kind: 'story', key: 'story:SQ-THU-03', storyId: 'SQ-THU-03' } });
  const a = await h.reopen();
  expect(a.view().stacks.get('book:variant_1')?.qty).toBe(1);
  expect(a.view().stacks.get('page:skill')?.qty).toBe(2);
});
