// File JSON của MỘT nhân vật (để phụ huynh/kiểm thử xem & sửa tay): không checksum, kiểm bằng schema zod.
// Gồm nhân vật + các store của phiên chơi (items, stacks, grants, sales, shops, mazes). Sổ giao dịch (ledger) không xuất —
// khi nhập, sổ cũ của nhân vật được giữ để lệnh gửi lại vẫn không cấp đôi.
import { z } from 'zod';
import { CharacterRecord, GrantRecord, recordKey, ItemRecord, MazeRecord, SAVE_VERSION, SaleRecord, ShopRecord, StackRecord } from '@/domain/records';
import { nameProblem } from '@/domain/character/character';
import { migrateData, pruneOutfits, SaveFormatError, validateData } from './saveBundle';
import { SESSION_STORES, type SaveData } from './types';

export const CHARACTER_FORMAT = 'mca-character';

export interface CharacterBundle {
  format: typeof CHARACTER_FORMAT;
  saveVersion: number;
  exportedAt: number;
  character: CharacterRecord;
  items: ItemRecord[];
  stacks: StackRecord[];
  grants: GrantRecord[];
  sales: SaleRecord[];
  shops: ShopRecord[];
  mazes: MazeRecord[];
}

const BundleSchema = z.object({
  character: CharacterRecord,
  items: z.array(ItemRecord),
  stacks: z.array(StackRecord),
  grants: z.array(GrantRecord),
  sales: z.array(SaleRecord),
  shops: z.array(ShopRecord),
  mazes: z.array(MazeRecord),
});

/** Lấy dữ liệu một nhân vật từ toàn bộ save. */
export function makeCharacterBundle(data: SaveData, charId: string, now: number): CharacterBundle {
  const character = data.characters.find((c) => c.id === charId);
  if (!character) throw new SaveFormatError('Không tìm thấy nhân vật.');
  const pick = <S extends (typeof SESSION_STORES)[number]>(s: S) => data[s].filter((r) => r.charId === charId) as SaveData[S];
  return {
    format: CHARACTER_FORMAT,
    saveVersion: SAVE_VERSION,
    exportedAt: now,
    character,
    items: pick('items'),
    stacks: pick('stacks'),
    grants: pick('grants'),
    sales: pick('sales'),
    shops: pick('shops'),
    mazes: pick('mazes'),
  };
}

/** Kiểm file nhân vật (định dạng, phiên bản, schema, chủ sở hữu). Ném SaveFormatError với thông báo tiếng Việt. */
export function readCharacterBundle(raw: unknown): Omit<CharacterBundle, 'format' | 'saveVersion' | 'exportedAt'> {
  const head = z.object({ format: z.literal(CHARACTER_FORMAT), saveVersion: z.number().int().optional() }).passthrough().safeParse(raw);
  if (!head.success) throw new SaveFormatError(`File không phải dữ liệu nhân vật (cần "format": "${CHARACTER_FORMAT}").`);
  const r = raw as Record<string, unknown>;
  const version = head.data.saveVersion ?? SAVE_VERSION;
  if (version > SAVE_VERSION) throw new SaveFormatError('File từ phiên bản game mới hơn — hãy cập nhật game.');
  const arr = (k: string) => (Array.isArray(r[k]) ? (r[k] as unknown[]) : []);
  // Đưa về dạng save đầy đủ để dùng chung bước nâng phiên bản.
  const asSave: Record<string, unknown[]> = { characters: r['character'] ? [r['character']] : [], ledger: [] };
  for (const s of SESSION_STORES) asSave[s] = arr(s);
  const m = migrateData(asSave, version);
  const parsed = BundleSchema.safeParse({ character: m['characters']?.[0], ...Object.fromEntries(SESSION_STORES.map((s) => [s, m[s] ?? []])) });
  if (!parsed.success) throw new SaveFormatError(`Dữ liệu nhân vật không hợp lệ:\n${z.prettifyError(parsed.error)}`);
  const b = parsed.data;
  const wrong = SESSION_STORES.flatMap((s) => (b[s] as { charId: string }[]).filter((x) => x.charId !== b.character.id).map(() => s));
  if (wrong.length) throw new SaveFormatError(`Có bản ghi (${[...new Set(wrong)].join(', ')}) mang charId khác id nhân vật "${b.character.id}".`);
  for (const st of SESSION_STORES) {
    const seen = new Set<string>();
    for (const rec of b[st]) {
      const k = recordKey(st, rec as never);
      if (seen.has(k)) throw new SaveFormatError(`"${st}" có hai bản ghi trùng khóa "${k}" — gộp lại thành một.`);
      seen.add(k);
    }
  }
  pruneOutfits([b.character], b.items);
  return b;
}

/** Ghép nhân vật nhập vào save hiện có: thay toàn bộ bản ghi phiên chơi của nhân vật đó (giữ sổ giao dịch). */
export function mergeCharacterInto(data: SaveData, b: ReturnType<typeof readCharacterBundle>, { trustRest = false } = {}): SaveData {
  const id = b.character.id;
  const others = <T extends { charId: string }>(list: T[]) => list.filter((x) => x.charId !== id);
  const clashItem = b.items.find((i) => data.items.some((x) => x.id === i.id && x.charId !== id));
  if (clashItem) throw new SaveFormatError(`Mã vật phẩm "${clashItem.id}" đang thuộc nhân vật khác.`);
  const clashSale = b.sales.find((s) => data.sales.some((x) => x.id === s.id && x.charId !== id));
  if (clashSale) throw new SaveFormatError(`Mã lịch sử bán "${clashSale.id}" đang thuộc nhân vật khác.`);
  const nameClash = nameProblem(b.character.name, data.characters.filter((c) => typeof c.name === 'string'), id);
  if (nameClash) throw new SaveFormatError(nameClash);
  const next: SaveData = {
    characters: [...data.characters.filter((c) => c.id !== id), b.character],
    items: [...others(data.items), ...b.items],
    stacks: [...others(data.stacks), ...b.stacks],
    ledger: data.ledger,
    grants: [...others(data.grants), ...b.grants],
    sales: [...others(data.sales), ...b.sales],
    shops: [...others(data.shops), ...b.shops],
    mazes: [...others(data.mazes), ...b.mazes],
  };
  // `trustRest` (dữ liệu máy đang hỏng): chỉ kiểm riêng nhân vật nhập, phần còn lại giữ nguyên như đang có.
  const errors = validateData(trustRest ? { ...b, characters: [b.character], ledger: [] } : next);
  if (errors.length) throw new SaveFormatError(errors.join('\n'));
  return next;
}
