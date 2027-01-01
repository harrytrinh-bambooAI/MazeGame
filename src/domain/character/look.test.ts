import { describe, expect, it } from 'vitest';
import { ClassId, getContent } from '@/content';
import { newCharacter } from './character';
import { heroAtlas, kidOf, KIDS, type Kid } from './look';

const content = getContent();
const GENDERS = ['m', 'f'] as const;
/** 6 cặp gốc: nghề này với đúng bé này dùng hình cũ. Nghề không có ở đây thì không có bé gốc. */
const NATIVE: Partial<Record<ClassId, Kid>> = { guardian: 'sua', ranger: 'bo', mage: 'kem' };
const make = (classId: ClassId, kid?: Kid) => newCharacter(content, { name: 'A', classId, gender: 'female', ...(kid ? { kid } : {}) }, 'id1', 1);

describe('TECH-100 DN-2: bé và tên hình', () => {
  it('quét nghề × giới × bé: 6 cặp gốc giữ tên cũ, cặp khác thêm đuôi bé', () => {
    let native = 0;
    for (const cls of ClassId.options)
      for (const g of GENDERS)
        for (const kid of KIDS) {
          const isNative = NATIVE[cls] === kid;
          if (isNative) native++;
          expect(heroAtlas(cls, g, kid)).toBe(isNative ? `${cls}_${g}` : `${cls}_${g}_${kid}`);
        }
    expect(native).toBe(6);
  });

  it('nhân vật thiếu look: trả đúng tên hình cũ; bé suy theo nghề (AC 2-2)', () => {
    for (const cls of ClassId.options)
      for (const g of GENDERS) {
        const c = make(cls);
        expect(c.flags).toEqual({});
        expect(kidOf(c)).toBe(NATIVE[cls]);
        expect(heroAtlas(cls, g, kidOf(c))).toBe(`${cls}_${g}`);
      }
  });

  it('tạo mới kèm bé: mọi bé × nghề tạo được, ghi đúng một cờ look: (AC 1-2)', () => {
    for (const cls of ClassId.options)
      for (const kid of KIDS) {
        const c = make(cls, kid);
        expect(c.flags).toEqual({ [`look:${kid}`]: true });
        expect(kidOf(c)).toBe(kid);
      }
  });
});
