// Làng Đom Đóm — "Căn cứ vòng Đèn Trụ" (map-0, phương án A đã chốt): quảng trường thép quanh tháp Đèn Trụ,
// đường thẳng tới cổng vùng; mọi dịch vụ trong ~12 ô. Không quái, không ngày đêm, toàn bộ là vùng an toàn.
import type { Content, NpcDef } from '@/content';
import { Grid, Tile } from './grid';
import type { LevelDef, Spawn } from './level';

export const VILLAGE_ID = 'village';

/** Người chơi đang vào làng: NPC trạm vùng chỉ có mặt khi vùng đã mở; trang trí làng theo cờ phần thưởng. */
export interface VillageVisitor {
  unlockedRegions: readonly string[];
  flags: Readonly<Record<string, true>>;
}

/** Trang trí làng mở bằng phần thưởng nhiệm vụ (cờ `deco:<id>`) — chỉ để nhìn, không chắn đường. */
export const VILLAGE_DECOS: { id: string; tx: number; ty: number }[] = [
  { id: 'lamp_nest', tx: 16, ty: 10 },
  { id: 'mailbox', tx: 10, ty: 6 },
  { id: 'loi_ve', tx: 16, ty: 6 },
];

/** NPC có mặt ở làng cho người chơi này (theo npcs.json). Không có người chơi (test/xem bản đồ) → mọi NPC. */
export function villageNpcs(content: Content, who?: VillageVisitor) {
  return [...content.npcs.values()].filter(
    (n) => n.at && n.service !== 'none' && (!who || ((!n.region || who.unlockedRegions.includes(n.region)) && (!n.requires || !!who.flags[n.requires]))),
  );
}

/** Lõi NPC được cứu (US-M4X-23/24, Thợ mỏ Đá · Ốc Vít): null = NPC không có lõi; false = mắc kẹt, lõi tắt; true = đã cứu, lõi bật. */
export function npcCoreLit(npc: Pick<NpcDef, 'rescuedFlag'>, flags: Readonly<Record<string, true>>): boolean | null {
  return npc.rescuedFlag ? !!flags[npc.rescuedFlag] : null;
}

export function villageLevel(content: Content, who?: VillageVisitor): LevelDef {
  const W = 27;
  const H = 19;
  const grid = new Grid(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === H - 1) grid.set(x, y, Tile.Wall);
  // Tháp Đèn Trụ 3×3 ở giữa (đặc).
  const cx = 13;
  const cy = 8;
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) grid.set(x, y, Tile.Wall);
  // Bồn cây/rào trang trí 4 góc quảng trường (không chắn đường).
  for (const [x, y] of [[5, 4], [21, 4], [5, 13], [21, 13]] as const) grid.set(x, y, Tile.Wall);

  const spawns: Spawn[] = [];
  const add = (s: Spawn) => spawns.push(s);
  add({ id: 'hero1', kind: 'hero', tx: cx, ty: cy + 3 });
  add({ id: 'tower1', kind: 'tower', tx: cx, ty: cy });
  add({ id: 'safe1', kind: 'safe', tx: 18, ty: 13 });
  // NPC đọc từ npcs.json (tên, ô đứng, điều kiện có mặt).
  // Lõi NPC chỉ ghi khi biết người chơi (golden/xem bản đồ không có `who` → spawn giữ nguyên).
  for (const n of villageNpcs(content, who)) {
    const core = who ? npcCoreLit(n, who.flags) : null;
    add({ id: `npc_${n.id}`, kind: 'npc', tx: n.at![0], ty: n.at![1], npcId: n.id, ...(core === null ? {} : { data: { core: core ? 'on' : 'off' } }) });
  }
  for (const d of VILLAGE_DECOS) if (!who || who.flags[`deco:${d.id}`]) add({ id: `deco_${d.id}`, kind: 'deco', tx: d.tx, ty: d.ty, data: { deco: d.id } });
  // Năm cổng vùng ở rìa (màu theo vùng).
  add({ id: 'gate_forest', kind: 'gate', tx: cx, ty: 1, regionId: 'forest' });
  add({ id: 'gate_crystal_mine', kind: 'gate', tx: W - 2, ty: cy, regionId: 'crystal_mine' });
  add({ id: 'gate_mist_swamp', kind: 'gate', tx: 20, ty: H - 2, regionId: 'mist_swamp' });
  add({ id: 'gate_gear_citadel', kind: 'gate', tx: 6, ty: H - 2, regionId: 'gear_citadel' });
  add({ id: 'gate_sun_moon_castle', kind: 'gate', tx: 1, ty: cy, regionId: 'sun_moon_castle' });
  return { id: VILLAGE_ID, regionId: 'village', level: 1, grid, spawns };
}
