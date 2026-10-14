// Tiện ích cho test tích hợp (không dùng trong game): dựng dịch vụ trên MemoryStorage/IdbStorage và gửi lệnh gọn.
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { getContent, type ClassId } from '@/content';
import { newRequestId } from '@/core/ids';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { StorageAdapter } from '@/storage/types';
import type { CommandOutcome } from '../GameService';
import { LocalGameService } from './LocalGameService';

export const content = getContent();

export type Factory = { name: string; make: () => Promise<StorageAdapter> };
let dbSeq = 0;
export const factories: Factory[] = [
  { name: 'MemoryStorage', make: async () => new MemoryStorage() },
  { name: 'IdbStorage', make: () => IdbStorage.open(`t${++dbSeq}`, new IDBFactory()) },
];

let clock = 1_000_000;
export const now = () => ++clock;

export interface Harness {
  svc: LocalGameService;
  storage: StorageAdapter;
  charId: string;
  /** Gửi lệnh (tự sinh requestId nếu thiếu). */
  run<R = unknown>(type: string, args?: Record<string, unknown>, requestId?: string): Promise<CommandOutcome<R>>;
  /** Gửi lệnh và bắt buộc thành công. */
  ok<R = unknown>(type: string, args?: Record<string, unknown>, requestId?: string): Promise<R>;
  view(): NonNullable<ReturnType<LocalGameService['view']>>;
  /** Mở lại dịch vụ trên cùng storage (giả lập thoát game / tải lại). */
  reopen(): Promise<Harness>;
}

export async function harness(storage: StorageAdapter, classId: ClassId = 'guardian', existingCharId?: string): Promise<Harness> {
  const svc = new LocalGameService(storage, content, { allowDev: true, now });
  await svc.init();
  const charId = existingCharId ?? (await svc.createCharacter({ name: 'Bé', classId, gender: 'female' })).id;
  await svc.openCharacter(charId);
  const h: Harness = {
    svc,
    storage,
    charId,
    run: (type, args = {}, requestId = newRequestId()) => svc.dispatch({ type, charId, requestId, ...args }),
    async ok<R>(type: string, args: Record<string, unknown> = {}, requestId?: string) {
      const r = await h.run<R>(type, args, requestId);
      if (!r.ok) throw new Error(`${type} lỗi: ${r.error.code} ${r.error.message}`);
      return r.value;
    },
    view: () => svc.view(charId)!,
    reopen: () => harness(storage, classId, charId),
  };
  return h;
}

/** Vàng = tổng biến động sổ giao dịch; món đang sở hữu = Σ vào − Σ ra (không nhân đôi/biến mất). */
export async function checkLedgerInvariants(h: Harness): Promise<void> {
  const data = await h.storage.exportData();
  const ledger = data.ledger.filter((l) => l.charId === h.charId);
  const gold = ledger.reduce((a, l) => a + l.goldAfter - l.goldBefore, 0);
  const char = data.characters.find((c) => c.id === h.charId)!;
  if (char.gold !== gold) throw new Error(`Vàng ${char.gold} ≠ sổ ${gold}`);
  if (h.view().character.gold !== gold) throw new Error('Vàng trong bộ nhớ lệch dữ liệu đã lưu');
  const owned = new Map<string, number>();
  for (const l of ledger) {
    for (const id of l.itemsIn) owned.set(id, (owned.get(id) ?? 0) + 1);
    for (const id of l.itemsOut) owned.set(id, (owned.get(id) ?? 0) - 1);
  }
  for (const [id, n] of owned) if (n !== 0 && n !== 1) throw new Error(`Món ${id} có số lượng ${n} trong sổ`);
  const fromLedger = [...owned].filter(([, n]) => n === 1).map(([id]) => id).sort();
  const actual = data.items.filter((i) => i.charId === h.charId && i.state === 'OWNED').map((i) => i.id).sort();
  if (JSON.stringify(fromLedger) !== JSON.stringify(actual)) throw new Error('Món sở hữu không khớp sổ giao dịch');
  const stackSum = new Map<string, number>();
  for (const l of ledger) for (const [k, d] of Object.entries(l.stacksDelta)) stackSum.set(k, (stackSum.get(k) ?? 0) + d);
  for (const s of data.stacks.filter((x) => x.charId === h.charId)) {
    if ((stackSum.get(s.key) ?? 0) !== s.qty) throw new Error(`Số lượng ${s.key} lệch sổ`);
  }
  for (const s of data.stacks) if (s.qty < 0) throw new Error('Số lượng âm');
}
