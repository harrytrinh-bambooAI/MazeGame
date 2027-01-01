import type { ClassId } from '@/content';

/** TECH-100 5.3: bé (đầu, tóc, bảng màu) tách khỏi nghề. Lưu bằng cờ `look:<bé>`, tối đa một. */
export type Kid = 'bo' | 'sua' | 'kem';
export const KIDS: readonly Kid[] = ['bo', 'sua', 'kem'];
export const lookFlag = (kid: Kid): string => `look:${kid}`;

/** Bé của 3 nghề gốc (6 cặp gốc với hai giới). Nghề mới không có bé gốc. */
const NATIVE: Partial<Record<ClassId, Kid>> = { guardian: 'sua', ranger: 'bo', mage: 'kem' };

/** Bé của nhân vật: cờ `look:`; thiếu thì suy theo nghề. `undefined` = nghề mới chưa chọn bé. Chỉ đọc. */
export function kidOf(c: { classId: ClassId; flags: Record<string, true> }): Kid | undefined {
  return KIDS.find((k) => c.flags[lookFlag(k)]) ?? NATIVE[c.classId];
}

/** Tên atlas nhân vật. Chưa rõ bé hoặc đúng bé gốc → tên cũ `<nghề>_<giới>`. */
export function heroAtlas(cls: ClassId, g: 'm' | 'f', look?: Kid): string {
  const base = `${cls}_${g}`;
  return !look || NATIVE[cls] === look ? base : `${base}_${look}`;
}

/** Tên atlas của một nhân vật đã lưu (nghề + giới + bé đang dùng). */
export const charAtlas = (c: { classId: ClassId; gender: 'male' | 'female'; flags: Record<string, true> }): string => heroAtlas(c.classId, c.gender === 'female' ? 'f' : 'm', kidOf(c));
