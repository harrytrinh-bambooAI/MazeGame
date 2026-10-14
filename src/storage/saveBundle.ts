// Đóng gói / kiểm tra / nâng phiên bản dữ liệu save.
import { z } from 'zod';
import { CharacterRecord, GrantRecord, ItemRecord, LedgerRecord, SAVE_VERSION, StackRecord } from '@/domain/records';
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
export const MIGRATIONS: Migration[] = [];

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
});

export class SaveFormatError extends Error {}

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
  for (const c of data.characters) {
    for (const [slot, id] of Object.entries(c.equipment)) {
      if (!itemIds.has(id)) errors.push(`${c.name}: ô ${slot} trỏ tới vật phẩm không tồn tại`);
    }
  }
  return errors;
}
