// Cổng backend duy nhất mà game/UI được dùng. Bản local (IndexedDB) và bản cloud (HTTP) cùng interface này,
// nên chuyển sang server không phải sửa game/UI.
import type { BaseCommand, CharacterView, DomainEvent } from '@/domain/commands/types';
import type { NewCharacterInput } from '@/domain/character/character';
import type { CharacterRecord } from '@/domain/records';
import type { CommandOutcome } from './processor';

export type { CommandOutcome };

export type ServiceEvent =
  | { type: 'domain'; charId: string; event: DomainEvent }
  | { type: 'save.restored'; reason: string }
  | { type: 'save.error'; message: string }
  | { type: 'save.newer' };

/** Lệnh gửi từ giao diện: requestId do client sinh (newRequestId) để gửi lại an toàn. */
export type CommandInput = BaseCommand & Record<string, unknown>;

/**
 * `at`: lúc khôi phục (phân biệt từng lần). `from`: updatedAt của nhân vật trong bản sao lúc khôi phục (PD-795).
 * `broken`: không bản sao nào dùng được, dữ liệu trên máy không qua kiểm nên không bao giờ được gửi đi (PD-797).
 */
export interface RestoreMark {
  at: number;
  from?: number;
  broken?: boolean;
}

export interface GameService {
  /** Dữ liệu trên máy mới hơn app: không lưu xuống máy, không đồng bộ (PD-761). */
  readonly newerData?: boolean;
  /** Đang ở chế độ thử nghề: mọi đường ghi bị chặn. */
  readonly inTrial: boolean;
  /** Dựng nhân vật tạm từ bản thật (đã mở) và chặn ghi tới `endTrial`. */
  startTrial(charId: string, build: (real: CharacterView) => CharacterView): CharacterView;
  endTrial(): void;
  /** Đang ghi lệnh đổi nghề: vào thử lúc này thì phần dựng lại sau lệnh đọc nhầm nhân vật tạm. */
  readonly changingHero: boolean;
  /** Khởi tạo: mở DB, kiểm toàn vẹn, khôi phục backup nếu cần. */
  init(): Promise<void>;
  listCharacters(): Promise<CharacterRecord[]>;
  /** starterKit: cấp đồ khởi đầu theo nghề (vũ khí, khiên, 3 bình máu). */
  createCharacter(input: NewCharacterInput, opts?: { starterKit?: boolean }): Promise<CharacterRecord>;
  deleteCharacter(charId: string): Promise<void>;
  /**
   * Mở nhân vật để chơi. Sau đó `view()` đọc đồng bộ từ bộ nhớ: character, items (gồm cả món SOLD để mua lại),
   * stacks, grants, sales (lịch sử bán), shop (lượt ghé + kệ ghim), mazes (mê cung đang dở theo mazeKey).
   * Truy vấn balo/tự bán/xưởng là hàm thuần trong domain (inventory/query, autosell, craft) chạy trên view này.
   */
  openCharacter(charId: string): Promise<CharacterView>;
  view(charId: string): CharacterView | undefined;
  dispatch<R = unknown>(cmd: CommandInput): Promise<CommandOutcome<R>>;
  onEvent(listener: (e: ServiceEvent) => void): () => void;
  /** Ghi bản sao lưu xoay vòng (gọi ở điểm an toàn). */
  backupNow(): Promise<void>;
  exportSave(): Promise<string>;
  importSave(text: string): Promise<void>;
  /** JSON một nhân vật (bảng cấu hình kiểm thử) — sửa tay được, kiểm bằng schema khi nhập. */
  exportCharacter(charId: string): Promise<string>;
  /** Kiểm JSON nhân vật mà không ghi. */
  checkCharacter(text: string): Promise<{ id: string; name: string; replaces: boolean }>;
  /** Nhập JSON nhân vật: cùng id → thay, id mới → thêm. */
  importCharacter(text: string, opts?: { unchangedFrom?: object }): Promise<{ id: string; name: string }>;
  /** Dấu «app tự khôi phục» (PD-791), còn tới khi đồng bộ xong hoặc nhập tệp; undefined: không. */
  autoRestored(charId: string): Promise<RestoreMark | undefined>;
  clearAutoRestored(charId: string): Promise<void>;
}
