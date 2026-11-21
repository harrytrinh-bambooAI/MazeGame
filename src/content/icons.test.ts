// Icon riêng của mẫu trang bị (items.json `icon`) phải có khung trong atlas icons_items; mọi món bộ vùng đều có icon riêng.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';

const atlas = JSON.parse(readFileSync(new URL('../../public/assets/atlases/icons_items.json', import.meta.url), 'utf8')) as {
  frames: Record<string, unknown>;
};

describe('icon mẫu trang bị', () => {
  const content = getContent();

  it('khung icon khai báo trong items.json có trong atlas icons_items', () => {
    const missing = [...content.itemTemplates.values()].filter((t) => t.icon && !atlas.frames[t.icon]).map((t) => `${t.id} → ${t.icon}`);
    expect(missing).toEqual([]);
  });

  it('mọi món của bộ vùng (sets.json có regionId) đều có icon riêng', () => {
    const regionSets = new Set([...content.sets.values()].filter((s) => s.regionId).map((s) => s.id));
    expect(regionSets.size).toBe(5);
    const plain = [...content.itemTemplates.values()].filter((t) => t.setId && regionSets.has(t.setId) && !t.icon).map((t) => t.id);
    expect(plain).toEqual([]);
  });
});
