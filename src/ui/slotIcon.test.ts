import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { getContent } from '@/content';
import { slotIconFrame } from './icons';

const framesOf = (f: string) => Object.keys((JSON.parse(readFileSync(`public/assets/atlases/${f}.json`, 'utf8')) as { frames: object }).frames);

it('mọi ô trang bị của mọi nghề có hình thật trong atlas (không ô trống)', () => {
  const content = getContent();
  const have = new Set([...framesOf('icons_items'), ...framesOf('icons_items_beastmaster')]);
  for (const cls of content.classes.keys()) for (const s of content.slots) if (s.id !== 'pet') expect(have.has(slotIconFrame(content, s.id, cls)), `${cls} ${s.id}`).toBe(true);
});
