import type { ClassId, Content } from '@/content';
import { DEFAULT_AUTOSELL, type CharacterRecord, type Gender } from '../records';
import { lookFlag, type Kid } from './look';
import { baseStats } from './stats';

export interface NewCharacterInput {
  name: string;
  classId: ClassId;
  gender: Gender;
  /** Bé đã chọn lúc tạo; bỏ trống thì suy theo nghề (như bản cũ). */
  kid?: Kid;
}

export function sanitizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, 24);
}

/** Khóa so trùng tên người chơi: bỏ khoảng trắng thừa, không phân biệt hoa/thường (giữ dấu: "Bảo" ≠ "Bao"). */
export function nameKey(name: string): string {
  return sanitizeName(name).normalize('NFC').toLocaleLowerCase('vi');
}

/** Lỗi tên người chơi (để trống / trùng) — câu báo tiếng Việt, hoặc null nếu dùng được. */
export function nameProblem(name: string, existing: readonly { id: string; name: string }[], exceptId?: string): string | null {
  const clean = sanitizeName(name);
  if (!clean) return 'Hãy nhập tên người chơi.';
  const key = nameKey(clean);
  const other = existing.find((c) => c.id !== exceptId && nameKey(c.name) === key);
  return other ? `Đã có người chơi tên "${other.name}" — chọn tên khác nhé.` : null;
}

export function newCharacter(content: Content, input: NewCharacterInput, id: string, now: number): CharacterRecord {
  const cls = content.classes.get(input.classId);
  if (!cls) throw new Error(`Nghề không tồn tại: ${input.classId}`);
  const name = sanitizeName(input.name) || cls.name;
  const s = baseStats(cls, content.progression, 1);
  const firstRegion = content.regions.find((r) => r.levelRange)?.id;
  return {
    id,
    name,
    classId: input.classId,
    gender: input.gender,
    level: 1,
    exp: 0,
    gold: 0,
    hp: s.hp,
    mana: s.mana,
    unlockedRegions: ['village', ...(firstRegion ? [firstRegion] : [])],
    flags: input.kid ? { [lookFlag(input.kid)]: true } : {},
    equipment: {},
    petId: null,
    teleports: ['village'],
    createdAt: now,
    updatedAt: now,
    contentVersion: content.contentVersion,
    autosell: { ...DEFAULT_AUTOSELL, rarities: [...DEFAULT_AUTOSELL.rarities] },
  };
}
