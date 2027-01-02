// Bộ xử lý lệnh dùng chung cho bản local và server sau này:
// chống trùng theo requestId → chạy handler thuần → ghi nguyên tử (thay đổi + sổ giao dịch) → cập nhật bộ nhớ.
import { TRY_AGAIN_TEXT } from '@/core/kidText';
import type { Content } from '@/content';
import { uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { getHandler } from '@/domain/commands/registry';
import type { BaseCommand, CharacterView, CommandError, DomainEvent } from '@/domain/commands/types';
import {
  type Change,
  type CharacterRecord,
  type GrantRecord,
  type ItemRecord,
  type LedgerRecord,
  type MazeRecord,
  type SaleRecord,
  type ShopRecord,
  type StackRecord,
} from '@/domain/records';
import type { LoadedCharacterState, StorageAdapter } from '@/storage/types';

export type CommandOutcome<R = unknown> =
  | { ok: true; value: R; events: DomainEvent[]; replayed: boolean }
  | { ok: false; error: CommandError };

class Session implements CharacterView {
  character: CharacterRecord;
  items = new Map<string, ItemRecord>();
  /** Khóa theo key vật phẩm (không gồm charId) để handler tra nhanh. */
  stacks = new Map<string, StackRecord>();
  grants = new Map<string, GrantRecord>();
  sales = new Map<string, SaleRecord>();
  shop: ShopRecord | undefined;
  /** Khóa theo mazeKey. */
  mazes = new Map<string, MazeRecord>();
  queue: Promise<unknown> = Promise.resolve();

  constructor(state: LoadedCharacterState) {
    this.character = state.character;
    for (const i of state.items) this.items.set(i.id, i);
    for (const s of state.stacks) this.stacks.set(s.key, s);
    for (const g of state.grants) this.grants.set(g.key, g);
    for (const s of state.sales ?? []) this.sales.set(s.id, s);
    this.shop = state.shops?.[0];
    for (const m of state.mazes ?? []) this.mazes.set(m.mazeKey, m);
  }

  apply(changes: readonly Change[]) {
    for (const ch of changes) {
      switch (ch.store) {
        case 'characters':
          if (ch.op === 'put') this.character = ch.value;
          break;
        case 'items':
          if (ch.op === 'put') this.items.set(ch.value.id, ch.value);
          else this.items.delete(ch.key);
          break;
        case 'stacks':
          if (ch.op === 'put') this.stacks.set(ch.value.key, ch.value);
          else this.stacks.delete(ch.key.slice(ch.key.indexOf('|') + 1));
          break;
        case 'grants':
          if (ch.op === 'put') this.grants.set(ch.value.key, ch.value);
          else this.grants.delete(ch.key.slice(ch.key.indexOf('|') + 1));
          break;
        case 'sales':
          if (ch.op === 'put') this.sales.set(ch.value.id, ch.value);
          else this.sales.delete(ch.key);
          break;
        case 'shops':
          this.shop = ch.op === 'put' ? ch.value : undefined;
          break;
        case 'mazes':
          if (ch.op === 'put') this.mazes.set(ch.value.mazeKey, ch.value);
          else this.mazes.delete(ch.key.slice(ch.key.indexOf('|') + 1));
          break;
        case 'ledger':
          break;
      }
    }
  }
}

export interface ProcessorOptions {
  allowDev: boolean;
  now?: () => number;
}

export class CommandProcessor {
  private sessions = new Map<string, Session>();
  /** Đang ghi đè dữ liệu của bé (`exclusive`): `open` đợi. */
  private held = new Map<string, Promise<unknown>>();
  private closes = new Map<string, number>();
  private now: () => number;

  constructor(
    private storage: StorageAdapter,
    private content: Content,
    private opts: ProcessorOptions,
  ) {
    this.now = opts.now ?? Date.now;
  }

  async open(charId: string): Promise<CharacterView | null> {
    for (;;) {
      for (let h; (h = this.held.get(charId)); ) await h;
      const existing = this.sessions.get(charId);
      if (existing) return existing;
      const closed = this.closes.get(charId);
      const state = await this.storage.loadCharacterState(charId);
      if (this.closes.get(charId) !== closed) continue; // bị đóng trong lúc đọc: bản vừa đọc có thể đã cũ
      if (!state) return null;
      const s = this.sessions.get(charId) ?? new Session(state);
      this.sessions.set(charId, s);
      return s;
    }
  }

  view(charId: string): CharacterView | undefined {
    return this.sessions.get(charId);
  }

  /** Đóng phiên; lời hứa xong khi lệnh đang chạy dở đã ghi xong. */
  close(charId: string): Promise<unknown> {
    const s = this.sessions.get(charId);
    this.sessions.delete(charId);
    this.closes.set(charId, (this.closes.get(charId) ?? 0) + 1);
    return s?.queue ?? Promise.resolve();
  }

  /**
   * Ghi đè / xoá dữ liệu của các bé: đóng phiên, đợi lệnh đang ghi dở, rồi mới chạy `op`. Trong lúc đó `open` đợi,
   * nên không ai giữ được phiên đọc từ dữ liệu cũ (K-260101-439). `op` không được gọi `open` cho chính các bé này.
   */
  exclusive<T>(charIds: string[], op: () => Promise<T>): Promise<T> {
    const waits = charIds.flatMap((id) => [this.held.get(id), this.close(id)]);
    const run = Promise.all(waits).then(op);
    const done: Promise<void> = run
      .catch(() => {})
      .then(() => {
        for (const id of charIds) if (this.held.get(id) === done) this.held.delete(id);
      });
    for (const id of charIds) this.held.set(id, done);
    return run;
  }

  /** Lệnh của cùng một nhân vật chạy tuần tự, kể cả khi bị gửi dồn dập. */
  dispatch<R = unknown>(cmd: BaseCommand): Promise<CommandOutcome<R>> {
    const s = this.sessions.get(cmd.charId);
    if (!s) return Promise.resolve({ ok: false, error: { code: 'NOT_OPEN', message: 'Nhân vật chưa được mở.' } });
    const run = s.queue.then(() => this.run<R>(s, cmd));
    s.queue = run.catch(() => {});
    return run;
  }

  private async run<R>(s: Session, cmd: BaseCommand): Promise<CommandOutcome<R>> {
    if (!cmd.requestId) return { ok: false, error: { code: 'BAD_REQUEST', message: 'Thiếu requestId.' } };
    const prior = await this.storage.findLedger(cmd.requestId);
    if (prior) {
      if (prior.charId !== cmd.charId) return { ok: false, error: { code: 'BAD_REQUEST', message: 'requestId đã dùng.' } };
      return { ok: true, value: prior.result as R, events: [], replayed: true };
    }
    const handler = getHandler(cmd.type);
    if (!handler) return { ok: false, error: { code: 'UNKNOWN_COMMAND', message: `Lệnh lạ: ${cmd.type}` } };

    const rng = new Rng(`${cmd.charId}:${cmd.requestId}`);
    const idRng = rng.fork('ids');
    const now = this.now();
    let out;
    try {
      out = handler(s, cmd, {
        content: this.content,
        rng,
        now,
        newId: () => uuidFrom(idRng),
        requestId: cmd.requestId,
        allowDev: this.opts.allowDev,
      });
    } catch (e) {
      console.error('Lệnh lỗi', cmd.type, e);
      return { ok: false, error: { code: 'INTERNAL', message: TRY_AGAIN_TEXT } };
    }
    if (!out.ok) return out;

    const ledger = this.buildLedger(s, cmd, out.ledgerType, out.changes, out.value, now);
    const changes: Change[] = [...out.changes, { store: 'ledger', op: 'put', value: ledger }];
    try {
      await this.storage.commit(changes);
    } catch (e) {
      // Không áp vào bộ nhớ → trạng thái vẫn khớp dữ liệu đã lưu.
      return { ok: false, error: { code: 'SAVE_FAILED', message: 'Không lưu được, hãy thử lại.' } };
    }
    s.apply(changes);
    return { ok: true, value: out.value as R, events: out.events, replayed: false };
  }

  private buildLedger(
    s: Session,
    cmd: BaseCommand,
    type: string,
    changes: readonly Change[],
    result: unknown,
    now: number,
  ): LedgerRecord {
    let goldAfter = s.character.gold;
    const itemsIn: string[] = [];
    const itemsOut: string[] = [];
    const stacksDelta: Record<string, number> = {};
    for (const ch of changes) {
      if (ch.store === 'characters' && ch.op === 'put') goldAfter = ch.value.gold;
      if (ch.store === 'items') {
        // Dọn món đã rời balo (SOLD) không ghi lại lần nữa; món đổi đi bị xoá ngay thì ghi «ra» ở đây.
        if (ch.op === 'delete') {
          if (s.items.get(ch.key)?.state === 'OWNED') itemsOut.push(ch.key);
        } else {
          // Món mới vào balo → itemsIn; đổi trạng thái OWNED↔SOLD → in/out. Món nhặt rồi tự bán ngay: cả in lẫn out.
          const before = s.items.get(ch.value.id);
          if (!before) {
            itemsIn.push(ch.value.id);
            if (ch.value.state !== 'OWNED') itemsOut.push(ch.value.id);
          } else if (before.state !== ch.value.state) (ch.value.state === 'OWNED' ? itemsIn : itemsOut).push(ch.value.id);
        }
      }
      if (ch.store === 'stacks' && ch.op === 'put') {
        stacksDelta[ch.value.key] = ch.value.qty - (s.stacks.get(ch.value.key)?.qty ?? 0);
      }
    }
    return {
      requestId: cmd.requestId,
      charId: cmd.charId,
      type,
      at: now,
      goldBefore: s.character.gold,
      goldAfter,
      itemsIn,
      itemsOut,
      stacksDelta,
      result: result === undefined ? null : structuredClone(result),
    };
  }
}

