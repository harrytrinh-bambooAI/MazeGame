// "Chọn 1 trong 3" sau khi thanh tẩy boss: ba món cố định (không ngẫu nhiên, không hộp bí mật), đều là đồ nhẹ nên không
// đổi cân bằng. Mỗi nhân vật chỉ chọn một lần cho mỗi boss. Bảng dưới là dữ liệu (kiểm bằng zod) để chỉnh sau này.
// Đồ boss bảo đảm (trang bị, mảnh, huy hiệu) vẫn nhận như cũ ở lệnh reward.claim.
import { z } from 'zod';
import type { Content, RarityId } from '@/content';
import { matKey, useKey } from '../inventory/keys';

const Part = z.union([
  z.object({ page: z.literal('skill'), qty: z.number().int().min(1).max(1) }), // trang sách là cửa tiến trình: tối đa 1
  z.object({ regionMat: z.literal('shard'), qty: z.number().int().min(1).max(4) }),
  z.object({ use: z.enum(['hp_potion', 'mana_potion']), qty: z.number().int().min(1).max(5) }),
]);
const Table = z
  .array(z.object({ id: z.enum(['pages', 'shards', 'potions']), rarity: z.enum(['common', 'uncommon', 'rare']), parts: z.array(Part).min(1) }))
  .length(3);

export const BOSS_PICK_TABLE = Table.parse([
  { id: 'pages', rarity: 'rare', parts: [{ page: 'skill', qty: 1 }] },
  { id: 'shards', rarity: 'uncommon', parts: [{ regionMat: 'shard', qty: 2 }] },
  { id: 'potions', rarity: 'common', parts: [{ use: 'hp_potion', qty: 2 }, { use: 'mana_potion', qty: 2 }] },
]);

export type BossPickId = (typeof BOSS_PICK_TABLE)[number]['id'];

export interface BossPickOption {
  id: BossPickId;
  rarity: RarityId;
  /** key vật phẩm đếm → số lượng (đúng thứ sẽ được cộng vào balo). */
  stacks: Record<string, number>;
}

export const BOSS_PICK_IDS: readonly BossPickId[] = BOSS_PICK_TABLE.map((o) => o.id);

/** Ba lựa chọn của vùng (cùng một bộ mỗi lần — người chơi thấy trước chính xác mình nhận gì). */
export function bossPickOptions(content: Content, regionId: string): BossPickOption[] {
  const mats = content.materialsByRegion.get(regionId);
  const out: BossPickOption[] = [];
  for (const o of BOSS_PICK_TABLE) {
    const stacks: Record<string, number> = {};
    for (const p of o.parts) {
      if ('page' in p) stacks['page:skill'] = p.qty;
      else if ('regionMat' in p) {
        if (mats) stacks[matKey(mats.shard.id)] = p.qty;
      } else stacks[useKey(p.use)] = p.qty;
    }
    if (Object.keys(stacks).length) out.push({ id: o.id, rarity: o.rarity, stacks });
  }
  return out;
}

/** Khóa nhận: một lần cho mỗi (nhân vật, boss) — mãi mãi, đánh lại boss không có lượt chọn mới. */
export const bossPickKey = (charId: string, bossId: string) => `bosspick:${charId}:${bossId}`;

/**
 * Khóa "lượt chọn đang chờ": ghi cùng giao dịch với reward.claim boss lần đầu. Bé đóng app trước khi chọn → lượt
 * vẫn còn (có khóa chờ, chưa có `bossPickKey`) và được mời lại ở làng / màn thắng. Save cũ không có khóa này → không
 * mời lại các boss đã đánh trước đây (không cho thêm lượt hồi tố).
 */
export const bossOfferKey = (charId: string, bossId: string) => `bossoffer:${charId}:${bossId}`;

/** Các lượt chọn boss đang chờ của nhân vật (đã thanh tẩy, chưa chọn), theo thứ tự vùng. */
export function pendingBossPicks(content: Content, granted: { has(key: string): boolean }, charId: string): { key: string; bossId: string; regionId: string }[] {
  const out: { key: string; bossId: string; regionId: string }[] = [];
  for (const r of content.regions) {
    if (!r.bossId) continue;
    const key = bossOfferKey(charId, r.bossId);
    if (granted.has(key) && !granted.has(bossPickKey(charId, r.bossId))) out.push({ key, bossId: r.bossId, regionId: r.id });
  }
  return out;
}
