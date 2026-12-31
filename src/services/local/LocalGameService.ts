// Backend chạy ngay trên máy: domain + StorageAdapter (IndexedDB). Không cần mạng, không cần tài khoản.
import type { Content } from '@/content';
import { EventBus } from '@/core/eventBus';
import { newRequestId, uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { nameProblem, newCharacter, type NewCharacterInput } from '@/domain/character/character';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { VARIANT_BOOKS } from '@/domain/character/skillBooks';
import { SAVE_VERSION } from '@/domain/records';
import { FreezableStorage } from './freezableStorage';
import { makeBundle, migrateData, readBundle, SaveFormatError, validateData } from '@/storage/saveBundle';
import type { SaveData, StorageAdapter } from '@/storage/types';
import { makeCharacterBundle, mergeCharacterInto, readCharacterBundle } from '@/storage/characterBundle';
import type { CommandInput, GameService, ServiceEvent } from '../GameService';
import { CommandProcessor } from '../processor';

const BACKUP_SLOTS = 2;

export class NameTakenError extends Error {
  override name = 'NameTakenError';
}

export interface LocalServiceOptions {
  allowDev: boolean;
  now?: () => number;
}

export class LocalGameService implements GameService {
  private processor: CommandProcessor;
  private bus = new EventBus<{ e: ServiceEvent }>();
  private now: () => number;
  /** Dữ liệu trên máy do bản game mới hơn ghi: sau `init`, mọi thao tác ghi chỉ vào bộ nhớ (PD-761). */
  newerData = false;
  private storage: FreezableStorage;

  constructor(
    disk: StorageAdapter,
    private content: Content,
    opts: LocalServiceOptions,
  ) {
    this.now = opts.now ?? Date.now;
    this.storage = new FreezableStorage(disk, () => {
      this.newerData = true;
      this.emit({ type: 'save.newer' });
    });
    this.processor = new CommandProcessor(this.storage, content, { allowDev: opts.allowDev, now: this.now });
  }

  async init() {
    const version = (await this.storage.getMeta<number>('saveVersion')) ?? SAVE_VERSION;
    let data = await this.storage.exportData();
    // Dữ liệu do bản game mới hơn ghi (vd vừa quay lui bản): đổi sang bản chép trong bộ nhớ, từ đây không đụng ổ đĩa —
    // chơi được nhưng không lưu (không khóa chơi, PD-775), dữ liệu còn nguyên cho tới khi app cập nhật.
    if (version > SAVE_VERSION) return this.storage.freeze();
    let migrateError: string | null = null;
    if (version < SAVE_VERSION && data.characters.length) {
      // Nâng dữ liệu đang có trong DB lên hình dạng mới (bản sao lưu cũ vẫn giữ nguyên, readBundle tự nâng).
      try {
        data = migrateData(data as unknown as Record<string, unknown[]>, version) as unknown as SaveData;
        if (!validateData(data).length) await this.storage.replaceAll(data);
      } catch (e) {
        migrateError = `Nâng cấp dữ liệu lỗi: ${e instanceof Error ? e.message : String(e)}`;
      }
    }
    const errors = migrateError ? [migrateError] : validateData(data);
    if (errors.length && data.characters.length) {
      const restored = await this.restoreFromBackup();
      this.emit({ type: 'save.restored', reason: restored ? errors.join('; ') : 'Không có bản sao lưu hợp lệ' });
      if (!restored) this.emit({ type: 'save.error', message: errors.join('\n') });
    }
    await this.storage.setMeta('saveVersion', SAVE_VERSION);
    if ((await this.storage.readBackups()).length === 0 && data.characters.length) await this.backupNow();
  }

  private async restoreFromBackup(): Promise<boolean> {
    const backups = (await this.storage.readBackups()).sort((a, b) => b.at - a.at);
    for (const b of backups) {
      try {
        const data = readBundle(b.bundle);
        if (validateData(data).length) continue;
        await this.storage.replaceAll(data);
        return true;
      } catch {
        // thử bản cũ hơn
      }
    }
    return false;
  }

  listCharacters() {
    return this.storage.listCharacters();
  }

  async createCharacter(input: NewCharacterInput, opts: { starterKit?: boolean } = {}) {
    const requestId = newRequestId();
    const id = uuidFrom(new Rng(requestId));
    const rec = newCharacter(this.content, input, id, this.now());
    // Tên người chơi là "tài khoản" trên máy này → không cho trùng (không phân biệt hoa/thường).
    const taken = nameProblem(rec.name, await this.storage.listCharacters());
    if (taken) throw new NameTakenError(taken);
    await this.storage.commit([{ store: 'characters', op: 'put', value: rec }]);
    if (!opts.starterKit) return rec;
    // Đồ khởi đầu theo nghề (qua lệnh → có sổ giao dịch, chỉ cấp một lần).
    await this.processor.open(rec.id);
    const kit = await this.processor.dispatch({ type: 'character.starterKit', charId: rec.id, requestId: `${requestId}:kit` });
    return kit.ok ? (this.processor.view(rec.id)!.character as typeof rec) : rec;
  }

  async deleteCharacter(charId: string) {
    this.processor.close(charId);
    await this.storage.deleteCharacter(charId);
  }

  async openCharacter(charId: string) {
    const v = await this.processor.open(charId);
    if (!v) throw new Error('Không tìm thấy nhân vật.');
    // PD-790: sách biến thể bé đã có đổi thành trang. Ghi hỏng thì sách còn nguyên, lần mở sau đổi tiếp.
    if (CLASS_KIT_LIVE && VARIANT_BOOKS.some((k) => (v.stacks.get(k)?.qty ?? 0) > 0))
      await this.dispatch({ type: 'skill.booksToPages', charId, requestId: newRequestId() });
    return v;
  }

  view(charId: string) {
    return this.processor.view(charId);
  }

  async dispatch<R = unknown>(cmd: CommandInput) {
    const out = await this.processor.dispatch<R>(cmd);
    if (out.ok) for (const event of out.events) this.emit({ type: 'domain', charId: cmd.charId, event });
    return out;
  }

  onEvent(listener: (e: ServiceEvent) => void) {
    return this.bus.on('e', listener);
  }

  private emit(e: ServiceEvent) {
    this.bus.emit('e', e);
  }

  async backupNow() {
    const backups = await this.storage.readBackups();
    const newest = backups.sort((a, b) => b.at - a.at)[0];
    const slot = newest ? (newest.slot + 1) % BACKUP_SLOTS : 0;
    const at = Math.max(this.now(), (newest?.at ?? 0) + 1);
    await this.storage.writeBackup({ slot, at, bundle: makeBundle(await this.storage.exportData(), at) });
  }

  async exportSave() {
    return JSON.stringify(makeBundle(await this.storage.exportData(), this.now()));
  }

  async importSave(text: string) {
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      throw new SaveFormatError('File save không đọc được.');
    }
    const data = readBundle(raw);
    const errors = validateData(data);
    if (errors.length) throw new SaveFormatError(errors.join('\n'));
    await this.backupNow(); // giữ đường lui trước khi ghi đè
    for (const c of await this.storage.listCharacters()) this.processor.close(c.id);
    await this.storage.replaceAll(data);
  }

  /** JSON (dễ đọc, sửa tay được) của một nhân vật: character + items, stacks, grants, sales, shops, mazes. */
  async exportCharacter(charId: string) {
    // Đồng bộ đọc qua đây: tab khác đã nâng dữ liệu thì không gửi bản đọc bằng mã cũ lên máy chủ.
    if (((await this.storage.getMeta<number>('saveVersion')) ?? 0) > SAVE_VERSION) await this.storage.freeze();
    return JSON.stringify(makeCharacterBundle(await this.storage.exportData(), charId, this.now()), null, 2);
  }

  /** Kiểm file JSON nhân vật mà không ghi gì (nút "Kiểm tra"). Trả id/tên nhân vật và có ghi đè nhân vật cũ không. */
  async checkCharacter(text: string) {
    const b = readCharacterBundle(parseJson(text));
    const current = await this.storage.exportData();
    mergeCharacterInto(current, b);
    return { id: b.character.id, name: b.character.name, replaces: current.characters.some((c) => c.id === b.character.id) };
  }

  /** Nhập JSON nhân vật: cùng id → thay dữ liệu nhân vật đó, id mới → thêm nhân vật. Sao lưu trước khi ghi, ghi nguyên tử. */
  async importCharacter(text: string) {
    const b = readCharacterBundle(parseJson(text));
    const data = mergeCharacterInto(await this.storage.exportData(), b);
    await this.backupNow();
    this.processor.close(b.character.id);
    await this.storage.replaceAll(data);
    return { id: b.character.id, name: b.character.name };
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new SaveFormatError(`JSON không đọc được: ${e instanceof Error ? e.message : String(e)}`);
  }
}
