// Làng Đom Đóm — "Căn cứ vòng Đèn Trụ" (map-0, phương án A đã chốt): quảng trường thép quanh tháp Đèn Trụ,
// đường thẳng tới cổng vùng; mọi dịch vụ trong ~12 ô. Không quái, không ngày đêm, toàn bộ là vùng an toàn.
import { Grid, Tile } from './grid';
import type { LevelDef, Spawn } from './level';

export const VILLAGE_ID = 'village';

export const NPCS: Record<string, { name: string; role: string }> = {
  bao: { name: 'Quân nhu Bảo', role: 'Cửa hàng' },
  thiet: { name: 'Bác Thiết', role: 'Xưởng chế tạo' },
  hai: { name: 'Trưởng làng Hải', role: 'Bảng nhiệm vụ' },
  lan: { name: 'Kỹ sư Lan', role: 'Hướng dẫn' },
  bin: { name: 'Robot Bin', role: 'Tự bán & lịch sử bán' },
  da: { name: 'Thợ mỏ Đá', role: 'Mỏ Pha Lê' },
  pedestal: { name: 'Bệ Đồng Hành', role: 'Chọn pet' },
};

export function villageLevel(): LevelDef {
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
  add({ id: 'npc_pedestal', kind: 'npc', tx: 20, ty: 14, npcId: 'pedestal' });
  add({ id: 'npc_bao', kind: 'npc', tx: 8, ty: 4, npcId: 'bao' });
  add({ id: 'npc_thiet', kind: 'npc', tx: 18, ty: 4, npcId: 'thiet' });
  add({ id: 'npc_hai', kind: 'npc', tx: cx, ty: 4, npcId: 'hai' });
  add({ id: 'npc_lan', kind: 'npc', tx: 8, ty: 13, npcId: 'lan' });
  add({ id: 'npc_bin', kind: 'npc', tx: 5, ty: 9, npcId: 'bin' });
  add({ id: 'npc_da', kind: 'npc', tx: 22, ty: 9, npcId: 'da' });
  // Năm cổng vùng ở rìa (màu theo vùng).
  add({ id: 'gate_forest', kind: 'gate', tx: cx, ty: 1, regionId: 'forest' });
  add({ id: 'gate_crystal_mine', kind: 'gate', tx: W - 2, ty: cy, regionId: 'crystal_mine' });
  add({ id: 'gate_mist_swamp', kind: 'gate', tx: 20, ty: H - 2, regionId: 'mist_swamp' });
  add({ id: 'gate_gear_citadel', kind: 'gate', tx: 6, ty: H - 2, regionId: 'gear_citadel' });
  add({ id: 'gate_sun_moon_castle', kind: 'gate', tx: 1, ty: cy, regionId: 'sun_moon_castle' });
  return { id: VILLAGE_ID, regionId: 'village', level: 1, grid, spawns };
}
