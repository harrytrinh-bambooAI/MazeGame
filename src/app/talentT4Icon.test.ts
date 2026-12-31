// K-251231-747: mỗi chiêu lớn tầng 4 (`tal_<lối>_t4`) có khung riêng trong atlas icons_skills, Kho chiêu và HUD lấy đúng khung đó.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitIconFrame } from './skillPopupApi';

const read = (f: string) => JSON.parse(readFileSync(`public/assets/atlases/${f}.json`, 'utf8')) as { frames: Record<string, unknown> };
const atlas = read('icons_skills');
const atlas2 = read('icons_skills@2x');
const content = getContent();
const skills = content.engines.lanes.flatMap((l) => l.tiers.flatMap((t) => (t.tier === 4 && t.skill ? [t.skill] : [])));

describe('icon chiêu lớn T4', () => {
  it('đủ 6 chiêu, có khung ở cả hai cỡ atlas, kitIconFrame lấy khung cùng id', () => {
    expect(skills).toHaveLength(6);
    for (const s of skills) {
      expect(s.id in atlas.frames, s.id).toBe(true);
      expect(s.id in atlas2.frames, `${s.id} @2x`).toBe(true);
      expect(kitIconFrame(s, (f) => f in atlas.frames)).toBe(s.id);
    }
  });
});
