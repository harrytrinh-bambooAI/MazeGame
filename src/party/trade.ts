// Điều phối đổi đồ bằng vàng giữa các bé (PD-477, INTERNET-PLAY §4.2/§4.4). Thuần TypeScript, không DOM/Phaser: mạng, đồng hồ và kho đồ
// đều truyền vào (test chạy bằng cổng giả). MỘT lớp chạy cả hai vai:
//   • chủ phòng (host) = điều phối: tOffer → tAns → (đếm 10 s) → tPrep → tReady → tDo → tDone | tStop. Host CHỈ điều phối, không chạm bản lưu bé khác.
//   • mỗi bé = người tham gia: dùng `TradeVault` (lệnh trade.prepare/commit/abort ở bản lưu của chính mình) khi nhận tPrep/tDo/tStop.
// Rớt mạng (§4.4): bé nối lại thấy giao dịch `prep` → tAsk cho host và cho bạn; host/bạn trả tDo hoặc tStop theo quyết định đã biết.
import type { Content } from '@/content';
import { checkItemWire, TRADE_MAX_GOLD, TRADE_MAX_ITEMS, TRADE_PREP_TTL_MS } from '@/domain/trade/trade';
import { newWindow, windowCancel, windowConfirm, windowGold, windowPut, windowSettle, windowTake, type TradeWindow, type WindowResult } from '@/domain/trade/window';
import { SOC_FLAG, type AppMsg, type ItemWire, type TradeSide } from '@/net/protocol';
import type { LanSession } from '@/net/session';

export const TRADE_ANSWER_MS = 30_000;
export const TRADE_COUNT_MS = 10_000;
export const TRADE_READY_MS = 10_000;
export const TRADE_DONE_MS = 30_000;

const TRADE_KINDS = ['tOffer', 'tAns', 'tPrep', 'tReady', 'tDo', 'tDone', 'tStop', 'tAsk', 'tPut', 'tTake', 'tGold', 'tLock', 'tCount', 'tBusy'];
type TradeMsg = Extract<AppMsg, { k: 'tOffer' | 'tAns' | 'tPrep' | 'tReady' | 'tDo' | 'tDone' | 'tStop' | 'tAsk' | 'tPut' | 'tTake' | 'tGold' | 'tLock' | 'tCount' | 'tBusy' }>;
type EditMsg = Extract<TradeMsg, { k: 'tPut' | 'tTake' | 'tGold' | 'tLock' }>;
const isTradeMsg = (d: AppMsg): d is TradeMsg => TRADE_KINDS.includes(d.k);

/** Khóa món trong cửa sổ: id mẫu + dấu băm ngắn của ItemWire (cùng một món → cùng khóa ở mọi máy). */
export function itemKey(w: ItemWire): string {
  const s = JSON.stringify(w);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return `${w.id}#${h.toString(36)}`.slice(0, 64);
}

/** Cổng ra thế giới ngoài (LanSession qua `tradePortFromSession`, hoặc giả trong test). */
/** Quyết định của chủ phòng cho một giao dịch (trả lời tAsk). */
export type Decision = { seats: [number, number]; d: 'do' | 'stop'; first?: number; firstDone?: boolean };

export interface TradePort {
  me(): number;
  host(): number;
  /** Mã phòng hiện tại (id giao dịch bắt đầu bằng `<mã phòng>-`). Không có = không phân biệt phòng cũ/mới. */
  roomCode?(): string;
  /** Đang ở sảnh (chưa đếm 3-2-1, chưa vào ván) hoặc màn kết quả sau ván. */
  canTrade(): boolean;
  /** Công tắc phụ huynh "Đổi đồ giữa bạn" ở MÁY CHỦ PHÒNG (TRD-01 M-10). */
  enabled(): boolean;
  present(seat: number): boolean;
  /** Máy mình còn nối với phòng (không có = luôn nối). Rớt thì giao dịch chưa `prep` bị huỷ ngay (BUG-041-16). */
  online?(): boolean;
  send(d: AppMsg, to: number | 'all'): void;
  newId(): string;
  /** Giờ tường (ms, Date.now) — để tính hạn 24 giờ của giao dịch dở. */
  wallNow(): number;
  after(ms: number, fn: () => void): () => void;
  /** K-260101-470: sổ quyết định của chủ phòng, sống theo PHIÊN: bộ đổi đồ dựng lại (làng ↔ sảnh) vẫn trả lời được tAsk. */
  ledger?: Map<string, Decision>;
  /** Gọi khi phòng đổi (người ra/vào, đổi host, đổi pha). Trả hàm huỷ. */
  onRoom(fn: () => void): () => void;
  onApp(fn: (from: number, d: AppMsg) => void): () => void;
}

/** Kho đồ của chính bé này: bọc lệnh domain `trade.*` (T1) và đọc `trades` trong bản lưu. */
export interface TradeVault {
  /** Đồ trên dây → id bản lưu của mình (OWNED, chưa mặc/khoá/giữ) hoặc null. */
  findItem(w: ItemWire): string | null;
  /** `canExpire`: bên đưa vàng (commit TRƯỚC) — chỉ bên này được tự hoàn khi quá 24 giờ (BUG-041-08). */
  prepare(a: { id: string; peer: string; give: { itemIds: string[]; gold: number }; get: TradeSide; canExpire?: boolean }): Promise<boolean | 'bagFull'>;
  commit(id: string): Promise<boolean>;
  abort(id: string): Promise<void>;
  /** Giao dịch đang `prep` trong bản lưu. */
  pending(): { id: string; peer: string; at: number; canExpire?: boolean }[];
  state(id: string): 'none' | 'prep' | 'done' | 'void';
}

/** Lý do dừng: `no` = ai đó ✖/hết giờ; `fail` = lỗi; `bagFull` = balo bên nhận đầy (TRD-02). */
export type TradeStopWhy = 'no' | 'fail' | 'bagFull';

export type TradeEvent =
  | { type: 'offer'; id: string; from: number; give: TradeSide; want: TradeSide }
  | { type: 'asked'; id: string; to: number }
  | { type: 'accepted'; id: string }
  | { type: 'window'; id: string; view: WindowView }
  | { type: 'count'; id: string; ms: number }
  | { type: 'done'; id: string }
  | { type: 'stopped'; id: string; why: TradeStopWhy }
  | { type: 'error'; id: string; code: string };

/** Bản nhìn cửa sổ cho UI: phần của mình / của bạn, ✔ khóa mỗi bên, đang đếm. Phát mỗi khi cửa sổ mở hoặc đổi (theo thứ tự host). */
export interface WindowView {
  mine: TradeSide;
  theirs: TradeSide;
  myLocked: boolean;
  theirLocked: boolean;
  counting: boolean;
}

export const emptySide = (): TradeSide => ({ items: [], gold: 0 });

/** Giao dịch còn `prep`: hỏi lại host/bạn mỗi chừng này (ms) cho tới khi có quyết định. */
export const TRADE_ASK_EVERY_MS = 5000;

/** Luật PD-480 cho một lời đề nghị: mỗi bên ≤ 20 món (ItemWire hợp lệ), vàng 0..999 999. Hai bên rỗng = yêu cầu mở cửa sổ giao dịch (SOC-3). Giá tự do. */
export function checkOffer(content: Content, give: TradeSide, want: TradeSide): boolean {
  for (const s of [give, want]) {
    if (s.items.length > TRADE_MAX_ITEMS || !Number.isInteger(s.gold) || s.gold < 0 || s.gold > TRADE_MAX_GOLD) return false;
    if (!s.items.every((w) => checkItemWire(content, w).ok)) return false;
  }
  return true;
}
const isEmptySide = (s: TradeSide) => s.items.length === 0 && s.gold === 0;

type Stage = 'asked' | 'confirm' | 'window' | 'count' | 'prep' | 'do' | 'closed';
interface Deal {
  id: string;
  a: number;
  b: number;
  give: TradeSide;
  want: TradeSide;
  stage: Stage;
  /** Chế độ cửa sổ (yêu cầu mở rỗng): máy trạng thái của host; bên 0 = a, bên 1 = b. */
  win?: TradeWindow;
  /** Số phiên cửa sổ (B-254): +1 mỗi tPut/tTake/tGold đã áp; tLock ✔ chỉ nhận khi mang đúng số này. */
  rev: number;
  ready: Map<number, boolean>;
  done: Set<number>;
  cancel: () => void;
}

interface Local {
  id: string;
  peer: number;
  mine: TradeSide;
  theirs: TradeSide;
  role: 'offerer' | 'target';
  stage: 'asked' | 'accepted' | 'count' | 'window' | 'prep' | 'closed';
  stopped: boolean;
  /** Chế độ cửa sổ: bản sao theo tin host phát; `meIdx` = bên của mình (0 = bên mời, 1 = bên được mời); `wires` = khóa → ItemWire hai bên đã đặt. */
  win?: TradeWindow;
  meIdx?: 0 | 1;
  wires?: Map<string, ItemWire>;
  /** Bản sao `rev` của host, tăng theo tin host phát. */
  rev: number;
}

export class TradeEngine {
  private deals = new Map<string, Deal>();
  /** Quyết định đã biết. `do`: `first` = bên được mời, commit TRƯỚC; bên kia chỉ được tDo sau khi `first` báo tDone (`firstDone`). */
  private decisions: Map<string, Decision>;
  private locals = new Map<string, Local>();
  /** Lời đề nghị mình vừa gửi, chưa có id (host chưa trả lời). */
  private pendingOffer: { to: number; give: TradeSide; want: TradeSide } | null = null;
  private fns = new Set<(e: TradeEvent) => void>();
  private offs: (() => void)[] = [];
  private asked = new Map<string, { key: string; at: number }>();
  private wasHost: boolean;
  private lastHost = -1;
  private lastCode: string | undefined;
  private closed = false;

  constructor(
    private port: TradePort,
    private vault: TradeVault,
    private content: Content,
  ) {
    this.decisions = port.ledger ?? new Map();
    this.wasHost = port.me() === port.host();
    this.lastHost = port.host();
    this.lastCode = port.roomCode?.();
    this.offs.push(port.onApp((from, d) => this.onMsg(from, d)));
    this.offs.push(port.onRoom(() => this.onRoom()));
    this.recover();
  }

  on(fn: (e: TradeEvent) => void): () => void {
    this.fns.add(fn);
    return () => this.fns.delete(fn);
  }
  private emit(e: TradeEvent) {
    for (const f of this.fns) f(e);
  }

  close() {
    this.closed = true;
    for (const o of this.offs) o();
    for (const d of this.deals.values()) {
      d.cancel();
      // Chưa phát tDo thì chưa ai được chốt → ghi «dừng» để hai bé đang giữ chỗ hỏi lại là được trả đồ.
      if (d.stage === 'prep') this.decisions.set(d.id, { seats: [d.a, d.b], d: 'stop' });
    }
    this.deals.clear();
  }

  /** Host báo cả phòng: công tắc của host + các chỗ đang giao dịch (chỉ gửi khi đổi, hoặc ≥ 3 s/lần để bạn mới vào biết). */
  announce(force = false) {
    if (this.closed || !this.isHost()) return;
    const seats = [...new Set([...this.deals.values()].filter((x) => x.stage !== 'closed').flatMap((x) => [x.a, x.b]))].sort();
    const off = !this.port.enabled();
    const key = `${off}|${seats.join(',')}`;
    const now = this.port.wallNow();
    if (!force && key === this.noteKey && now - this.noteAt < 3000) return;
    this.noteKey = key;
    this.noteAt = now;
    this.port.send({ k: 'tBusy', off, seats }, 'all');
  }

  /** Lý do nút 🔁 tới `seat` xám: 🔒 công tắc phụ huynh tắt (mình hoặc host), ⏳ bên kia đang có giao dịch mở; null = bấm được. */
  blockOf(seat: number): '🔒' | '⏳' | null {
    if (!this.port.enabled()) return '🔒';
    if (this.isHost()) return this.busySeat(seat) ? '⏳' : null;
    if (this.note?.off) return '🔒';
    return this.note?.seats.includes(seat) ? '⏳' : null;
  }

  /** UI nghe khi host báo đổi (nút 🔁 xám/sáng lại). */
  onNote(fn: () => void): () => void {
    this.noteFns.add(fn);
    return () => this.noteFns.delete(fn);
  }
  private noteFns = new Set<() => void>();
  private note: { off: boolean; seats: number[] } | null = null;
  private noteKey = '';
  private noteAt = -Infinity;

  private isHost() {
    return this.port.me() === this.port.host();
  }

  /** Gửi tới `to`; tới chính mình thì đưa thẳng vào bộ xử lý (không đi qua mạng). */
  private sendTo(to: number, d: TradeMsg, up = false) {
    if (to === this.port.me()) {
      void Promise.resolve().then(() => this.route(this.port.me(), d, up));
      return;
    }
    if (this.port.present(to)) this.port.send(d, to);
  }

  /** Bé → host (host cũng là bé thì đi thẳng, đánh dấu chiều "lên"). */
  private toHost(d: TradeMsg) {
    this.sendTo(this.port.host(), d, true);
  }

  // ───────────── API cho UI (người tham gia)

  /** Bé mở lời đề nghị cho bạn `to`. false nếu mình đang có giao dịch hoặc luật không cho. */
  offer(to: number, give: TradeSide, want: TradeSide): boolean {
    if (this.closed || this.pendingOffer || this.busyLocal() || to === this.port.me() || !checkOffer(this.content, give, want)) return false;
    this.pendingOffer = { to, give, want };
    this.toHost({ k: 'tOffer', to, give, want });
    return true;
  }

  /** Bạn được mời: ✔/✖. Bé mời: ✔ cuối sau khi bạn đã ✔. Trong lúc đếm ngược: ✖ (ok=false) = huỷ. */
  answer(id: string, ok: boolean) {
    const l = this.locals.get(id);
    if (!l || l.stage === 'closed' || l.stage === 'prep') return;
    this.toHost({ k: 'tAns', id, ok });
    if (!ok && !l.win) l.stage = 'closed'; // cửa sổ: host quyết (🚪 chỉ khi chưa ai khóa) rồi phát tStop
  }

  // Cửa sổ giao dịch (SOC-3): máy chỉ GỬI yêu cầu; cửa sổ đổi khi host phát lại (sự kiện `window`), nên mọi máy thấy cùng thứ tự.

  /** Bỏ một món (ItemWire) vào ô của mình. false nếu không có cửa sổ mở, mình đã khóa, món không còn trong balo (đang mặc / khóa / giữ), trùng hoặc đủ 20. */
  put(id: string, item: ItemWire): boolean {
    const l = this.winLocal(id);
    if (!l || !checkItemWire(this.content, item).ok || this.vault.findItem(item) === null || !windowPut(l.win!, l.meIdx!, itemKey(item), null).ok) return false;
    this.toHost({ k: 'tPut', id, item });
    return true;
  }
  /** Lấy món (theo `itemKey`) ra khỏi ô của mình. */
  take(id: string, key: string): boolean {
    const l = this.winLocal(id);
    if (!l || !windowTake(l.win!, l.meIdx!, key).ok) return false;
    this.toHost({ k: 'tTake', id, key });
    return true;
  }
  /** Đặt vàng của mình; `available` = vàng khả dụng (`character.gold`, không trừ escrowGold). */
  gold(id: string, gold: number, available: number): boolean {
    const l = this.winLocal(id);
    if (!l || !windowGold(l.win!, l.meIdx!, gold, available).ok) return false;
    this.toHost({ k: 'tGold', id, gold });
    return true;
  }
  /** ✔ khóa phần của mình (`on`) hoặc ✖ mở khóa / hủy đếm. Cửa sổ rỗng cả hai bên không khóa được. */
  lock(id: string, on: boolean): boolean {
    const l = this.winLocal(id);
    if (!l || !(on ? windowConfirm(l.win!, l.meIdx!) : windowCancel(l.win!, l.meIdx!)).ok) return false;
    this.toHost({ k: 'tLock', id, on, rev: l.rev });
    return true;
  }
  private winLocal(id: string): Local | undefined {
    const l = this.locals.get(id);
    return !this.closed && l?.win && l.stage === 'window' ? l : undefined;
  }

  private busyLocal() {
    return [...this.locals.values()].some((l) => l.stage !== 'closed');
  }

  // ───────────── định tuyến

  private onMsg(from: number, d: AppMsg) {
    if (this.closed || !isTradeMsg(d)) return;
    this.route(from, d, this.isHost());
  }

  /** `up` = tin đi từ người tham gia lên host (qua mạng: tới máy host thì là "lên"; tới máy khác thì là từ host "xuống"). */
  private route(from: number, d: TradeMsg, up: boolean) {
    switch (d.k) {
      case 'tOffer':
        if (d.id === undefined) return up ? this.hostOffer(from, d) : undefined;
        return from === this.port.host() ? this.gotOffer(d) : undefined;
      case 'tAns':
        if (up) return this.hostAns(from, d.id, d.ok);
        return from === this.port.host() ? this.gotAns(d.id) : undefined;
      case 'tReady':
        return up && this.isHost() ? this.hostReady(from, d.id, d.ok, d.why) : undefined;
      case 'tDone':
        return up && this.isHost() ? this.hostDone(from, d.id) : undefined;
      case 'tPrep':
        return from === this.port.host() ? void this.gotPrep(d.id) : undefined;
      case 'tDo':
        return this.gotDo(from, d.id);
      case 'tStop':
        return this.gotStop(from, d.id, d.why);
      case 'tPut':
      case 'tTake':
      case 'tGold':
      case 'tLock':
        if (up) return this.isHost() ? this.hostEdit(from, d) : undefined;
        return from === this.port.host() ? this.gotEdit(d) : undefined;
      case 'tBusy':
        if (up || from !== this.port.host() || this.isHost()) return;
        this.note = { off: d.off, seats: d.seats };
        return void this.noteFns.forEach((f) => f());
      case 'tCount':
        return from === this.port.host() && !up ? this.gotCount(d.id, d.ms) : undefined;
      case 'tAsk':
        if (up && this.isHost()) this.hostAsk(from, d.id);
        return up && from === this.port.me() ? undefined : this.peerAsk(from, d.id);
    }
  }

  // ───────────── host: điều phối

  private busySeat(seat: number) {
    return [...this.deals.values()].some((x) => x.stage !== 'closed' && (x.a === seat || x.b === seat));
  }

  private hostOffer(a: number, d: Extract<TradeMsg, { k: 'tOffer' }>) {
    if (!this.isHost()) return;
    const b = d.to;
    // Mời chéo cùng lúc (cửa sổ rỗng): giữ lời đến host trước, lời kia coi như ✔ của bên được mời → đúng một cửa sổ.
    if (b !== undefined && isEmptySide(d.give) && isEmptySide(d.want)) {
      const cross = [...this.deals.values()].find((x) => x.stage === 'asked' && x.win && x.a === b && x.b === a);
      if (cross) return this.hostAns(a, cross.id, true);
    }
    const bad =
      b === undefined ||
      b === a ||
      !this.port.enabled() ||
      !this.port.canTrade() ||
      !this.port.present(a) ||
      !this.port.present(b) ||
      this.busySeat(a) ||
      this.busySeat(b) ||
      !checkOffer(this.content, d.give, d.want);
    if (bad || b === undefined) return this.sendTo(a, { k: 'tStop', id: this.port.newId(), why: 'no' });
    const id = this.port.newId();
    const deal: Deal = { id, a, b, give: d.give, want: d.want, stage: 'asked', rev: 0, ready: new Map(), done: new Set(), cancel: () => {} };
    if (isEmptySide(d.give) && isEmptySide(d.want)) deal.win = newWindow();
    this.deals.set(id, deal);
    this.announce();
    this.arm(deal, TRADE_ANSWER_MS, () => this.stop(deal, 'no'));
    this.sendTo(b, { k: 'tOffer', id, from: a, to: b, give: d.give, want: d.want });
    this.sendTo(a, { k: 'tOffer', id, from: a, to: b, give: d.give, want: d.want });
  }

  private arm(deal: Deal, ms: number, fn: () => void) {
    deal.cancel();
    deal.cancel = this.port.after(ms, () => {
      if (!this.closed && deal.stage !== 'closed') fn();
    });
  }

  private both(deal: Deal, d: TradeMsg) {
    this.sendTo(deal.a, d);
    this.sendTo(deal.b, d);
  }

  private hostAns(from: number, id: string, ok: boolean) {
    const deal = this.deals.get(id);
    if (!deal || (from !== deal.a && from !== deal.b)) return;
    if (!ok) {
      // Cửa sổ đã mở: 🚪 đóng chỉ khi chưa ai khóa; đã khóa / đang đếm thì hủy bằng tLock off (mở khóa), không đóng.
      if (deal.win && deal.stage !== 'asked' && (deal.win.counting || deal.win.sides.some((x) => x.locked))) return;
      return this.stop(deal, 'no'); // ✖ ở bất kỳ bước nào trước khi chốt
    }
    if (deal.win && deal.stage === 'asked' && from === deal.b) {
      deal.stage = 'window'; // mở cửa sổ rỗng trên cả hai máy; không hẹn giờ (đóng bằng 🚪, rớt mạng, rời sảnh)
      deal.cancel();
      return this.both(deal, { k: 'tAns', id, ok: true });
    }
    if (deal.win) return;
    if (deal.stage === 'asked' && from === deal.b) {
      deal.stage = 'confirm';
      this.arm(deal, TRADE_ANSWER_MS, () => this.stop(deal, 'no'));
      this.sendTo(deal.a, { k: 'tAns', id, ok: true });
    } else if (deal.stage === 'confirm' && from === deal.a) {
      deal.stage = 'count';
      this.arm(deal, TRADE_COUNT_MS, () => this.startPrep(deal));
      this.both(deal, { k: 'tAns', id, ok: true });
    }
  }

  /** Tin sửa cửa sổ từ bé `from`: host áp bằng đúng hàm thuần, thành công thì phát lại CẢ HAI bên kèm `from`; không hợp lệ (vd đã khóa) thì bỏ im. Cả hai khóa → đếm 10 s MỘT lần. */
  private hostEdit(from: number, d: EditMsg) {
    const deal = this.deals.get(d.id);
    const w = deal?.win;
    if (!deal || !w || (deal.stage !== 'window' && deal.stage !== 'count') || (from !== deal.a && from !== deal.b)) return;
    const i = from === deal.a ? 0 : 1;
    if (d.k === 'tLock' && d.on && d.rev !== deal.rev) return this.sendTo(from, { k: 'tLock', id: d.id, from, on: false, rev: deal.rev }); // bên kia vừa sửa: ✔ cũ bị từ chối, phát lại để UI bỏ ✔ (B-254)
    let r: WindowResult;
    if (d.k === 'tPut') {
      if (!checkItemWire(this.content, d.item).ok) return this.stop(deal, 'fail'); // ItemWire sai (AC-SOC-4-12)
      r = windowPut(w, i, itemKey(d.item), null);
    } else if (d.k === 'tTake') r = windowTake(w, i, d.key);
    else if (d.k === 'tGold') r = windowGold(w, i, d.gold, TRADE_MAX_GOLD); // vàng khả dụng do máy bé kiểm; thiếu thật thì prepare báo NO_GOLD → hủy
    else r = d.on ? windowConfirm(w, i) : windowCancel(w, i);
    if (!r.ok || r.w === w) return;
    deal.win = r.w;
    if (d.k !== 'tLock') deal.rev++;
    this.both(deal, { ...d, from });
    if (r.w.counting && !w.counting) {
      deal.stage = 'count';
      this.arm(deal, TRADE_COUNT_MS, () => this.startPrep(deal));
      this.both(deal, { k: 'tCount', id: deal.id, ms: TRADE_COUNT_MS });
    } else if (w.counting && !r.w.counting) {
      deal.stage = 'window'; // ✖ trong đếm: dừng đếm, cả hai mở khóa
      deal.cancel();
    }
  }

  private startPrep(deal: Deal) {
    if (deal.win && !windowSettle(deal.win)) return;
    if (!this.port.enabled() || !this.port.canTrade() || !this.port.present(deal.a) || !this.port.present(deal.b)) return this.stop(deal, 'no');
    deal.stage = 'prep';
    this.arm(deal, TRADE_READY_MS, () => this.stop(deal, 'fail'));
    // K-260101-156: bên được mời (commit trước) giữ chỗ TRƯỚC, xong mới tới bên mời → bé mời không bao giờ bị giữ đồ khi bạn chưa có sổ
    // (bạn không có sổ thì không ai biết đường trả: đồ kẹt mãi). Bé được mời giữ một mình thì tự hoàn sau 24 giờ.
    this.sendTo(deal.b, { k: 'tPrep', id: deal.id });
  }

  private hostReady(from: number, id: string, ok: boolean, why?: 'bagFull') {
    const deal = this.deals.get(id);
    if (!deal || deal.stage !== 'prep' || (from !== deal.a && from !== deal.b)) return;
    if (!ok) return this.stop(deal, why === 'bagFull' ? 'bagFull' : 'fail');
    deal.ready.set(from, true);
    if (from === deal.b && !deal.ready.has(deal.a)) return this.sendTo(deal.a, { k: 'tPrep', id: deal.id });
    if (deal.ready.size < 2) return;
    deal.stage = 'do';
    // BUG-041-08: hai pha thật. tDo tới bên được mời (commit TRƯỚC); bên kia chỉ nhận tDo khi bên đó đã commit xong (tDone). Nhờ vậy không bao giờ có
    // bên bán đã chốt mà bên mua còn treo vàng rồi hoàn khi hết hạn (nhân đôi).
    const first = deal.b; // PD-480: bên được mời commit TRƯỚC (cố định, vì cả hai bên đều có thể đưa vàng + đồ)
    this.decisions.set(id, { seats: [deal.a, deal.b], d: 'do', first, firstDone: false });
    this.arm(deal, TRADE_DONE_MS, () => this.finish(deal));
    this.sendTo(first, { k: 'tDo', id });
  }

  private hostDone(from: number, id: string) {
    const dec = this.decisions.get(id);
    if (dec?.d === 'do' && dec.first === from && !dec.firstDone) {
      // Kể cả khi deal đã đóng vì quá giờ: bên đầu đã commit thì bên kia PHẢI được phép commit.
      dec.firstDone = true;
      this.sendTo(dec.seats[0] === from ? dec.seats[1] : dec.seats[0], { k: 'tDo', id });
    }
    const deal = this.deals.get(id);
    if (!deal || deal.stage !== 'do' || (from !== deal.a && from !== deal.b)) return;
    deal.done.add(from);
    if (deal.done.size === 2) this.finish(deal);
  }

  private finish(deal: Deal) {
    deal.cancel();
    deal.stage = 'closed';
    this.deals.delete(deal.id);
    this.announce(); // quyết định vẫn nhớ ở `decisions` để trả lời tAsk
  }

  /** Dừng (chỉ khi chưa chốt `do`): nhớ quyết định, báo cả hai, giải phóng hai bé. */
  private stop(deal: Deal, why: TradeStopWhy) {
    if (deal.stage === 'do' || deal.stage === 'closed') return;
    this.decisions.set(deal.id, { seats: [deal.a, deal.b], d: 'stop' });
    this.both(deal, { k: 'tStop', id: deal.id, why });
    this.finish(deal);
  }

  private hostAsk(from: number, id: string) {
    const dec = this.decisions.get(id);
    if (!dec || !dec.seats.includes(from)) return;
    if (dec.d === 'stop') return this.sendTo(from, { k: 'tStop', id, why: 'fail' });
    if (dec.first === from || dec.firstDone) this.sendTo(from, { k: 'tDo', id }); // bên sau chỉ khi bên đầu đã commit
  }

  /** Phòng đổi: công tắc tắt / rời sảnh / bé rời → dừng giao dịch chưa chốt; mất quyền chủ phòng → bỏ sổ điều phối. */
  private onRoom() {
    if (this.closed) return;
    const host = this.isHost();
    if (this.wasHost && !host) {
      for (const d of this.deals.values()) d.cancel();
      this.deals.clear();
    }
    this.wasHost = host;
    if (host) this.announce();
    else if (this.lastHost !== this.port.host()) this.note = null;
    // BUG-041-08: sang PHÒNG MỚI (mã khác) thì sổ quyết định của phòng cũ không còn hiệu lực (không ai còn phát tDo cho id cũ).
    const code = this.port.roomCode?.();
    if (code !== this.lastCode) {
      this.lastCode = code;
      for (const d of this.deals.values()) d.cancel();
      this.deals.clear();
      this.decisions.clear();
    }
    // BUG-041-16: máy mình rớt khỏi phòng → host đã huỷ giao dịch chưa `prep` (bạn vắng) nhưng tin tStop không tới được mình: tự huỷ để
    // màn đếm không treo và nhận được lời mời mới. Đã `prep` thì giữ (chờ tDo/tStop qua tAsk).
    if (this.port.online && !this.port.online()) this.dropPrePrep();
    // BUG-041-13: chủ phòng (người điều phối) rớt/đổi khi giao dịch chưa vào `prep` → huỷ ngay (chưa giữ gì), không treo tới khi relay đóng phòng.
    if (!host) {
      const hostGone = !this.port.present(this.port.host());
      const hostChanged = this.lastHost !== -1 && this.lastHost !== this.port.host();
      if (hostGone || hostChanged) {
        for (const l of this.locals.values()) if (l.stage !== 'closed' && l.stage !== 'prep') this.close1(l, 'fail');
        if (this.pendingOffer) {
          this.pendingOffer = null;
          this.emit({ type: 'stopped', id: '', why: 'fail' });
        }
      }
    }
    this.lastHost = this.port.host();
    if (host) {
      for (const d of [...this.deals.values()]) {
        if (d.stage === 'do' || d.stage === 'closed') continue;
        if (!this.port.enabled() || !this.port.canTrade()) this.stop(d, 'no');
        else if (!this.port.present(d.a) || !this.port.present(d.b)) this.stop(d, 'fail');
      }
    }
    this.recover();
  }

  // ───────────── người tham gia

  private gotOffer(d: Extract<TradeMsg, { k: 'tOffer' }>) {
    const id = d.id!;
    const me = this.port.me();
    if (d.from === me) {
      // Echo của host: lời mình đã được nhận, có id.
      const p = this.pendingOffer;
      if (!p || d.to === undefined) return;
      this.pendingOffer = null;
      this.locals.set(id, { id, peer: p.to, mine: p.give, theirs: p.want, role: 'offerer', stage: 'asked', stopped: false, rev: 0, ...this.winInit(p.give, p.want, 0) });
      return this.emit({ type: 'asked', id, to: p.to });
    }
    if (this.pendingOffer?.to === d.from) this.pendingOffer = null; // mời chéo: lời của mình được host coi là ✔ lời của bạn
    // Host chỉ gửi tOffer khi nó không còn giao dịch nào của mình → mọi giao dịch chưa `prep` còn sót ở máy mình là cũ (mất tStop): dọn trước.
    for (const l of this.locals.values()) if (l.stage !== 'closed' && l.stage !== 'prep') this.close1(l, 'fail');
    if (d.from === undefined || this.busyLocal() || !checkOffer(this.content, d.give, d.want)) {
      return this.toHost({ k: 'tAns', id, ok: false });
    }
    this.locals.set(id, { id, peer: d.from, mine: d.want, theirs: d.give, role: 'target', stage: 'asked', stopped: false, rev: 0, ...this.winInit(d.give, d.want, 1) });
    this.emit({ type: 'offer', id, from: d.from, give: d.give, want: d.want });
  }

  private winInit(a: TradeSide, b: TradeSide, meIdx: 0 | 1): Pick<Local, 'win' | 'meIdx' | 'wires'> {
    return isEmptySide(a) && isEmptySide(b) ? { win: newWindow(), meIdx, wires: new Map() } : {};
  }

  private view(l: Local): WindowView {
    const side = (i: 0 | 1): TradeSide => ({ items: l.win!.sides[i].items.map((k) => l.wires!.get(k)!).filter(Boolean), gold: l.win!.sides[i].gold });
    const me = l.meIdx!;
    const you: 0 | 1 = me === 0 ? 1 : 0;
    return { mine: side(me), theirs: side(you), myLocked: l.win!.sides[me].locked, theirLocked: l.win!.sides[you].locked, counting: l.win!.counting };
  }

  /** Tin sửa do host phát (đã sắp thứ tự): áp bằng cùng hàm thuần như host rồi báo UI. Món sai dạng thì bỏ. */
  private gotEdit(d: EditMsg) {
    const l = this.locals.get(d.id);
    if (!l?.win || l.stage !== 'window' || d.from === undefined) return;
    const me = l.meIdx!;
    const i: 0 | 1 | -1 = d.from === this.port.me() ? me : d.from === l.peer ? (me === 0 ? 1 : 0) : -1;
    if (i === -1) return;
    let r: WindowResult;
    if (d.k === 'tPut') {
      if (!checkItemWire(this.content, d.item).ok) return;
      const key = itemKey(d.item);
      r = windowPut(l.win, i, key, null);
      if (r.ok) l.wires!.set(key, d.item);
    } else if (d.k === 'tTake') r = windowTake(l.win, i, d.key);
    else if (d.k === 'tGold') r = windowGold(l.win, i, d.gold, TRADE_MAX_GOLD);
    else r = d.on ? windowConfirm(l.win, i) : windowCancel(l.win, i);
    if (r.ok && d.k !== 'tLock') l.rev++;
    if (!r.ok || (r.w === l.win && !(d.k === 'tLock' && !d.on))) return; // ✖ luôn báo lại UI (kể cả khi host từ chối ✔)
    l.win = r.w;
    this.emit({ type: 'window', id: l.id, view: this.view(l) });
  }

  private gotCount(id: string, ms: number) {
    const l = this.locals.get(id);
    if (l?.win && l.stage === 'window' && l.win.counting) this.emit({ type: 'count', id, ms });
  }

  /** tAns từ host: ✔ của bạn (cho bé mời: cần xác nhận cuối) hoặc "hai bên đã ✔, đang đếm ngược". */
  private gotAns(id: string) {
    const l = this.locals.get(id);
    if (!l || l.stage === 'closed') return;
    if (l.win) {
      if (l.stage !== 'asked') return;
      l.stage = 'window'; // bên được mời ✔ → mở cửa sổ rỗng cả hai máy
      return this.emit({ type: 'window', id, view: this.view(l) });
    }
    if (l.role === 'offerer' && l.stage === 'asked') {
      l.stage = 'accepted';
      return this.emit({ type: 'accepted', id });
    }
    if (l.stage === 'accepted' || (l.role === 'target' && l.stage === 'asked')) {
      l.stage = 'count';
      this.emit({ type: 'count', id, ms: TRADE_COUNT_MS });
    }
  }

  private async gotPrep(id: string) {
    const l = this.locals.get(id);
    if (!l || l.stage === 'closed' || l.stage === 'prep') return;
    l.stage = 'prep';
    if (l.win) {
      const v = this.view(l);
      const full = (i: 0 | 1) => l.win!.sides[i].items.length;
      const me = l.meIdx!;
      if (v.mine.items.length !== full(me) || v.theirs.items.length !== full(me === 0 ? 1 : 0)) return this.toHost({ k: 'tReady', id, ok: false }), this.close1(l, 'fail');
      l.mine = v.mine;
      l.theirs = v.theirs;
    }
    const ids = l.mine.items.map((w) => this.vault.findItem(w));
    let res: boolean | 'bagFull' = false;
    if (ids.every((x): x is string => x !== null)) {
      try {
        res = await this.vault.prepare({ id, peer: String(l.peer), give: { itemIds: ids, gold: l.mine.gold }, get: l.theirs, canExpire: l.role === 'target' });
      } catch {
        res = false;
      }
    }
    const ok = res === true;
    if (l.stopped) {
      if (ok) await this.vault.abort(id);
      return;
    }
    this.toHost(res === 'bagFull' ? { k: 'tReady', id, ok: false, why: 'bagFull' } : { k: 'tReady', id, ok });
    if (!ok) this.close1(l, res === 'bagFull' ? 'bagFull' : 'fail');
  }

  /** tDo: từ host, hoặc từ bạn trả lời tAsk (chỉ nhận cho giao dịch `prep` đúng bạn). */
  private gotDo(from: number, id: string) {
    if (!this.trusted(from, id)) return;
    void this.vault.commit(id).then(
      (ok) => {
        const l = this.locals.get(id);
        if (l) l.stage = 'closed';
        if (!ok) return this.emit({ type: 'error', id, code: 'COMMIT' });
        this.toHost({ k: 'tDone', id });
        this.emit({ type: 'done', id });
      },
      () => this.emit({ type: 'error', id, code: 'COMMIT' }),
    );
  }

  private gotStop(from: number, id: string, why: TradeStopWhy) {
    const l = this.locals.get(id);
    if (!l) {
      if (this.pendingOffer && from === this.port.host() && this.vault.state(id) === 'none') {
        this.pendingOffer = null; // host từ chối lời đề nghị chưa có id
        this.emit({ type: 'stopped', id, why });
      } else if (this.vault.state(id) === 'prep' && this.trusted(from, id)) void this.vault.abort(id); // sau nối lại, không còn bộ nhớ ván
      return;
    }
    if (from !== this.port.host() && !this.trusted(from, id)) return;
    if (!l.stopped) this.close1(l, why);
    if (this.vault.state(id) === 'prep') void this.vault.abort(id);
  }

  private dropPrePrep() {
    for (const l of this.locals.values()) if (l.stage !== 'closed' && l.stage !== 'prep') this.close1(l, 'fail');
    if (this.pendingOffer) {
      this.pendingOffer = null;
      this.emit({ type: 'stopped', id: '', why: 'fail' });
    }
  }

  private close1(l: Local, why: TradeStopWhy) {
    l.stage = 'closed';
    l.stopped = true;
    this.emit({ type: 'stopped', id: l.id, why });
  }

  /** Tin quyết định hợp lệ: host (giao dịch mình biết hoặc đang `prep`) hoặc bạn của giao dịch `prep`. */
  private trusted(from: number, id: string): boolean {
    if (this.locals.has(id) && from === this.port.host()) return true;
    const p = this.vault.pending().find((x) => x.id === id);
    if (!p) return false;
    return from === this.port.host() || p.peer === String(from);
  }

  /** Bạn hỏi tAsk: mình đã `done` → tDo (bằng chứng quyết định "làm"); đã `void` → tStop; còn `prep` thì chưa biết. */
  private peerAsk(from: number, id: string) {
    const s = this.vault.state(id);
    if (s === 'done') this.sendTo(from, { k: 'tDo', id });
    else if (s === 'void') this.sendTo(from, { k: 'tStop', id, why: 'fail' });
    else if (s === 'prep' && this.foreign(id) && this.vault.pending().some((x) => x.id === id && x.peer === String(from))) {
      // BUG-041-08: gặp lại bạn ở PHÒNG MỚI, cả hai cùng còn `prep` → chưa ai commit (bên sau chỉ commit khi bên đầu báo tDone; bên đầu chỉ
      // commit khi có tDo của chủ phòng cũ hoặc của bạn — cả hai đều không còn) → hoàn trả cả hai, an toàn, không nhân đôi/mất.
      this.sendTo(from, { k: 'tStop', id, why: 'fail' });
      void this.vault.abort(id);
      const l = this.locals.get(id);
      if (l && !l.stopped) this.close1(l, 'fail');
    }
  }

  /** Giao dịch tạo ở phòng khác (mã phòng khác phòng hiện tại): chủ phòng cũ đã đóng. */
  private foreign(id: string): boolean {
    const code = this.port.roomCode?.();
    return code !== undefined && !id.startsWith(`${code}-`);
  }

  // ───────────── rớt mạng: phục hồi

  /** Gọi khi vào lại phòng / đổi host / mở app: mỗi giao dịch `prep` trong bản lưu → hỏi host và bạn; quá 24 giờ → huỷ. */
  recover() {
    if (this.closed) return;
    for (const p of this.vault.pending()) {
      if (this.deals.has(p.id)) continue; // host đang điều phối: tự quyết
      // BUG-041-08: bé đang `prep` mà mất tin tDo/tStop thì vẫn phải hỏi lại khi nối lại (khoá `asked` chặn hỏi lặp)
      // Quá 24 giờ: CHỈ bên đưa vàng (commit trước) được tự hoàn — bên kia chưa thể đã commit. Bên sau và save cũ (không có cờ) giữ chỗ chờ
      // gặp lại bạn (tAsk → tDo | tStop): hoàn mù có thể nhân đôi vàng/món.
      if (p.canExpire && this.port.wallNow() - p.at > TRADE_PREP_TTL_MS) {
        void this.vault.abort(p.id);
        continue;
      }
      const peer = Number(p.peer);
      // Hỏi lại khi đổi host/bạn có mặt, và định kỳ (5 s) nếu vẫn `prep`: sau nối lại các khoá đó có thể không đổi (BUG-041-08).
      const key = `${this.port.host()}:${this.port.present(peer)}`;
      const now = this.port.wallNow();
      const prev = this.asked.get(p.id);
      if (prev && prev.key === key && now - prev.at < TRADE_ASK_EVERY_MS) continue;
      this.asked.set(p.id, { key, at: now });
      if (this.isHost()) this.hostAsk(this.port.me(), p.id);
      else this.toHost({ k: 'tAsk', id: p.id });
      if (Number.isInteger(peer) && peer !== this.port.host()) this.sendTo(peer, { k: 'tAsk', id: p.id });
    }
  }
}

const LEDGERS = new WeakMap<object, Map<string, Decision>>();

/** Cổng thật từ phiên chơi chung: tin đi qua `sendApp`/`onApp`, phòng đổi qua `subscribe`. `extra` = nối thêm điều kiện của UI (công tắc phụ huynh, đang đếm 3-2-1). */
export function tradePortFromSession(
  s: Pick<LanSession, 'room' | 'sendApp' | 'onApp' | 'subscribe' | 'connState'>,
  extra: { enabled: () => boolean; canTrade?: () => boolean; village?: () => boolean; rand?: () => number } = { enabled: () => true },
): TradePort {
  let n = 0;
  const rand = extra.rand ?? Math.random;
  const ledger = LEDGERS.get(s) ?? new Map<string, Decision>();
  LEDGERS.set(s, ledger);
  return {
    ledger,
    me: () => s.room.me,
    host: () => s.room.host,
    roomCode: () => s.room.code ?? 'room',
    // Giao dịch mới (bên được mời commit trước) chỉ an toàn khi MỌI bạn trong phòng là v6 (cờ `soc` trong `f`): phòng lẫn máy v4/v5 thì chặn, tránh nhân đôi đồ/vàng.
    canTrade: () => (s.room.phase === 'lobby' || (s.room.phase === 'started' && !!extra.village?.())) && s.room.members.every((m) => m.seat === s.room.me || !!m.f?.includes(SOC_FLAG)) && (extra.canTrade?.() ?? true),
    enabled: extra.enabled,
    present: (seat) => s.room.members.some((m) => m.seat === seat && !m.away),
    online: () => s.connState === 'open',
    send: (d, to) => void s.sendApp(d, to),
    newId: () => `${s.room.code ?? 'room'}-${++n}-${Math.floor(rand() * 36 ** 6).toString(36).padStart(6, '0')}`.slice(0, 40),
    wallNow: () => Date.now(),
    after: (ms, fn) => {
      const t = setTimeout(fn, ms);
      return () => clearTimeout(t);
    },
    onRoom: (fn) => s.subscribe(fn),
    onApp: (fn) => s.onApp(fn),
  };
}
