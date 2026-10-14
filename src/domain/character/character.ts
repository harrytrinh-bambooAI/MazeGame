import type { ClassId, Content } from '@/content';
import { DEFAULT_AUTOSELL, type CharacterRecord, type Gender } from '../records';
import { baseStats } from './stats';

export interface NewCharacterInput {
  name: string;
  classId: ClassId;
  gender: Gender;
}

export function sanitizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, 24);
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
    flags: {},
    equipment: {},
    petId: null,
    teleports: ['village'],
    createdAt: now,
    updatedAt: now,
    contentVersion: content.contentVersion,
    autosell: { ...DEFAULT_AUTOSELL, rarities: [...DEFAULT_AUTOSELL.rarities] },
  };
}
