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

/** K-251228-245 (IN-38): khung `icons_ui` thay emoji trên bản đồ nhỏ / lớn. Chỉ có 4 icon NPC lô 1; help/bag/pet dùng tạm `npc_talk`. */
const FRAME: Record<NpcDef['service'], string> = { shop: 'npc_shop', craft: 'npc_smith', board: 'npc_quest', help: 'npc_talk', bag: 'npc_talk', pet: 'npc_talk', region: 'npc_quest', none: '' };

export const npcIcon = (def?: Pick<NpcDef, 'service'>): string => (def ? ICON[def.service] : '');

/** Các NPC có icon trong làng: ô đứng + icon. */
export function npcMapIcons(npcs: readonly { tx: number; ty: number; kind?: string; npcId?: string }[], defs: ReadonlyMap<string, Pick<NpcDef, 'service'>>): { tx: number; ty: number; icon: string; frame: string }[] {
  const out: { tx: number; ty: number; icon: string; frame: string }[] = [];
  for (const n of npcs) {
    if (n.kind === 'tower' || n.kind === 'gate') continue;
    const icon = npcIcon(defs.get(n.npcId ?? ''));
    if (icon) out.push({ tx: n.tx, ty: n.ty, icon, frame: FRAME[defs.get(n.npcId ?? '')!.service] });
  }
  return out;
}
