// TC-103G-8-1 (K-260101-444): 3 bé × Nam / Nữ × 6 nghề — khung chân dung và hình nhân vật đúng bé + nghề + giới; đường lùi vẫn đúng giới.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { baseAtlas } from '@/assets/pairs';
import { ClassId } from '@/content';
import { charAtlas, guardianLike, KIDS, lookFlag, portraitOf, type Kid } from '@/domain/character/look';

const json = (p: string) => JSON.parse(readFileSync(`public/assets/${p}`, 'utf8'));
const frames = (f: string): Set<string> => {
  const j = json(`atlases/${f}.json`);
  return new Set(j.textures ? j.textures.flatMap((t: { frames: { filename: string }[] }) => t.frames.map((x) => x.filename)) : Object.keys(j.frames));
};
const groups = (p: string): string[] => json(p).atlases.map((a: { key: string; group?: string }) => a.group ?? a.key);
const main = new Set(groups('manifest.json'));
const pairs = new Set(groups('atlases/hero_pairs.json'));
const base = frames('icons_portraits');
const extra = frames('icons_portraits_pairs');
const NATIVE: Partial<Record<ClassId, Kid>> = { guardian: 'sua', ranger: 'bo', mage: 'kem' };

describe('chân dung và hình theo bé + nghề + giới', () => {
  it('TC-103G-8-1: 36/36 khung đúng, có trong atlas; khung lùi khi chưa tải vẫn đúng giới', () => {
    let n = 0;
    for (const kid of KIDS)
      for (const cls of ClassId.options)
        for (const gender of ['male', 'female'] as const) {
          const c = { classId: cls, gender, flags: { [lookFlag(kid)]: true as const } };
          const g = gender === 'female' ? 'f' : 'm';
          const native = NATIVE[cls] === kid;
          const face = portraitOf(c);
          const body = charAtlas(c);
          expect(face).toBe(`${cls}_${gender}${native ? '' : `_${kid}`}`);
          expect(body).toBe(`${cls}_${g}${native ? '' : `_${kid}`}`);
          expect((native ? base : extra).has(face), face).toBe(true);
          expect((native ? main : pairs).has(body), body).toBe(true);
          // Lùi: chân dung / hình nghề của cùng giới, rồi Hộ Vệ cùng giới.
          expect([baseAtlas(face), base.has(baseAtlas(face))]).toEqual([`${cls}_${gender}`, true]);
          expect([baseAtlas(body), main.has(baseAtlas(body))]).toEqual([`${cls}_${g}`, true]);
          expect(guardianLike(baseAtlas(body))).toBe(`guardian_${g}`);
          n++;
        }
    expect(n).toBe(36);
  });
});
