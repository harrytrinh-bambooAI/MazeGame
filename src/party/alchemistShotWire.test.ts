// REVIEW-DUOC-SI-C10 T3: Ống Dài (vk3.1) phải đi qua tin `SeatSummary` tới host; thiếu khoá trong `KitWire` thì zod cắt mất.
import { expect, it } from 'vitest';
import { getContent } from '@/content';
import { newCharacter } from '@/domain/character/character';
import { talentFlag } from '@/domain/character/talents';
import { storyFlag } from '@/domain/story/story';
import { buildSummary } from './summary';

it('buildSummary giữ shotAdd 1 và shotRange 0,05 cho Dược Sĩ có vk3.1 cầm Ống Phun', () => {
  const content = getContent();
  const base = newCharacter(content, { name: 'x', classId: 'alchemist', gender: 'male' }, 'c1', 0);
  const flags = { [talentFlag('alchemist', 'vk3.1')]: true as const, ...Object.fromEntries([10, 20, 30].map((m) => [storyFlag(`TL-alchemist-${m}`), true as const])) };
  const char = { ...base, level: 30, flags, equipment: { weapon: 'w' } };
  const sum = buildSummary(content, char, new Map([['w', { id: 'w', templateId: 'forest_bubbler', affixes: [], enhance: 0 } as never]]));
  expect(sum.weapon).toBe('bubbler');
  expect(sum.kit).toMatchObject({ shotAdd: 1, shotRange: 0.05 });
});
