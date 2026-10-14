// Khung lệnh (command). Mọi thay đổi tài sản/tiến trình đi qua lệnh có requestId (Input 17.3):
//   view (trạng thái hiện tại, chỉ đọc) + lệnh → thay đổi nguyên tử + sự kiện + kết quả.
// Handler là hàm thuần, KHÔNG được sửa view; mọi thay đổi trả về qua `changes`.
import type { Content } from '@/content';
import type { Rng } from '@/core/rng';
import type {
  Change,
  CharacterRecord,
  GrantRecord,
  ItemRecord,
  MazeRecord,
  SaleRecord,
  ShopRecord,
  StackRecord,
} from '../records';

export interface CharacterView {
  readonly character: Readonly<CharacterRecord>;
  readonly items: ReadonlyMap<string, Readonly<ItemRecord>>;
  /** key vật phẩm đếm → số lượng. */
  readonly stacks: ReadonlyMap<string, Readonly<StackRecord>>;
  /** key nguồn thưởng đã cấp. */
  readonly grants: ReadonlyMap<string, Readonly<GrantRecord>>;
  /** Lịch sử bán theo id giao dịch bán. */
  readonly sales: ReadonlyMap<string, Readonly<SaleRecord>>;
  /** Cửa hàng: lượt ghé hiện tại + kệ ghim (chưa mở lần nào → undefined). */
  readonly shop: Readonly<ShopRecord> | undefined;
  /** Mê cung đang chơi dở theo mazeKey (đọc để "Tiếp tục"). */
  readonly mazes: ReadonlyMap<string, Readonly<MazeRecord>>;
}

export interface CommandContext {
  content: Content;
  /** RNG riêng của lệnh, seed = charId + requestId → gửi lại cho cùng kết quả. */
  rng: Rng;
  now: number;
  /** Sinh id mới (xác định theo rng). */
  newId: () => string;
  requestId: string;
  /** Bản dev/test mới cho phép lệnh "dev.*". */
  allowDev: boolean;
}

export interface DomainEvent {
  type: string;
  [k: string]: unknown;
}

export type CommandError = { code: string; message: string };

export type HandlerOutput<R> =
  | { ok: true; value: R; changes: Change[]; events: DomainEvent[]; ledgerType: string }
  | { ok: false; error: CommandError };

export interface BaseCommand {
  type: string;
  requestId: string;
  charId: string;
}

export type CommandHandler<C extends BaseCommand = BaseCommand, R = unknown> = (
  view: CharacterView,
  cmd: C,
  ctx: CommandContext,
) => HandlerOutput<R>;

export const fail = (code: string, message: string): { ok: false; error: CommandError } => ({
  ok: false,
  error: { code, message },
});
