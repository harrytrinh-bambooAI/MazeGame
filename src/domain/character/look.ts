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

/** K-260101-168: hình Hộ Vệ cùng giới với `atlas`; luôn tải sẵn, dùng khi hình nghề thêm sau chưa về. */
export const guardianLike = (atlas: string): string => heroAtlas('guardian', atlas.endsWith('f') ? 'f' : 'm');

/** Tên atlas của một nhân vật đã lưu (nghề + giới + bé đang dùng). */
export const charAtlas = (c: { classId: ClassId; gender: 'male' | 'female'; flags: Record<string, true> }): string => heroAtlas(c.classId, c.gender === 'female' ? 'f' : 'm', kidOf(c));

/** Tên atlas theo hồ sơ phòng của bạn (`lk` vắng = bé gốc). */
export const profileAtlas = (p: { cls: string; g: 'm' | 'f'; lk?: Kid | undefined }): string => heroAtlas(p.cls as ClassId, p.g, p.lk);

/** Phần `lk` của hồ sơ gửi phòng: chỉ có khi khác bé gốc, nên bé chưa đổi nghề gửi tin y như cũ. */
export function lookOf(c: { classId: ClassId; flags: Record<string, true> }): { lk?: Kid } {
  const lk = kidOf(c);
  return lk && NATIVE[c.classId] !== lk ? { lk } : {};
}

/** Khung chân dung trong `icons_portraits`: `<nghề>_<male|female>`, khác bé gốc thì thêm `_<bé>` (khung chưa xuất → người vẽ lùi về khung nghề). */
export const portraitFrame = (cls: string, g: string, kid?: Kid): string => `${cls}_${g === 'f' || g === 'female' ? 'female' : 'male'}${kid && NATIVE[cls as ClassId] !== kid ? `_${kid}` : ''}`;
export const portraitOf = (c: { classId: ClassId; gender: 'male' | 'female'; flags: Record<string, true> }): string => portraitFrame(c.classId, c.gender, kidOf(c));
