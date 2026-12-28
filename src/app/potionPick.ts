// K-276: loại bình bé chọn cho nút bình trên HUD, nhớ theo nhân vật (theo thiết bị, không thuộc save nhân vật).
export type PotionKind = 'hp_potion' | 'mana_potion';
export const POTION_KINDS: readonly PotionKind[] = ['hp_potion', 'mana_potion'];

const KEY = 'mz.potionPick.';

export function getPotionPick(charId: string | null | undefined): PotionKind {
  const v = charId ? globalThis.localStorage?.getItem(KEY + charId) : null;
  return v === 'mana_potion' ? 'mana_potion' : 'hp_potion';
}

export function setPotionPick(charId: string, kind: PotionKind) {
  globalThis.localStorage?.setItem(KEY + charId, kind);
}
