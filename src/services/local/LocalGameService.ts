// Backend chạy ngay trên máy: domain + StorageAdapter (IndexedDB). Không cần mạng, không cần tài khoản.
import type { Content } from '@/content';
import { EventBus } from '@/core/eventBus';
import { newRequestId, uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { nameProblem, newCharacter, type NewCharacterInput } from '@/domain/character/character';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { VARIANT_BOOKS } from '@/domain/character/skillBooks';
import { soldOverflow } from '@/domain/inventory/soldHistory';
import { closedRunGrants } from '@/domain/loot/runGrants';
import { SAVE_VERSION } from '@/domain/records';
import { FreezableStorage } from './freezableStorage';
import { makeBundle, migrateData, readBundle, SaveFormatError, validateData } from '@/storage/saveBundle';
import { STORE_NAMES, type BackupRecord, type SaveData, type StorageAdapter } from '@/storage/types';
import type { StoreName } from '@/domain/records';
import { makeCharacterBundle, mergeCharacterInto, readCharacterBundle } from '@/storage/characterBundle';
import type { CharacterView } from '@/domain/commands/types';
import type { CommandInput, CommandOutcome, GameService, RestoreMark, ServiceEvent } from '../GameService';
import { CommandProcessor } from '../processor';

const BACKUP_SLOTS = 2;
const TRIAL = 'Đang thử nghề: không lưu gì.';
/**
 * meta `autoRestored:<id>` = `RestoreMark` của nhân vật app TỰ khôi phục (0 = đã đối chiếu xong với máy chủ, PD-791). Mỗi nhân vật
 * một khoá nên hai lần đồng bộ song song không ghi đè dấu của nhau. Kiểu cũ (một số, hoặc một mảng ở `autoRestored`) vẫn đọc được.
 */
const AUTO_RESTORED = 'autoRestored';
const restoredKey = (charId: string) => `${AUTO_RESTORED}:${charId}`;

/** Đang kéo bản máy chủ về thì bé ghi thêm trên máy: không đè (K-260101-419). */
export class LocalChangedError extends Error {}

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
  /** Phòng Thử (TECH-100 7): nhân vật tạm, chỉ ở bộ nhớ. Khác null = mọi đường ghi của dịch vụ bị chặn. */
  private trial: CharacterView | null = null;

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

  get inTrial() {
    return !!this.trial;
  }

  /** Vào chế độ thử: từ đây `view()` trả nhân vật do `build` dựng từ bản THẬT (gọi lại = đổi nghề thử), không ghi gì xuống kho. */
  private heroChanges = 0;
  get changingHero() {
    return this.heroChanges > 0;
  }

  startTrial(charId: string, build: (real: CharacterView) => CharacterView) {
    const real = this.processor.view(charId);
    if (!real) throw new Error('Không tìm thấy nhân vật.');
    this.trial = build(real);
    return this.trial;
  }

  endTrial() {
    this.trial = null;
  }

  private refuseTrial() {
    if (this.trial) throw new Error(TRIAL);
  }

  async init() {
    const version = (await this.storage.getMeta<number>('saveVersion')) ?? SAVE_VERSION;
    let data = await this.storage.exportData();
    // Dữ liệu do bản game mới hơn ghi (vd vừa quay lui bản): đổi sang bản chép trong bộ nhớ, từ đây không đụng ổ đĩa —
    // chơi được nhưng không lưu (không khóa chơi, PD-775), dữ liệu còn nguyên cho tới khi app cập nhật.
    if (version > SAVE_VERSION) return this.storage.freeze();
    let migrateError: string | null = null;
    // Nâng mà không ghi được (máy đầy…): dữ liệu không hỏng, không khôi phục gì; giữ số cũ để lần mở sau nâng lại.
    let upgradeUnsaved = false;
    if (version < SAVE_VERSION && data.characters.length) {
      // Nâng dữ liệu đang có trong DB lên hình dạng mới (bản sao lưu cũ vẫn giữ nguyên, readBundle tự nâng).
      try {
        const old = data as unknown as Record<string, unknown[]>;
        const next = migrateData(old, version);
        data = next as unknown as SaveData;
        // Bước rỗng (4→5→6) trả đúng đối tượng cũ: không có gì để ghi lại.
        // K-260101-419: nâng lại trên bản đọc TRONG giao dịch ghi, thẻ khác vừa ghi gì cũng được giữ.
        if (next !== old && !validateData(data).length)
          await this.storage
            .rewrite((cur) => migrateData(cur as unknown as Record<string, unknown[]>, version) as unknown as SaveData)
            .catch(() => void (upgradeUnsaved = true));
      } catch (e) {
        migrateError = `Nâng cấp dữ liệu lỗi: ${e instanceof Error ? e.message : String(e)}`;
      }
    }
    const errors = migrateError ? [migrateError] : validateData(data);
    // Đánh dấu theo TỪNG nhân vật: một nhân vật hỏng không được kéo lùi nhân vật lành (lỗi nâng dữ liệu thì cả máy).
    const bad = new Set(errors.length ? (migrateError ? data.characters.map((c) => c.id) : brokenIds(data)) : []);
    if (errors.length && data.characters.length) {
      const { restored, unfixed } = await this.restoreFromBackup(data, !!migrateError, bad);
      if (restored) this.emit({ type: 'save.restored', reason: errors.join('; ') }); // không khôi phục được thì chỉ có save.error
      if (unfixed.length) {
        // Dữ liệu giữ nguyên trên máy, chỉ đánh dấu: không được gửi, máy chủ có bản thì kéo về (PD-797).
        for (const id of unfixed) await this.storage.setMeta(restoredKey(id), { at: this.now(), broken: true });
        this.emit({ type: 'save.error', message: errors.join('\n') });
      }
    }
    // Dữ liệu của nhân vật đã lành (bản app sau sửa bộ kiểm…): dấu hỏng hạ thành dấu thường (PD-791).
    for (const c of data.characters) {
      const mark = bad.has(c.id) ? undefined : await this.autoRestored(c.id);
      if (mark?.broken) await this.storage.setMeta(restoredKey(c.id), { at: mark.at });
    }
    if (!upgradeUnsaved) await this.storage.setMeta('saveVersion', SAVE_VERSION);
    const saved = (await this.storage.readBackups()).reduce((m, b) => Math.max(m, b.at), 0);
    if (!data.characters.length) return;
    if (!saved) await this.backupNow();
    // K-260101-409: có nhân vật đổi sau bản sao mới nhất (app tắt trước khi sao lưu xong) → sao lưu bù, không giữ màn mở app.
    else if (data.characters.some((c) => c.updatedAt > saved)) void this.backupNow().catch(() => {});
  }

  /**
   * PD-806: chỉ nhân vật hỏng (`bad`, hoặc còn đồ mà mất bản ghi) lấy bản tốt gần nhất; nhân vật lành giữ nguyên phần đang có.
   * `wholeStore` (nâng dữ liệu lỗi): không tách được, thay cả kho. `unfixed` = nhân vật hỏng không lấy lại được.
   */
  private async restoreFromBackup(data: SaveData, wholeStore: boolean, bad: Set<string>): Promise<{ restored: boolean; unfixed: string[] }> {
    const good = (await this.storage.readBackups())
      .sort((a, b) => b.at - a.at)
      .flatMap((b) => {
        try {
          const d = readBundle(b.bundle);
          return validateData(d).length ? [] : [d];
        } catch {
          return [];
        }
      });
    let next: SaveData | undefined = good[0];
    let taken = next?.characters ?? [];
    let build: (cur: SaveData) => SaveData | undefined = () => next;
    if (!wholeStore) {
      const have = new Set(data.characters.map((c) => c.id));
      const lost = STORE_NAMES.flatMap((s) => (s === 'characters' || s === 'ledger' ? [] : data[s].map((x) => (x as { charId: string }).charId))).filter((id) => !have.has(id));
      const from = new Map<string, SaveData>();
      for (const id of new Set([...bad, ...lost])) {
        const d = good.find((g) => g.characters.some((c) => c.id === id));
        if (d) from.set(id, d);
      }
      taken = [...from].map(([id, d]) => d.characters.find((c) => c.id === id)!);
      const heal = (cur: SaveData) => {
        const out = withCopies(cur, from);
        return validateData(out).length ? withoutJunk(out) : out;
      };
      next = heal(data);
      // K-260101-419: ghép vào bản đọc TRONG giao dịch ghi; thẻ khác đã chữa xong thì thôi.
      build = (cur) => (validateData(cur).length ? heal(cur) : undefined);
    }
    let restored = false;
    if (next && (taken.length || STORE_NAMES.some((s) => next![s].length !== data[s].length))) {
      try {
        // Ghi dấu TRƯỚC khi thay: đóng app giữa chừng thì không có bản khôi phục nào thiếu dấu.
        const at = this.now();
        for (const c of taken) {
          const prev = await this.autoRestored(c.id);
          // Dấu trước chưa đối chiếu: bản mới này có thể sinh ra từ bản khôi phục cũ, lấy số thấp hơn (thiếu số thì giữ thiếu).
          const before = !prev ? c.updatedAt : prev.from === undefined ? undefined : Math.min(prev.from, c.updatedAt);
          await this.storage.setMeta(restoredKey(c.id), { at, ...(before === undefined ? {} : { from: before }) });
        }
        await this.storage.rewrite(build);
        restored = true;
      } catch {
        // chưa ghi được: coi như chưa khôi phục, lần mở sau làm lại
      }
    }
    const done = new Set(restored ? taken.map((c) => c.id) : []);
    return { restored, unfixed: [...bad].filter((id) => !done.has(id)) };
  }

  listCharacters() {
    return this.storage.listCharacters();
  }

  async createCharacter(input: NewCharacterInput, opts: { starterKit?: boolean } = {}) {
    this.refuseTrial();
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
    this.refuseTrial();
    // Lệnh đang ghi dở (hay phiên mở lại trong lúc đó) mà ghi sau khi xoá thì nhân vật sống lại.
    await this.processor.exclusive([charId], () => this.storage.deleteCharacter(charId));
  }

  async openCharacter(charId: string) {
    if (this.trial?.character.id === charId) return this.trial;
    const v = await this.processor.open(charId);
    if (!v) throw new Error('Không tìm thấy nhân vật.');
    // PD-790: sách biến thể bé đã có đổi thành trang. Ghi hỏng thì sách còn nguyên, lần mở sau đổi tiếp.
    if (CLASS_KIT_LIVE && VARIANT_BOOKS.some((k) => (v.stacks.get(k)?.qty ?? 0) > 0))
      await this.dispatch({ type: 'skill.booksToPages', charId, requestId: newRequestId() });
    // Bản lưu cũ đã phình lịch sử bán thì gọn ngay khi mở. Ghi hỏng thì còn nguyên, lần mở sau dọn tiếp.
    const old = soldOverflow(v.sales, v.items.values());
    if (old.sales.size || old.items.size) await this.dispatch({ type: 'sales.trim', charId, requestId: newRequestId() });
    // Sổ phần thưởng của lượt đã đóng cũng dọn lúc mở (K-251231-964): đầu mỗi màn, trước khi có lượt mới.
    if (closedRunGrants(v.grants.values(), v.mazes.values()).length) await this.dispatch({ type: 'grants.trim', charId, requestId: newRequestId() });
    return v;
  }

  view(charId: string) {
    if (this.trial?.character.id === charId) return this.trial;
    return this.processor.view(charId);
  }

  async dispatch<R = unknown>(cmd: CommandInput): Promise<CommandOutcome<R>> {
    // Một cửa: thưởng, lưu lượt dở, dùng đồ, nhiệm vụ, thành tích, giờ chơi đều đi qua đây.
    if (this.trial) return { ok: false, error: { code: 'TRIAL', message: TRIAL } };
    const change = cmd.type === 'character.change' ? 1 : 0;
    this.heroChanges += change;
    const out = await this.processor.dispatch<R>(cmd).finally(() => (this.heroChanges -= change));
    if (out.ok) for (const event of out.events) this.emit({ type: 'domain', charId: cmd.charId, event });
    return out;
  }

  onEvent(listener: (e: ServiceEvent) => void) {
    return this.bus.on('e', listener);
  }

  private emit(e: ServiceEvent) {
    this.bus.emit('e', e);
  }

  async autoRestored(charId: string): Promise<RestoreMark | undefined> {
    const v = await this.storage.getMeta<RestoreMark | number>(restoredKey(charId));
    if (typeof v === 'object') return v;
    if (v !== undefined) return v ? { at: v } : undefined;
    return (await this.storage.getMeta<string[]>(AUTO_RESTORED))?.includes(charId) ? { at: 1 } : undefined;
  }

  async isAutoRestored(charId: string) {
    return !!(await this.autoRestored(charId));
  }

  async clearAutoRestored(charId: string) {
    if (this.trial) return;
    if (await this.isAutoRestored(charId)) await this.storage.setMeta(restoredKey(charId), 0);
  }

  private backupTail: Promise<unknown> = Promise.resolve();

  /** Các lượt sao lưu xếp hàng: hai lượt chồng nhau sẽ chọn cùng một chỗ ghi. Lượt lỗi không chặn lượt sau. */
  backupNow(): Promise<void> {
    const run = this.backupTail.then(() => this.writeBackupCopy());
    this.backupTail = run.catch(() => {});
    return run;
  }

  private async writeBackupCopy() {
    if (this.trial) return;
    const backups = await this.storage.readBackups();
    const newest = backups.sort((a, b) => b.at - a.at)[0];
    const slot = newest ? (newest.slot + 1) % BACKUP_SLOTS : 0;
    const at = Math.max(this.now(), (newest?.at ?? 0) + 1);
    let data = await this.storage.exportData();
    // Bản sao không qua kiểm thì `restoreFromBackup` bỏ qua: ghi nó chỉ đè mất bản tốt. Dữ liệu của bản mới hơn vẫn đi tiếp để kho tự đóng băng.
    if (validateData(data).length && ((await this.storage.getMeta<number>('saveVersion')) ?? 0) <= SAVE_VERSION) {
      const healed = withGoodCopies(data, backups);
      if (!healed) return;
      data = healed;
    }
    await this.storage.writeBackup({ slot, at, bundle: makeBundle(data, at) });
  }

  async exportSave() {
    return JSON.stringify(makeBundle(await this.storage.exportData(), this.now()));
  }

  async importSave(text: string) {
    this.refuseTrial();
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
    keepForward(data, await this.storage.listCharacters());
    const ids = [...(await this.storage.listCharacters()), ...data.characters].map((c) => c.id);
    await this.processor.exclusive([...new Set(ids)], () => this.storage.replaceAll(data));
    for (const c of data.characters) await this.clearAutoRestored(c.id); // phụ huynh cố ý nhập tệp: tệp là bản đúng (PD-791)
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
    mergeCharacterInto(current, b, { trustRest: validateData(current).length > 0 });
    return { id: b.character.id, name: b.character.name, replaces: current.characters.some((c) => c.id === b.character.id) };
  }

  /**
   * Nhập JSON nhân vật: cùng id → thay dữ liệu nhân vật đó, id mới → thêm nhân vật. Sao lưu trước khi ghi, ghi nguyên tử.
   * Đọc và ghi trong một giao dịch (K-260101-419): bé khác ghi gì trong lúc đó đều còn.
   * `unchangedFrom` (đồng bộ): bản của chính bé lúc quyết định kéo về; bé đã đổi từ đó thì không đè, ném lỗi để lượt sau chọn lại.
   */
  async importCharacter(text: string, { unchangedFrom }: { unchangedFrom?: object } = {}) {
    this.refuseTrial();
    const b = readCharacterBundle(parseJson(text));
    const id = b.character.id;
    const merge = (current: SaveData) => {
      // Dữ liệu trên máy đang hỏng (PD-797): chỉ kiểm bản nhập, không để bản ghi hỏng khác chặn việc lấy lại.
      const data = mergeCharacterInto(current, b, { trustRest: validateData(current).length > 0 });
      keepForward(data, current.characters);
      return data;
    };
    merge(await this.storage.exportData()); // bản nhập không qua kiểm thì dừng trước khi sao lưu
    await this.backupNow();
    const wasOpen = !!this.processor.view(id);
    try {
      const written = await this.processor.exclusive([id], () =>
        this.storage.rewrite((cur) => (unchangedFrom && !sameCharacter(cur, id, unchangedFrom) ? undefined : merge(cur))),
      );
      if (!written) throw new LocalChangedError();
    } finally {
      // Bé đang mở thì mở lại (kể cả khi không ghi được), không để màn đang chơi báo «chưa mở».
      if (wasOpen) await this.processor.open(id).catch(() => {});
    }
    // Xoá dấu SAU khi thay (phụ huynh nhập tệp, hoặc vừa kéo bản máy chủ về): đóng app giữa chừng thì dấu còn.
    await this.clearAutoRestored(id);
    return { id, name: b.character.name };
  }
}

/** Nhân vật trên máy còn đúng như bản `snapshot` (bản JSON của `exportCharacter`), không kể giờ xuất. */
function sameCharacter(data: SaveData, id: string, snapshot: object): boolean {
  if (!data.characters.some((c) => c.id === id)) return false; // đã bị xoá: không dựng lại
  return JSON.stringify(makeCharacterBundle(data, id, 0)) === JSON.stringify({ ...snapshot, exportedAt: 0 });
}

/** Nhân vật có dữ liệu riêng (phần được gửi đi, không kể sổ giao dịch) không qua kiểm. Bản ghi mồ côi không thuộc ai. */
function brokenIds(data: SaveData): string[] {
  return data.characters
    .filter((c) => {
      const own = <T extends { charId: string }>(list: T[]) => list.filter((x) => x.charId === c.id);
      const { items, stacks, grants, sales, shops, mazes } = data;
      return validateData({ characters: [c], items: own(items), stacks: own(stacks), ledger: [], grants: own(grants), sales: own(sales), shops: own(shops), mazes: own(mazes) }).length > 0;
    })
    .map((c) => c.id);
}

/**
 * Nhân vật hỏng giữ bản tốt gần nhất trong các bản sao, nhân vật lành vẫn được sao lưu bản mới.
 * null: không dựng được bản qua kiểm (không có bản tốt của nhân vật hỏng, hoặc hỏng ở bản ghi mồ côi) → giữ nguyên các bản sao.
 */
function withGoodCopies(data: SaveData, newestFirst: BackupRecord[]): SaveData | null {
  const bad = new Set(brokenIds(data));
  for (const b of newestFirst) {
    let good: SaveData;
    try {
      good = readBundle(b.bundle);
    } catch {
      continue;
    }
    if (validateData(good).length || [...bad].some((id) => !good.characters.some((c) => c.id === id))) continue;
    const next = withCopies(data, new Map([...bad].map((id) => [id, good])));
    return validateData(next).length ? null : next;
  }
  return null;
}

/** `data` với toàn bộ bản ghi của mỗi nhân vật trong `from` thay bằng bản ghi của nó trong bản sao tương ứng. */
function withCopies(data: SaveData, from: Map<string, SaveData>): SaveData {
  const owner = (s: StoreName, x: object) => (x as { id: string; charId: string })[s === 'characters' ? 'id' : 'charId'];
  return Object.fromEntries(STORE_NAMES.map((s) => [s, [...data[s].filter((x) => !from.has(owner(s, x))), ...[...from].flatMap(([id, d]) => d[s].filter((x) => owner(s, x) === id))]])) as unknown as SaveData;
}

/** Bỏ rác không thuộc nhân vật nào và dòng sổ giao dịch không đọc được (không ai mất gì). */
function withoutJunk(data: SaveData): SaveData {
  const have = new Set(data.characters.map((c) => c.id));
  const empty = Object.fromEntries(STORE_NAMES.map((s) => [s, []])) as unknown as SaveData;
  return Object.fromEntries(
    STORE_NAMES.map((s) => [s, s === 'characters' ? data[s] : s === 'ledger' ? data[s].filter((x) => !validateData({ ...empty, ledger: [x] }).length) : data[s].filter((x) => have.has((x as { charId: string }).charId))]),
  ) as unknown as SaveData;
}

/** Nhập / kéo bản cũ hơn đè lên: updatedAt của nhân vật vẫn đi tới (PD-795), để bản sao chụp trước đó không trông như mới hơn. */
function keepForward(next: SaveData, current: SaveData['characters']) {
  next.characters = next.characters.map((c) => {
    const old = current.find((x) => x.id === c.id)?.updatedAt;
    return typeof old === 'number' && old > c.updatedAt ? { ...c, updatedAt: old + 1 } : c;
  });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new SaveFormatError(`JSON không đọc được: ${e instanceof Error ? e.message : String(e)}`);
  }
}
