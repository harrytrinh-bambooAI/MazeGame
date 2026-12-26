// IN-26: icon chức năng của NPC (theo `service` trong npcs.json) — hiện ở làng, bản đồ nhỏ và bản đồ lớn. Không thêm chức năng mới.
import type { NpcDef } from '@/content';

const ICON: Record<NpcDef['service'], string> = {
  shop: '🛒',
  craft: '🔨',
  board: '❗',
  help: '❓',
  bag: '🎒',
  pet: '🐾',
  region: '❗',
  none: '',
};

export const npcIcon = (def?: Pick<NpcDef, 'service'>): string => (def ? ICON[def.service] : '');

/** Các NPC có icon trong làng: ô đứng + icon. */
export function npcMapIcons(npcs: readonly { tx: number; ty: number; kind?: string; npcId?: string }[], defs: ReadonlyMap<string, Pick<NpcDef, 'service'>>): { tx: number; ty: number; icon: string }[] {
  const out: { tx: number; ty: number; icon: string }[] = [];
  for (const n of npcs) {
    if (n.kind === 'tower' || n.kind === 'gate') continue;
    const icon = npcIcon(defs.get(n.npcId ?? ''));
    if (icon) out.push({ tx: n.tx, ty: n.ty, icon });
  }
  return out;
}
