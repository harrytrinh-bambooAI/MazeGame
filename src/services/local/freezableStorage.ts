// K-251231-838 L3: kho của máy, tự chuyển sang bản chép trong bộ nhớ khi dữ liệu trên ổ đã do bản game mới hơn ghi
// (PD-761: không ghi gì vào dữ liệu đó). Một chỗ cho cả lúc mở app lẫn lúc đang chạy (tab khác vừa nâng dữ liệu).
import { MemoryStorage } from '@/storage/memoryStorage';
import { NewerDataError, type StorageAdapter } from '@/storage/types';

export class FreezableStorage implements StorageAdapter {
  private target: StorageAdapter;
  private freezing?: Promise<void>;

  constructor(
    private disk: StorageAdapter,
    private onFrozen: () => void,
  ) {
    this.target = disk;
  }

  freeze() {
    return (this.freezing ??= (async () => {
      const copy = new MemoryStorage();
      await copy.replaceAll(await this.disk.exportData());
      this.target = copy;
      this.onFrozen();
    })());
  }

  /** Ổ từ chối ghi vì dữ liệu mới hơn → đóng băng rồi làm lại thao tác đó trên bản chép. */
  private async write(op: (s: StorageAdapter) => Promise<void>) {
    try {
      await op(this.target);
    } catch (e) {
      if (!(e instanceof NewerDataError)) throw e;
      await this.freeze();
      await op(this.target);
    }
  }

  commit: StorageAdapter['commit'] = (changes) => this.write((s) => s.commit(changes));
  deleteCharacter: StorageAdapter['deleteCharacter'] = (id) => this.write((s) => s.deleteCharacter(id));
  replaceAll: StorageAdapter['replaceAll'] = (data) => this.write((s) => s.replaceAll(data));
  rewrite: StorageAdapter['rewrite'] = async (next) => {
    let written = false;
    await this.write(async (s) => void (written = await s.rewrite(next)));
    return written;
  };
  setMeta: StorageAdapter['setMeta'] = (k, v) => this.write((s) => s.setMeta(k, v));
  writeBackup: StorageAdapter['writeBackup'] = (b) => this.write((s) => s.writeBackup(b));

  listCharacters: StorageAdapter['listCharacters'] = () => this.target.listCharacters();
  loadCharacterState: StorageAdapter['loadCharacterState'] = (id) => this.target.loadCharacterState(id);
  findLedger: StorageAdapter['findLedger'] = (id) => this.target.findLedger(id);
  exportData: StorageAdapter['exportData'] = () => this.target.exportData();
  getMeta<T>(key: string) {
    return this.target.getMeta<T>(key);
  }
  readBackups: StorageAdapter['readBackups'] = () => this.target.readBackups();
  close() {
    this.disk.close();
  }
}
