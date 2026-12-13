import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import itemization from '@/content/data/itemization.json';
import { VARIANT_ICON } from './craftVariantIcon';

const frames = (atlas: string): string[] => {
  const j = JSON.parse(readFileSync(`public/assets/atlases/${atlas}.json`, 'utf8')) as { frames: Record<string, unknown> | { filename: string }[] };
  return Array.isArray(j.frames) ? j.frames.map((f) => f.filename) : Object.keys(j.frames);
};

describe('US-M4X-22 icon biến thể Xưởng', () => {
  it('mọi biến thể trong dữ liệu đều có icon atlas', () => {
    for (const id of Object.keys(itemization.craftVariants)) expect(VARIANT_ICON[id], id).toBeDefined();
  });
  it('khung icon có thật trong atlas (không cần Art)', () => {
    for (const [id, v] of Object.entries(VARIANT_ICON)) expect(frames(v.atlas), `${id} → ${v.atlas}/${v.frame}`).toContain(v.frame);
  });
  it('3 icon khác nhau', () => {
    expect(new Set(Object.values(VARIANT_ICON).map((v) => `${v.atlas}/${v.frame}`)).size).toBe(3);
  });
});
