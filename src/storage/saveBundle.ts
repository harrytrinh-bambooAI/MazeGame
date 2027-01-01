// Đóng gói / kiểm tra / nâng phiên bản dữ liệu save.
import { z } from 'zod';
import {
  CharacterRecord,
  DEFAULT_AUTOSELL,
  GrantRecord,
  ItemRecord,
  LedgerRecord,
  MazeRecord,
  SAVE_VERSION,
  SaleRecord,
  ShopRecord,
  StackRecord,
} from '@/domain/records';
import type { SaveBundle, SaveData } from './types';

/** FNV-1a 32-bit, đủ để phát hiện hỏng dữ liệu (không phải bảo mật). */
export function fnv1a(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function makeBundle(data: SaveData, now: number): SaveBundle {
  return { format: 'mca-save', saveVersion: SAVE_VERSION, exportedAt: now, data, checksum: fnv1a(JSON.stringify(data)) };
}

/** Mỗi bước nâng dữ liệu từ phiên bản `from` lên `from + 1`. Thêm bước mới khi đổi SAVE_VERSION. */
export interface Migration {
  from: number;
  migrate(data: Record<string, unknown[]>): Record<string, unknown[]>;
}
export const MIGRATIONS: Migration[] = [
  {
    // v1 → v2 (E7–E9): thêm thuộc tính phụ/giá đã trả/cờ "không cần" cho món, chính sách tự bán (mặc định tắt),
    // và các store mới.
    from: 1,
    migrate(d) {
      const obj = (x: unknown) => x as Record<string, unknown>;
      return {
        ...d,
        characters: (d['characters'] ?? []).map((c) => ({ autosell: structuredClone(DEFAULT_AUTOSELL), ...obj(c) })),
        items: (d['items'] ?? []).map((i) => ({ affixes: [], paidPrice: null, junk: false, ...obj(i) })),
        sales: d['sales'] ?? [],
        shops: d['shops'] ?? [],
        mazes: d['mazes'] ?? [],
      };
    },
  },
  {
    // v2 → v3 (K-251230-477, H-49 mặc định 1): Lối đã mở đủ T1–T3 (cờ `tal:<nghề>:<lối>.t1..t3`) được hoàn 1 điểm Trấn Phái;
    // cờ `talrefund:<nghề>:<lối>` đánh dấu đã hoàn (chạy lại không cộng thêm).
    from: 2,
    migrate(d) {
      return {
        ...d,
        characters: (d['characters'] ?? []).map((c) => {
          const ch = c as { flags?: Record<string, true> };
          const flags = { ...(ch.flags ?? {}) };
          for (const k of Object.keys(flags)) {
            const m = /^tal:([^:]+):(.+)\.t1$/.exec(k);
            if (m && flags[`tal:${m[1]}:${m[2]}.t2`] && flags[`tal:${m[1]}:${m[2]}.t3`]) flags[`talrefund:${m[1]}:${m[2]}`] = true;
          }
          return { ...ch, flags };
        }),
      };
    },
  },
  {
    // v3 → v4 (S96-07): thêm nghề Sát Thủ `assassin`; dữ liệu cũ không có nghề này nên bước rỗng (không đổi khoá nào).
    from: 3,
    migrate: (d) => d,
  },
  {
    // v4 → v5 (S97-12): thêm nghề Dược Sĩ `alchemist`; dữ liệu cũ không có nghề này nên bước rỗng (không đổi khoá nào).
    from: 4,
    migrate: (d) => d,
  },
  {
    // v5 → v6 (GT-1): thêm nghề Người Gọi Thú `beastmaster`; bước rỗng (không đổi khoá nào). DN-1 thêm `outfits` tuỳ chọn, không nâng số nữa.
    from: 5,
    migrate: (d) => d,
  },
];

export function migrateData(data: Record<string, unknown[]>, fromVersion: number, migrations = MIGRATIONS) {
  let v = fromVersion;
  let d = data;
  while (v < SAVE_VERSION) {
    const step = migrations.find((m) => m.from === v);
    if (!step) throw new Error(`Thiếu bước nâng cấp save từ phiên bản ${v}`);
    d = step.migrate(d);
    v++;
  }
  return d;
}

const SaveDataSchema = z.object({
  characters: z.array(CharacterRecord),
  items: z.array(ItemRecord),
  stacks: z.array(StackRecord),
  ledger: z.array(LedgerRecord),
  grants: z.array(GrantRecord),
  sales: z.array(SaleRecord),
  shops: z.array(ShopRecord),
  mazes: z.array(MazeRecord),
});

export class SaveFormatError extends Error {}

/** Bỏ id Tủ đồ trỏ tới món không sở hữu (sửa tại chỗ, chỉ dùng trên bản vừa đọc). Không phải lỗi dữ liệu. */
export function pruneOutfits(characters: SaveData['characters'], items: SaveData['items']): void {
  const owner = new Map(items.filter((i) => i.state === 'OWNED').map((i) => [i.id, i.charId]));
  for (const c of characters)
    for (const [cls, set] of Object.entries(c.outfits ?? {}))
      for (const [slot, id] of Object.entries(set) as [keyof typeof set, string][])
        if (owner.get(id) !== c.id) {
          console.warn(`Tủ đồ: bỏ món không còn ${cls}.${slot}`);
          delete set[slot];
        }
}

/** Kiểm file save (định dạng, checksum, phiên bản, schema) rồi nâng lên phiên bản hiện tại. */
export function readBundle(raw: unknown): SaveData {
  const head = z
    .object({
      format: z.literal('mca-save'),
      saveVersion: z.number().int(),
      checksum: z.string(),
      data: z.record(z.string(), z.array(z.unknown())),
    })
    .safeParse(raw);
  if (!head.success) throw new SaveFormatError('File không phải save của Mê Cung Ánh Sáng.');
  const { saveVersion, checksum, data } = head.data;
  if (fnv1a(JSON.stringify(data)) !== checksum) throw new SaveFormatError('File save bị hỏng (sai checksum).');
  if (saveVersion > SAVE_VERSION) throw new SaveFormatError('File save từ phiên bản game mới hơn — hãy cập nhật game.');
  const parsed = SaveDataSchema.safeParse(migrateData(data, saveVersion));
  if (!parsed.success) throw new SaveFormatError(`Dữ liệu save không hợp lệ:\n${z.prettifyError(parsed.error)}`);
  pruneOutfits(parsed.data.characters, parsed.data.items);
  return parsed.data;
}

/** Kiểm toàn vẹn dữ liệu đang có (dùng khi mở game). Trả danh sách lỗi, rỗng = ổn. */
export function validateData(data: SaveData): string[] {
  const r = SaveDataSchema.safeParse(data);
  if (!r.success) return [z.prettifyError(r.error)];
  const errors: string[] = [];
  const chars = new Set(data.characters.map((c) => c.id));
  const itemIds = new Set(data.items.map((i) => i.id));
  for (const it of data.items) if (!chars.has(it.charId)) errors.push(`Vật phẩm ${it.id} không có chủ`);
  const owned = new Map(data.items.map((i) => [i.id, i]));
  for (const c of data.characters) {
    for (const [slot, id] of Object.entries(c.equipment)) {
      if (!itemIds.has(id)) errors.push(`${c.name}: ô ${slot} trỏ tới vật phẩm không tồn tại`);
      else if (owned.get(id)!.state !== 'OWNED' || owned.get(id)!.charId !== c.id) errors.push(`${c.name}: ô ${slot} trỏ tới món không sở hữu`);
    }
  }
  for (const s of data.sales) if (!itemIds.has(s.itemId)) errors.push(`Lịch sử bán ${s.id}: món không tồn tại`);
  for (const r of [...data.sales, ...data.shops, ...data.mazes]) if (!chars.has(r.charId)) errors.push('Bản ghi không có chủ');
  return errors;
}
