// T2 · điều phối đổi đồ ở host + phục hồi tAsk (INTERNET-PLAY §4.2/§4.4). Mạng và đồng hồ giả; kho đồ giả mô hình đúng ngữ nghĩa
// prepare/commit/abort của lệnh domain (đã kiểm thật ở src/services/local/trade.test.ts).
import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { buyPrice, getTemplate, rollItemSpec } from '@/domain/items/items';
import { itemToWire } from '@/domain/trade/trade';
import type { AppMsg, ItemWire, TradeSide } from '@/net/protocol';
import { checkOffer, itemKey, TRADE_ANSWER_MS, TRADE_COUNT_MS, TRADE_DONE_MS, TRADE_READY_MS, TradeEngine, type TradeEvent, type TradePort, type TradeVault } from './trade';

const content = getContent();
const spec = rollItemSpec(content, new Rng('t2'), { template: getTemplate(content, 'forest_helmet'), level: 5, rarity: 'rare', forClass: 'guardian' });
const wire: ItemWire = itemToWire({ ...spec, sparkle: false });
const price = Math.max(5, Math.ceil((buyPrice(content, spec) * 0.2 - 1e-9) / 5) * 5); // giá mẫu: 20% giá shop (số cũ của bậc 1)
const ITEM: TradeSide = { items: [wire], gold: 0 };
const GOLD: TradeSide = { items: [], gold: price };

const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};

class Net {
  host = 0;
  phase: 'lobby' | 'started' = 'lobby';
  /** Trong phòng có máy v4 (không cờ `f`): cổng thật `tradePortFromSession` trả canTrade=false cho MỌI máy. */
  legacy = false;
  on = true;
  online = new Set<number>([0, 1, 2]);
  wall = 1_000_000;
  clock = 0;
  timers: { at: number; fn: () => void; dead: boolean }[] = [];
  apps = new Map<number, Set<(from: number, d: AppMsg) => void>>();
  rooms = new Map<number, Set<() => void>>();
  log: { from: number; to: number; k: string }[] = [];
  ids = 0;
  code = 'R';
  /** Trả true = tin bị rớt (mô phỏng mất mạng đúng lúc đó). */
  intercept: ((from: number, to: number, k: string) => boolean) | null = null;
  private ledgers = new Map<number, NonNullable<TradePort['ledger']>>();
  private ledger(me: number) {
    const l = this.ledgers.get(me) ?? new Map();
    this.ledgers.set(me, l);
    return l;
  }
  port(me: number): TradePort {
    return {
      me: () => me,
      host: () => this.host,
      canTrade: () => this.phase === 'lobby' && !this.legacy,
      enabled: () => this.on,
      present: (s) => this.online.has(s),
      online: () => this.online.has(me),
      send: (d, to) => {
        if (to === 'all') {
          // tin phát cho cả phòng (tBusy): không vào log giao dịch
          if (this.online.has(me)) for (const [seat, fs] of this.apps) if (seat !== me && this.online.has(seat)) void Promise.resolve().then(() => fs.forEach((f) => f(me, d)));
          return;
        }
        this.log.push({ from: me, to, k: d.k });
        if (this.intercept?.(me, to, d.k)) return;
        if (!this.online.has(me) || !this.online.has(to)) return;
        void Promise.resolve().then(() => this.apps.get(to)?.forEach((f) => f(me, d)));
      },
      roomCode: () => this.code,
      ledger: this.ledger(me),
      newId: () => `${this.code}-${++this.ids}`,
      wallNow: () => this.wall,
      after: (ms, fn) => {
        const t = { at: this.clock + ms, fn, dead: false };
        this.timers.push(t);
        return () => (t.dead = true);
      },
      onRoom: (fn) => {
        const set = this.rooms.get(me) ?? new Set();
        this.rooms.set(me, set.add(fn));
        return () => set.delete(fn);
      },
      onApp: (fn) => {
        const set = this.apps.get(me) ?? new Set();
        this.apps.set(me, set.add(fn));
        return () => set.delete(fn);
      },
    };
  }
  async advance(ms: number) {
    this.clock += ms;
    for (const t of this.timers.filter((x) => !x.dead && x.at <= this.clock)) {
      t.dead = true;
      t.fn();
    }
    await flush();
  }
  roomChanged() {
    this.rooms.forEach((s) => s.forEach((f) => f()));
  }
}

/** Kho đồ giả: một bé có vàng, có thể có món trùng dây. */
class Vault implements TradeVault {
  trades = new Map<string, { state: 'prep' | 'done' | 'void'; peer: string; at: number; give: number; got: number; canExpire: boolean }>();
  gold: number;
  hasItem: boolean;
  gotItem = 0;
  commits = 0;
  failPrepare = false;
  bagFull = false;
  constructor(private net: Net, init: { gold?: number; item?: boolean }) {
    this.gold = init.gold ?? 0;
    this.hasItem = init.item ?? false;
  }
  findItem(w: ItemWire) {
    return this.hasItem && w.id === wire.id ? 'item-1' : null;
  }
  async prepare(a: Parameters<TradeVault['prepare']>[0]) {
    if (this.bagFull && a.get.items.length) return 'bagFull' as const;
    if (this.failPrepare || [...this.trades.values()].some((t) => t.state === 'prep') || this.trades.has(a.id) || a.give.gold > this.gold) return false;
    this.gold -= a.give.gold;
    this.trades.set(a.id, { state: 'prep', peer: a.peer, at: this.net.wall, give: a.give.gold, got: a.get.gold, canExpire: a.canExpire === true });
    if (a.give.itemIds.length) this.hasItem = false; // đang giữ (ẩn)
    return true;
  }
  async commit(id: string) {
    const t = this.trades.get(id);
    if (!t || t.state === 'void') return false;
    if (t.state === 'prep') {
      t.state = 'done';
      this.gold += t.got;
      this.commits++;
      if (t.give === 0) this.hasItem = false; // đã đưa món (giữ → SOLD)
      else this.gotItem++;
    }
    return true;
  }
  async abort(id: string) {
    const t = this.trades.get(id);
    if (t?.state === 'prep') {
      t.state = 'void';
      this.gold += t.give;
      if (t.give === 0) this.hasItem = true;
    }
  }
  pending() {
    return [...this.trades].filter(([, t]) => t.state === 'prep').map(([id, t]) => ({ id, peer: t.peer, at: t.at, canExpire: t.canExpire }));
  }
  state(id: string) {
    return this.trades.get(id)?.state ?? 'none';
  }
}

interface Rig {
  net: Net;
  v: Vault[];
  e: TradeEngine[];
  ev: TradeEvent[][];
}
function rig(): Rig {
  const net = new Net();
  const v = [new Vault(net, { item: true }), new Vault(net, { gold: 500 }), new Vault(net, { gold: 500 })];
  const ev: TradeEvent[][] = [[], [], []];
  const e = v.map((vault, i) => {
    const eng = new TradeEngine(net.port(i), vault, content);
    eng.on((x) => ev[i]!.push(x));
    return eng;
  });
  return { net, v, e, ev };
}
const swap = (r: Rig, i: number) => {
  r.e[i]!.close();
  r.e[i] = new TradeEngine(r.net.port(i), r.v[i]!, content);
  r.e[i]!.on((x) => r.ev[i]!.push(x));
};
const kinds = (r: Rig, i: number) => r.ev[i]!.map((x) => x.type);

/** A (chỗ 1 → ở đây bé 0 là host+bán; để cả vai host≠bé ta dùng host = 2) */
async function toCount(r: Rig, a = 0, b = 1) {
  expect(r.e[a]!.offer(b, ITEM, GOLD)).toBe(true);
  await flush();
  const id = (r.ev[b]!.find((x) => x.type === 'offer') as Extract<TradeEvent, { type: 'offer' }>).id;
  r.e[b]!.answer(id, true);
  await flush();
  r.e[a]!.answer(id, true);
  await flush();
  return id;
}

describe('TradeEngine · luồng hai pha (host = bé bán)', () => {
  it('đủ luồng: đề nghị → ✔ → ✔ → đếm 5 s → prepare → tDo → commit đúng một lần mỗi bên', async () => {
    const r = rig();
    const id = await toCount(r);
    expect(kinds(r, 1)).toEqual(['offer', 'count']);
    expect(kinds(r, 0)).toEqual(['asked', 'accepted', 'count']);
    expect(r.v[1]!.trades.size).toBe(0); // chưa prepare trong lúc đếm
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v[0]!.state(id)).toBe('done');
    expect(r.v[1]!.state(id)).toBe('done');
    expect(r.v.map((x) => x.commits)).toEqual([1, 1, 0]);
    expect(r.v[0]!.gold).toBe(price);
    expect(r.v[1]!.gold).toBe(500 - price);
    expect(r.v[1]!.gotItem).toBe(1);
    expect(kinds(r, 1).at(-1)).toBe('done');
    // host nhả bận: đề nghị mới được nhận
    r.v[0]!.hasItem = true;
    expect(r.e[0]!.offer(1, ITEM, GOLD)).toBe(true);
  });

  it('host là bé thứ ba (không tham gia): vẫn điều phối đủ luồng', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['done', 'done']);
    expect(r.net.log.some((m) => m.k === 'tDone' && m.to === 2)).toBe(true);
  });

  it('bạn ✖ → tStop no, không ai prepare; mở lại được', async () => {
    const r = rig();
    r.e[0]!.offer(1, ITEM, GOLD);
    await flush();
    const id = (r.ev[1]!.find((x) => x.type === 'offer') as { id: string }).id;
    r.e[1]!.answer(id, false);
    await flush();
    expect(kinds(r, 0)).toContain('stopped');
    expect(r.v.every((x) => x.trades.size === 0)).toBe(true);
    expect(r.e[0]!.offer(1, ITEM, GOLD)).toBe(true);
  });

  it('✖ trong lúc đếm ngược huỷ, không prepare', async () => {
    const r = rig();
    const id = await toCount(r);
    r.e[1]!.answer(id, false);
    await flush();
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v.every((x) => x.trades.size === 0)).toBe(true);
    expect(kinds(r, 0).at(-1)).toBe('stopped');
  });

  it('giao dịch thứ hai khi đang mở bị host từ chối (cả bé bán lẫn bé khác muốn mua)', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    r.e[0]!.offer(1, ITEM, GOLD);
    await flush();
    r.v[2]!.hasItem = true;
    expect(r.e[1]!.offer(2, { items: [], gold: price }, { items: [], gold: 0 })).toBe(false); // sai luật (không có món)
    // bé 2 (không host) muốn mua của bé 1? bé 1 đang bận → host chặn
    const ev2: TradeEvent[] = [];
    r.e[0]!.on((x) => ev2.push(x));
    r.e[0]!.offer(2, ITEM, GOLD); // chính bé 0 đang bận (pendingOffer/local) → false ngay
    expect(ev2).toEqual([]);
    r.v[2]!.hasItem = true;
    expect(r.e[2]!.offer(1, ITEM, GOLD)).toBe(true); // bé 2 mời bé 1 đang bận
    await flush();
    expect(r.ev[2]!.map((x) => x.type)).toEqual(['stopped']);
    expect(r.net.log.filter((m) => m.k === 'tOffer' && m.to === 1).length).toBe(1); // bé 1 không nhận thêm lời mời
  });

  it('đề nghị sai luật PD-480 (21 món, vàng ngoài 0..999 999, rỗng, mẫu lạ) bị chặn; 20 món + vàng hai bên, giá tự do thì qua', () => {
    expect(checkOffer(content, { items: Array(21).fill(wire), gold: 0 }, GOLD)).toBe(false);
    expect(checkOffer(content, { items: Array(20).fill(wire), gold: 5 }, { items: Array(20).fill(wire), gold: 999_999 })).toBe(true);
    expect(checkOffer(content, ITEM, { items: [], gold: 1_000_000 })).toBe(false);
    expect(checkOffer(content, ITEM, { items: [], gold: -1 })).toBe(false);
    expect(checkOffer(content, ITEM, { items: [], gold: price + 1 })).toBe(true);
    expect(checkOffer(content, ITEM, { items: [], gold: 0 })).toBe(true); // một bên cho không
    expect(checkOffer(content, { items: [], gold: 0 }, { items: [], gold: 0 })).toBe(true); // rỗng cả hai = mở cửa sổ (SOC-3)
    expect(checkOffer(content, { items: [{ ...wire, id: 'la' }], gold: 0 }, GOLD)).toBe(false);
    expect(checkOffer(content, ITEM, GOLD)).toBe(true);
    expect(checkOffer(content, GOLD, ITEM)).toBe(true);
  });

  it('PD-480: đếm ngược 10 s (không phải 5 s): sự kiện count ms = 10 000; 9 999 ms chưa tPrep, đủ 10 000 ms mới giữ chỗ', async () => {
    expect(TRADE_COUNT_MS).toBe(10_000);
    const r = rig();
    const id = await toCount(r);
    expect(r.ev[1]!.find((x) => x.type === 'count')).toMatchObject({ ms: 10_000 });
    await r.net.advance(9_999);
    expect(r.v[0]!.state(id)).toBe('none');
    await r.net.advance(1);
    expect(r.v[0]!.state(id)).not.toBe('none');
  });

  it('bạn không trả lời 30 s → tStop no', async () => {
    const r = rig();
    r.e[0]!.offer(1, ITEM, GOLD);
    await flush();
    await r.net.advance(TRADE_ANSWER_MS);
    expect(kinds(r, 0)).toEqual(['asked', 'stopped']);
    expect(kinds(r, 1)).toEqual(['offer', 'stopped']);
  });

  it('prepare lỗi ở một bên → tStop fail, bên kia abort trả lại đúng', async () => {
    const r = rig();
    r.v[1]!.failPrepare = true;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v[0]!.state(id)).toBe('none'); // K-260101-156: bé mời chưa hề giữ chỗ
    expect(r.v[0]!.hasItem).toBe(true);
    expect(r.v[1]!.gold).toBe(500);
    expect(r.v.map((x) => x.commits)).toEqual([0, 0, 0]);
  });

  it('balo bên nhận đầy → tStop bagFull cho CẢ HAI, bên đưa món abort, không ai mất gì', async () => {
    const r = rig();
    r.v[1]!.bagFull = true;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.ev[0]!.at(-1)).toMatchObject({ type: 'stopped', why: 'bagFull' });
    expect(r.ev[1]!.at(-1)).toMatchObject({ type: 'stopped', why: 'bagFull' });
    expect(r.v[0]!.state(id)).toBe('none'); // K-260101-156: bé mời chưa hề giữ chỗ
    expect(r.v[0]!.hasItem).toBe(true);
    expect(r.v[1]!.gold).toBe(500);
    expect(r.v.map((x) => x.commits)).toEqual([0, 0, 0]);
  });

  it('một bên không báo tReady trong 10 s → tStop fail cho cả hai', async () => {
    const r = rig();
    r.v[1]!.prepare = () => new Promise(() => {}); // treo
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    await r.net.advance(TRADE_READY_MS);
    expect(r.v[0]!.state(id)).toBe('none'); // K-260101-156: bé mời chưa hề giữ chỗ
    expect(kinds(r, 0).at(-1)).toBe('stopped');
  });

  it('phòng lệch phiên bản (có máy v4): host và khách đều không đổi đồ được; đang đếm mà máy v4 vào → huỷ, không ai prepare (SOC-1 soát Ben)', async () => {
    const r = rig();
    r.net.legacy = true;
    // host (bé 0) đề nghị bé 1
    r.e[0]!.offer(1, ITEM, GOLD);
    await flush();
    expect(r.ev[1]!.some((x) => x.type === 'offer')).toBe(false);
    expect(r.ev[0]!.at(-1)).toMatchObject({ type: 'stopped', why: 'no' });
    // khách (bé 1) đề nghị bé 2 qua host
    r.e[1]!.offer(2, { items: [], gold: 10 }, { items: [], gold: 20 });
    await flush();
    expect(r.ev[2]!.some((x) => x.type === 'offer')).toBe(false);
    expect(r.v.every((x) => x.trades.size === 0)).toBe(true);
    // đang đếm 10 s thì có máy v4 vào phòng
    r.net.legacy = false;
    r.v[0]!.hasItem = true;
    const id = await toCount(r);
    r.net.legacy = true;
    r.net.roomChanged();
    await flush();
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v.every((x) => x.trades.size === 0)).toBe(true);
    expect(r.ev[1]!.at(-1)).toMatchObject({ type: 'stopped', id, why: 'no' });
  });

  it('công tắc phụ huynh tắt khi đang mở → huỷ, không ai mất gì', async () => {
    const r = rig();
    const id = await toCount(r);
    r.net.on = false;
    r.net.roomChanged();
    await flush();
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v.every((x) => x.trades.size === 0)).toBe(true);
    expect(r.ev[1]!.at(-1)).toMatchObject({ type: 'stopped', id, why: 'no' });
    // và tắt thì không nhận đề nghị mới
    r.v[0]!.hasItem = true;
    r.e[0]!.offer(1, ITEM, GOLD);
    await flush();
    expect(r.ev[0]!.at(-1)).toMatchObject({ type: 'stopped' });
  });

  it('bé rời phòng giữa chừng → tStop fail; ván bắt đầu (rời sảnh) → tStop no', async () => {
    const r = rig();
    const id = await toCount(r);
    r.net.phase = 'started';
    r.net.roomChanged();
    await flush();
    expect(r.ev[1]!.at(-1)).toMatchObject({ type: 'stopped', id, why: 'no' });
  });

  it('tin giả: tDo/tStop từ bé không phải host hay bạn của giao dịch bị bỏ qua', async () => {
    const r = rig();
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS - 1);
    // bé 2 giả tDo cho bé 1 trước khi tới hạn: bé 1 chưa prepare → không commit
    r.net.port(2).send({ k: 'tDo', id }, 1);
    r.net.port(2).send({ k: 'tStop', id, why: 'fail' }, 1);
    await flush();
    expect(r.v[1]!.commits).toBe(0);
    expect(kinds(r, 1).includes('stopped')).toBe(false);
  });
});

describe('TradeEngine · chủ phòng rớt (BUG-041-13)', () => {
  it('host (bé thứ ba) rớt khi hai bé đang đếm → huỷ ngay cả hai, chưa giữ gì, mời lại được', async () => {
    const r = rig();
    r.net.host = 2;
    const id = await toCount(r);
    expect(r.e[0]!.offer(1, ITEM, GOLD)).toBe(false); // đang bận
    r.net.online.delete(2);
    r.net.roomChanged();
    await flush();
    expect(kinds(r, 0)).toContain('stopped');
    expect(kinds(r, 1)).toContain('stopped');
    expect(r.v[0]!.state(id)).toBe('none');
    expect(r.v[1]!.state(id)).toBe('none');
    r.net.online.add(2);
    expect(r.e[0]!.offer(1, ITEM, GOLD)).toBe(true);
  });

  it('chuyển quyền host khi đang đếm → bé huỷ ngay', async () => {
    const r = rig();
    r.net.host = 2;
    await toCount(r);
    r.net.host = 1;
    r.net.roomChanged();
    await flush();
    expect(kinds(r, 0)).toContain('stopped');
  });
});

describe('TradeEngine · rớt mạng (§4.4)', () => {
  const reopen = swap;

  it('BUG-041-08: rớt tDo, KHÔNG tải lại (engine còn sống ở prep): nối lại (phòng đổi) → tAsk → tDo → commit, màn đóng, mời mới được', async () => {
    const r = rig();
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 1;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v[1]!.state(id)).toBe('prep');
    expect(r.v[0]!.state(id)).toBe('prep'); // hai pha: bên bán CHƯA commit khi bên mua chưa xong
    r.net.intercept = null;
    r.net.online.delete(1);
    r.net.roomChanged(); // bé 1 rớt
    r.net.online.add(1);
    r.net.wall += 6000; // thời gian trôi trong lúc mất mạng
    r.net.roomChanged(); // nối lại
    await flush();
    expect(r.v[1]!.state(id)).toBe('done');
    expect(r.v[1]!.commits).toBe(1);
    expect(kinds(r, 1)).toContain('done');
    expect(r.e[1]!.offer(2, GOLD, ITEM)).toBe(true); // không còn kẹt, mời mới được
  });

  it('rớt sau prepare, host đã quyết do: nối lại → tAsk → tDo → commit đúng một lần', async () => {
    const r = rig();
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 1; // tDo tới bé 1 bị rớt
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v[1]!.state(id)).toBe('prep');
    expect(r.v[0]!.state(id)).toBe('prep'); // bé bán CHƯA commit (chờ bé mua xong)
    r.net.intercept = null;
    reopen(r, 1); // mở lại app: đọc `prep` trong bản lưu
    await flush();
    expect(r.v[1]!.state(id)).toBe('done');
    expect(r.v[1]!.commits).toBe(1);
    expect(r.v[1]!.gold).toBe(500 - price);
    expect(r.v[0]!.commits).toBe(1);
    // tAsk lặp lại không đổi thêm
    r.e[1]!.recover();
    await flush();
    expect(r.v[1]!.commits).toBe(1);
  });

  it('rớt rồi host đã quyết stop: nối lại → tStop → abort trả đủ', async () => {
    const r = rig();
    r.v[0]!.failPrepare = true;
    r.net.intercept = (_f, to, k) => k === 'tStop' && to === 1;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v[1]!.state(id)).toBe('prep');
    r.net.intercept = null;
    reopen(r, 1);
    await flush();
    expect(r.v[1]!.state(id)).toBe('void');
    expect(r.v[1]!.gold).toBe(500);
    expect(r.v.map((x) => x.commits)).toEqual([0, 0, 0]);
  });

  it('host rớt trước khi phát tDo (host mới không biết gì): hết 24 giờ → abort, không ai mất gì', async () => {
    const r = rig();
    r.net.host = 2;
    reopen(r, 2);
    r.net.intercept = (_f, _t, k) => k === 'tDo'; // host mất ngay trước khi phát tDo
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['prep', 'prep']);
    r.net.intercept = null;
    r.net.online.delete(2);
    r.net.host = 0; // bé 0 làm host mới, không nhớ quyết định
    reopen(r, 0);
    reopen(r, 1);
    await flush();
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['prep', 'prep']); // chưa ai quyết → chờ, vẫn ⏳
    r.net.wall += 25 * 3_600_000;
    r.e[1]!.recover(); // bên đưa vàng hết hạn → tự hoàn; bên bán hỏi bạn → nghe tStop → hoàn
    await flush();
    r.net.wall += 6000;
    r.e[0]!.recover();
    await flush();
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['void', 'void']);
    expect(r.v[0]!.hasItem).toBe(true);
    expect(r.v[1]!.gold).toBe(500);
    expect(r.v.map((x) => x.commits)).toEqual([0, 0, 0]);
  });

  it('một bên đã commit, bên kia rớt & đổi host: hỏi bạn (đã done) → tDo → bên kia commit', async () => {
    const r = rig();
    r.net.host = 2;
    reopen(r, 2);
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 0; // tDo tới bên bán (bên sau) bị rớt, bên mua đã commit
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.v[1]!.state(id)).toBe('done');
    expect(r.v[0]!.state(id)).toBe('prep');
    r.net.intercept = null;
    r.net.online.delete(2);
    r.net.host = 0;
    reopen(r, 0);
    reopen(r, 1);
    await flush();
    expect(r.v[0]!.state(id)).toBe('done');
    expect(r.v[0]!.commits).toBe(1);
    expect(r.v[1]!.commits).toBe(1);
  });

  it('commit gửi hai lần (tDo trùng) chỉ đổi một lần', async () => {
    const r = rig();
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    r.net.port(0).send({ k: 'tDo', id }, 1);
    await flush();
    expect(r.v[1]!.gold).toBe(500 - price);
    expect(r.v[1]!.gotItem).toBe(1);
  });
});

/** Vàng của cả hai bé: số dư + vàng đang giữ (escrow) của giao dịch `prep`. Bất biến: không đổi trước/sau giao dịch, ở mọi bước. */
const goldTotal = (r: Rig) => r.v.reduce((n, v) => n + v.gold + [...v.trades.values()].filter((t) => t.state === 'prep').reduce((m, t) => m + t.give, 0), 0);
/** Món "đang tồn tại": của bên bán (còn / đang giữ) + bên mua đã nhận. Bất biến: luôn đúng 1 trừ lúc bên bán đã bán mà chưa commit (giữ chỗ, không dùng được). */
const usableItems = (r: Rig) => (r.v[0]!.hasItem ? 1 : 0) + r.v[1]!.gotItem;

describe('TradeEngine · BUG-041-08 phòng đóng / hết hạn 24 giờ: bảo toàn vàng + món', () => {
  it('rớt > 150 s, phòng đóng: bên mua mở lại một mình → không ai commit, vàng giữ nguyên; hết 24 giờ hoàn đúng một lần, bên bán nghe tStop → hoàn', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    const total = goldTotal(r);
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 1; // mất tDo ở bên mua rồi rớt
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    // Hai pha: bên bán KHÔNG commit khi bên mua chưa xong (bug cũ: bên bán đã commit, bên mua treo).
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['prep', 'prep']);
    expect(goldTotal(r)).toBe(total);
    r.net.intercept = null;
    r.net.online = new Set(); // phòng đóng, ai cũng offline
    r.net.wall += 200_000;
    reopen2(r, 1);
    await flush();
    expect(r.v[1]!.state(id)).toBe('prep'); // còn trong hạn, chưa ai có bằng chứng
    expect(goldTotal(r)).toBe(total);
    r.net.wall += 25 * 3_600_000;
    r.e[1]!.recover();
    await flush();
    expect(r.v[1]!.state(id)).toBe('void'); // bên mua hoàn: AN TOÀN vì bên bán chưa thể commit
    expect(r.v[1]!.gold).toBe(500);
    expect(r.v[0]!.state(id)).toBe('prep'); // bên bán chờ gặp lại, không hoàn mù
    expect(r.v[0]!.hasItem).toBe(false);
    // gặp lại: bên bán hỏi bạn → tStop → hoàn đủ
    r.net.online = new Set([0, 1]);
    r.net.host = 0;
    reopen2(r, 0);
    reopen2(r, 1);
    await flush();
    r.net.wall += 6000;
    r.e[0]!.recover();
    await flush();
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['void', 'void']);
    expect(goldTotal(r)).toBe(total);
    expect(usableItems(r)).toBe(1);
    expect(r.v.map((x) => x.commits)).toEqual([0, 0, 0]);
  });

  it('bên mua đã commit nhưng bên bán mất tDo, phòng đóng, hết 24 giờ: bên bán KHÔNG hoàn mù (không nhân đôi món); gặp lại → commit', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    const total = goldTotal(r);
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 0;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.v[1]!.state(id), r.v[0]!.state(id)]).toEqual(['done', 'prep']);
    r.net.intercept = null;
    r.net.online = new Set();
    r.net.wall += 25 * 3_600_000;
    reopen2(r, 0);
    await flush();
    expect(r.v[0]!.state(id)).toBe('prep'); // giữ chờ: bên mua đã có món, hoàn ở đây = nhân đôi món
    expect(r.v[0]!.hasItem).toBe(false);
    r.net.online = new Set([0, 1]);
    r.net.host = 0;
    reopen2(r, 0);
    reopen2(r, 1);
    await flush();
    expect(r.v[0]!.state(id)).toBe('done');
    expect(goldTotal(r)).toBe(total);
    expect(usableItems(r)).toBe(1);
    expect(r.v[0]!.gold).toBe(price);
    expect(r.v[1]!.gold).toBe(500 - price);
  });

  it('save CŨ kẹt prep (bên bán đã commit trước, bên mua không có cờ canExpire): quá 24 giờ KHÔNG hoàn; gặp bên bán → tDo → commit, vàng bảo toàn', async () => {
    const r = rig();
    const id = 'OLD-1';
    // bên bán (0) đã commit theo giao thức cũ; bên mua (1) treo prep, không canExpire
    r.v[0]!.trades.set(id, { state: 'done', peer: '1', at: r.net.wall, give: 0, got: price, canExpire: false });
    r.v[0]!.gold = price;
    r.v[0]!.hasItem = false;
    r.v[1]!.gold = 500 - price;
    r.v[1]!.trades.set(id, { state: 'prep', peer: '0', at: r.net.wall, give: price, got: 0, canExpire: false });
    const total = 1000; // cả ba bé; lúc kẹt: bên bán đã nhận + bên mua còn giữ = tạm dư `price` (chính là chỗ bug nhân đôi); chốt xong phải về 1000
    r.net.online = new Set([1]);
    r.net.wall += 30 * 3_600_000;
    reopen2(r, 1);
    await flush();
    expect(r.v[1]!.state(id)).toBe('prep'); // trước đây: hoàn → bên mua giữ lại 40 + bên bán giữ 40 = nhân đôi
    expect(r.v[1]!.gold).toBe(500 - price);
    r.net.online = new Set([0, 1]);
    r.net.host = 0;
    reopen2(r, 0);
    reopen2(r, 1);
    await flush();
    expect(r.v[1]!.state(id)).toBe('done');
    expect(r.v[1]!.gotItem).toBe(1);
    expect(goldTotal(r)).toBe(total);
    expect(r.v[1]!.commits).toBe(1);
  });

  it('BUG-041-08 (phần còn mở): rớt > 150 s, phòng đóng, hai bên vào PHÒNG MỚI cùng nhau → không treo: hoàn trả cả hai, bảo toàn vàng/món', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    const total = goldTotal(r);
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 1;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['prep', 'prep']);
    r.net.intercept = null;
    r.net.online = new Set();
    r.net.wall += 200_000;
    // phòng mới (mã khác), A làm chủ phòng; cả hai mở lại app
    r.net.code = 'N';
    r.net.online = new Set([0, 1]);
    r.net.host = 0;
    reopen2(r, 0);
    reopen2(r, 1);
    await flush();
    r.net.wall += 6000;
    r.net.roomChanged();
    await flush();
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['void', 'void']);
    expect(goldTotal(r)).toBe(total);
    expect(usableItems(r)).toBe(1);
    expect(r.v.map((x) => x.commits)).toEqual([0, 0, 0]);
  });

  it('phòng MỚI nhưng bên mua đã commit (bên bán mất tDo): bên bán KHÔNG hoàn; bên mua trả tDo → bên bán commit', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    const total = goldTotal(r);
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 0;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.v[1]!.state(id), r.v[0]!.state(id)]).toEqual(['done', 'prep']);
    r.net.intercept = null;
    r.net.code = 'N';
    r.net.online = new Set([0, 1]);
    r.net.host = 0;
    reopen2(r, 0);
    reopen2(r, 1);
    await flush();
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['done', 'done']);
    expect(goldTotal(r)).toBe(total);
    expect(usableItems(r)).toBe(1);
  });

  it('luồng bình thường: tDo tới bên mua trước, bên bán chỉ nhận sau khi bên mua tDone', async () => {
    const r = rig();
    r.net.host = 2;
    swap(r, 2);
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    const doTo = r.net.log.filter((m) => m.k === 'tDo').map((m) => m.to);
    expect(doTo[0]).toBe(1);
    expect(r.net.log.findIndex((m) => m.k === 'tDone' && m.from === 1)).toBeLessThan(r.net.log.findIndex((m) => m.k === 'tDo' && m.to === 0));
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['done', 'done']);
  });
});
function reopen2(r: Rig, i: number) {
  swap(r, i);
}

describe('TradeEngine · BUG-041-16 màn đếm bên mua không treo khi rớt', () => {
  it('bên mua rớt lúc đếm: tự huỷ ngay (stopped), nối lại vẫn nhận lời mời mới, không giữ gì', async () => {
    const r = rig();
    const id = await toCount(r);
    expect(kinds(r, 1)).toEqual(['offer', 'count']);
    r.net.online.delete(1);
    r.net.roomChanged(); // host (0) thấy bé 1 vắng → stop; tin tStop không tới được bé 1
    await flush();
    expect(kinds(r, 1)).toContain('stopped'); // bé 1 tự huỷ, không đợi tStop
    expect(kinds(r, 0)).toContain('stopped');
    r.net.online.add(1);
    r.net.roomChanged();
    await flush();
    expect(r.v[1]!.state(id)).toBe('none');
    r.v[0]!.hasItem = true;
    expect(r.e[0]!.offer(1, ITEM, GOLD)).toBe(true);
    await flush();
    expect(kinds(r, 1).filter((k) => k === 'offer')).toHaveLength(2); // lời mời mới tới
  });

  it('mất tStop mà KHÔNG nhận ra rớt (online vẫn true): lời mời mới của host dọn giao dịch cũ chưa prep rồi hiện', async () => {
    const r = rig();
    r.net.intercept = (_f, to, k) => k === 'tStop' && to === 1;
    await toCount(r);
    r.e[0]!.answer((r.ev[0]!.find((x) => x.type === 'asked') as { id: string }).id, false); // bên bán ✖ lúc đếm
    await flush();
    expect(r.e[1]!.offer(2, GOLD, ITEM)).toBe(false); // bé 1 còn nghĩ đang đếm (busy)
    r.net.intercept = null;
    r.v[0]!.hasItem = true;
    expect(r.e[0]!.offer(1, ITEM, GOLD)).toBe(true);
    await flush();
    expect(kinds(r, 1)).toContain('stopped');
    expect(kinds(r, 1).filter((k) => k === 'offer')).toHaveLength(2);
  });

  it('giao dịch đã `prep` KHÔNG bị huỷ khi rớt (chờ tDo/tStop, không hoàn mù)', async () => {
    const r = rig();
    r.net.intercept = (_f, to, k) => k === 'tDo' && to === 1;
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    r.net.online.delete(1);
    r.net.roomChanged();
    await flush();
    expect(r.v[1]!.state(id)).toBe('prep');
  });
});

// ───────────── SOC-3 · cửa sổ giao dịch (host điều phối, máy chỉ áp tin host phát)

/** Balo giả nhiều món: ngữ nghĩa prepare/commit/abort như lệnh domain (giữ chỗ ẩn món + trừ vàng; commit chuyển; abort hoàn). */
class Bag implements TradeVault {
  held = new Set<string>();
  trades = new Map<string, { state: 'prep' | 'done' | 'void'; peer: string; at: number; ids: string[]; gold: number; get: TradeSide; canExpire: boolean }>();
  constructor(
    public items: Set<string>,
    public gold: number,
  ) {}
  findItem(w: ItemWire) {
    const k = itemKey(w);
    return this.items.has(k) && !this.held.has(k) ? k : null;
  }
  async prepare(a: Parameters<TradeVault['prepare']>[0]) {
    if ([...this.trades.values()].some((t) => t.state === 'prep') || a.give.gold > this.gold || a.give.itemIds.some((i) => !this.items.has(i) || this.held.has(i))) return false;
    this.gold -= a.give.gold;
    a.give.itemIds.forEach((i) => this.held.add(i));
    this.trades.set(a.id, { state: 'prep', peer: a.peer, at: 0, ids: a.give.itemIds, gold: a.give.gold, get: a.get, canExpire: a.canExpire === true });
    return true;
  }
  async commit(id: string) {
    const t = this.trades.get(id);
    if (!t || t.state === 'void') return false;
    if (t.state === 'prep') {
      t.state = 'done';
      t.ids.forEach((i) => (this.held.delete(i), this.items.delete(i)));
      this.gold += t.get.gold;
      t.get.items.forEach((w) => this.items.add(itemKey(w)));
    }
    return true;
  }
  async abort(id: string) {
    const t = this.trades.get(id);
    if (t?.state === 'prep') {
      t.state = 'void';
      this.gold += t.gold;
      t.ids.forEach((i) => this.held.delete(i));
    }
  }
  pending() {
    return [...this.trades].filter(([, t]) => t.state === 'prep').map(([id, t]) => ({ id, peer: t.peer, at: t.at, canExpire: t.canExpire }));
  }
  state(id: string) {
    return this.trades.get(id)?.state ?? 'none';
  }
}

const mkWire = (seed: string, lv = 5): ItemWire => itemToWire({ ...rollItemSpec(content, new Rng(seed), { template: getTemplate(content, 'forest_helmet'), level: lv, rarity: 'rare', forClass: 'guardian' }), sparkle: false });
const W = Array.from({ length: 22 }, (_, i) => mkWire(`w${i}`, 1 + (i % 9)));
const wireKeys = (ws: ItemWire[]) => ws.map(itemKey);

interface WRig {
  net: Net;
  bag: Bag[];
  e: TradeEngine[];
  ev: TradeEvent[][];
  id: string;
}
const lastView = (r: WRig, i: number) => (r.ev[i]!.filter((x) => x.type === 'window').at(-1) as Extract<TradeEvent, { type: 'window' }> | undefined)?.view;
const totals = (r: WRig) => ({ gold: r.bag.reduce((n, b) => n + b.gold, 0), items: r.bag.reduce((n, b) => n + b.items.size, 0), all: new Set(r.bag.flatMap((b) => [...b.items])).size });

/** Hai bé 0 (mời) và 1; bé 0 có W[0..9] + 300 vàng, bé 1 có W[10..19] + 500 vàng; bé 2 chỉ để làm host khi cần. Mở cửa sổ đến hết bước ✔ của bên được mời. */
async function openWindow(host = 0): Promise<WRig> {
  const net = new Net();
  net.host = host;
  const bag = [new Bag(new Set(wireKeys(W.slice(0, 10))), 300), new Bag(new Set(wireKeys(W.slice(10, 20))), 500), new Bag(new Set(), 0)];
  const ev: TradeEvent[][] = [[], [], []];
  const e = bag.map((b, i) => {
    const eng = new TradeEngine(net.port(i), b, content);
    eng.on((x) => ev[i]!.push(x));
    return eng;
  });
  const r: WRig = { net, bag, e, ev, id: '' };
  expect(e[0]!.offer(1, emptySideT(), emptySideT())).toBe(true);
  await flush();
  r.id = (ev[1]!.find((x) => x.type === 'offer') as Extract<TradeEvent, { type: 'offer' }>).id;
  e[1]!.answer(r.id, true);
  await flush();
  return r;
}
const emptySideT = (): TradeSide => ({ items: [], gold: 0 });
const both = (r: WRig) => [lastView(r, 0), lastView(r, 1)];

describe('TradeEngine · cửa sổ giao dịch (SOC-3)', () => {
  it('mở cửa sổ rỗng cả hai bên, chưa giữ chỗ gì (AC-1)', async () => {
    const r = await openWindow();
    for (const i of [0, 1]) expect(lastView(r, i)).toEqual({ mine: emptySideT(), theirs: emptySideT(), myLocked: false, theirLocked: false, counting: false });
    expect(r.bag.every((b) => b.trades.size === 0)).toBe(true);
  });

  it('thêm/bớt 20 món + vàng: bên kia thấy đúng; ô 21, món trùng, món không có trong balo bị từ chối (AC-6, 10, 11)', async () => {
    const r = await openWindow();
    for (const w of W.slice(0, 10)) expect(r.e[0]!.put(r.id, w)).toBe(true);
    expect(r.e[0]!.put(r.id, W[0]!)).toBe(true); // lần gửi trùng khi mirror chưa kịp đổi: host bỏ im
    await flush();
    expect(lastView(r, 1)!.theirs.items).toHaveLength(10);
    expect(r.e[0]!.put(r.id, W[0]!)).toBe(false); // mirror đã có → từ chối ngay
    expect(r.e[0]!.put(r.id, W[15]!)).toBe(false); // không phải đồ của bé 0
    expect(r.e[0]!.gold(r.id, 300, 300)).toBe(true);
    expect(r.e[0]!.gold(r.id, 301, 300)).toBe(false);
    expect(r.e[0]!.take(r.id, itemKey(W[3]!))).toBe(true);
    await flush();
    expect(lastView(r, 1)!.theirs).toEqual({ items: [...W.slice(0, 3), ...W.slice(4, 10)], gold: 300 });
    expect(lastView(r, 0)!.mine).toEqual(lastView(r, 1)!.theirs);
    // đủ 20 món ở một bên (kho giả mở rộng)
    r.bag[0]!.items = new Set(wireKeys(W.slice(0, 22)));
    for (const w of W.slice(10, 21)) r.e[0]!.put(r.id, w);
    await flush();
    expect(lastView(r, 0)!.mine.items).toHaveLength(20);
    expect(r.e[0]!.put(r.id, W[21]!)).toBe(false);
  });

  it('đã khóa thì không sửa được; ✔ rỗng cả hai không khóa được; một bên khóa thì không đếm (AC-13, 14)', async () => {
    const r = await openWindow();
    expect(r.e[0]!.lock(r.id, true)).toBe(false);
    r.e[0]!.put(r.id, W[0]!);
    await flush();
    expect(r.e[0]!.lock(r.id, true)).toBe(true);
    await flush();
    expect(both(r).map((v) => v?.counting)).toEqual([false, false]);
    expect(lastView(r, 0)!.myLocked).toBe(true);
    expect(lastView(r, 1)!.theirLocked).toBe(true);
    expect(r.e[0]!.put(r.id, W[1]!)).toBe(false);
    expect(r.e[0]!.gold(r.id, 5, 300)).toBe(false);
    expect(r.e[0]!.take(r.id, itemKey(W[0]!))).toBe(false);
    expect(r.e[1]!.put(r.id, W[10]!)).toBe(true); // bên chưa ✔ vẫn sửa được
  });

  it('B-254: B sửa cùng lúc A bấm ✔ → khóa A bị từ chối, A ✔ lại với rev mới thì nhận', async () => {
    const r = await openWindow();
    r.e[0]!.put(r.id, W[0]!);
    await flush();
    r.e[1]!.gold(r.id, 50, 500); // tới host trước ✔ của A
    expect(r.e[0]!.lock(r.id, true)).toBe(true); // A chưa thấy vàng của B: gửi rev cũ
    await flush();
    expect(both(r).map((v) => [v!.myLocked, v!.theirLocked, v!.counting])).toEqual([[false, false, false], [false, false, false]]);
    expect(lastView(r, 0)!.theirs.gold).toBe(50);
    expect(r.e[0]!.lock(r.id, true)).toBe(true); // A đã thấy vàng → rev khớp
    await flush();
    expect(lastView(r, 0)!.myLocked).toBe(true);
    expect(lastView(r, 1)!.theirLocked).toBe(true);
  });

  it('bên kia đổi đồ/vàng → xóa ✔ của mình (AC-18, 19)', async () => {
    const r = await openWindow();
    r.e[0]!.put(r.id, W[0]!);
    await flush();
    r.e[0]!.lock(r.id, true);
    await flush();
    expect(lastView(r, 1)!.theirLocked).toBe(true);
    r.e[1]!.gold(r.id, 50, 500);
    await flush();
    expect(both(r).map((v) => [v!.myLocked, v!.theirLocked])).toEqual([[false, false], [false, false]]);
    r.e[0]!.lock(r.id, true);
    await flush();
    r.e[1]!.put(r.id, W[10]!);
    await flush();
    expect(lastView(r, 0)!.myLocked).toBe(false);
  });

  it('cả hai ✔ → tCount 10 s → prepare/commit; đồ + vàng chuyển đúng một lần, tổng bảo toàn (AC-15, 16, 26)', async () => {
    const r = await openWindow();
    const before = totals(r);
    r.e[0]!.put(r.id, W[0]!);
    r.e[0]!.put(r.id, W[1]!);
    r.e[0]!.gold(r.id, 100, 300);
    r.e[1]!.put(r.id, W[10]!);
    r.e[1]!.gold(r.id, 40, 500);
    await flush();
    r.e[0]!.lock(r.id, true);
    await flush();
    r.e[1]!.lock(r.id, true);
    await flush();
    expect(r.ev[0]!.filter((x) => x.type === 'count')).toEqual([{ type: 'count', id: r.id, ms: TRADE_COUNT_MS }]);
    expect(r.ev[1]!.filter((x) => x.type === 'count')).toHaveLength(1);
    expect(both(r).map((v) => v!.counting)).toEqual([true, true]);
    expect(r.bag.every((b) => b.trades.size === 0)).toBe(true); // chưa giữ chỗ trong lúc đếm
    await r.net.advance(TRADE_COUNT_MS - 1);
    expect(r.bag[0]!.trades.size).toBe(0);
    await r.net.advance(1);
    expect([r.bag[0]!.state(r.id), r.bag[1]!.state(r.id)]).toEqual(['done', 'done']);
    expect(r.bag[0]!.gold).toBe(300 - 100 + 40);
    expect(r.bag[1]!.gold).toBe(500 - 40 + 100);
    expect(r.bag[0]!.items.has(itemKey(W[10]!))).toBe(true);
    expect(r.bag[0]!.items.has(itemKey(W[0]!))).toBe(false);
    expect(r.bag[1]!.items.has(itemKey(W[1]!))).toBe(true);
    expect(totals(r)).toEqual(before);
    expect(r.ev[0]!.at(-1)!.type).toBe('done');
    expect(r.ev[1]!.at(-1)!.type).toBe('done');
  });

  it('hai bên ✔ cùng lúc: chỉ MỘT bộ đếm (AC-20); host là bé thứ ba vẫn chạy', async () => {
    const r = await openWindow(2);
    for (const i of [0, 1]) expect(r.e[i]!.gold(r.id, 10, 300)).toBe(true);
    await flush();
    expect(r.e[0]!.lock(r.id, true) && r.e[1]!.lock(r.id, true)).toBe(true);
    await flush();
    expect(r.net.log.filter((m) => m.k === 'tCount')).toHaveLength(2); // một lần cho mỗi bên
    expect(r.net.timers.filter((t) => !t.dead && t.at === TRADE_COUNT_MS)).toHaveLength(1);
    const before = totals(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.bag[0]!.state(r.id), r.bag[1]!.state(r.id)]).toEqual(['done', 'done']);
    expect(totals(r)).toEqual(before);
  });

  it('✖ Hủy trong 10 s: dừng đếm, mở khóa CẢ HAI, chưa giữ chỗ; ✔ lại từ đầu thì xong (AC-17)', async () => {
    const r = await openWindow();
    r.e[0]!.put(r.id, W[0]!);
    r.e[1]!.gold(r.id, 20, 500);
    await flush();
    r.e[0]!.lock(r.id, true);
    r.e[1]!.lock(r.id, true);
    await flush();
    await r.net.advance(4000);
    expect(r.e[1]!.lock(r.id, false)).toBe(true);
    await flush();
    expect(both(r).map((v) => [v!.myLocked, v!.theirLocked, v!.counting])).toEqual([[false, false, false], [false, false, false]]);
    await r.net.advance(TRADE_COUNT_MS * 2);
    expect(r.bag.every((b) => b.trades.size === 0)).toBe(true);
    const before = totals(r);
    r.e[0]!.lock(r.id, true);
    r.e[1]!.lock(r.id, true);
    await flush();
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.bag[0]!.state(r.id)).toBe('done');
    expect(totals(r)).toEqual(before);
  });

  it('rớt mạng giữa đếm → hủy cả giao dịch, đồ + vàng nguyên vẹn (AC-21)', async () => {
    const r = await openWindow();
    const snap = r.bag.map((b) => [b.gold, [...b.items].sort().join()]);
    r.e[0]!.put(r.id, W[0]!);
    r.e[1]!.gold(r.id, 20, 500);
    await flush();
    r.e[0]!.lock(r.id, true);
    r.e[1]!.lock(r.id, true);
    await flush();
    await r.net.advance(5000);
    r.net.online.delete(1);
    r.net.roomChanged();
    await flush();
    await r.net.advance(TRADE_COUNT_MS * 2);
    expect(kinds2(r, 0)).toContain('stopped');
    expect(kinds2(r, 1)).toContain('stopped');
    expect(r.bag.every((b) => b.trades.size === 0)).toBe(true);
    expect(r.bag.map((b) => [b.gold, [...b.items].sort().join()])).toEqual(snap);
    r.net.online.add(1);
    r.net.roomChanged();
    await flush();
    expect(lastView(r, 0)!.counting).toBe(true); // bản nhìn cuối trước khi đóng; cửa sổ đã đóng nên không còn sửa được
    expect(r.e[0]!.put(r.id, W[1]!)).toBe(false);
  });

  it('chủ phòng rớt giữa đếm → bé còn lại hủy, nguyên vẹn (AC-23)', async () => {
    const r = await openWindow();
    r.e[0]!.put(r.id, W[0]!);
    r.e[1]!.gold(r.id, 20, 500);
    await flush();
    r.e[0]!.lock(r.id, true);
    r.e[1]!.lock(r.id, true);
    await flush();
    r.net.online.delete(0);
    r.net.roomChanged();
    await flush();
    await r.net.advance(TRADE_COUNT_MS * 2);
    expect(kinds2(r, 1)).toContain('stopped');
    expect(r.bag.every((b) => b.trades.size === 0)).toBe(true);
    expect(r.bag[1]!.gold).toBe(500);
    expect(r.bag[0]!.items.size).toBe(10);
  });

  it('máy v5 (không cờ soc) trong phòng: không mở được cửa sổ (canTrade sai) (AC-SOC-2 / canTrade)', async () => {
    const net = new Net();
    net.legacy = true;
    const bag = [new Bag(new Set(), 0), new Bag(new Set(), 0)];
    const ev: TradeEvent[][] = [[], []];
    const e = bag.map((b, i) => {
      const eng = new TradeEngine(net.port(i), b, content);
      eng.on((x) => ev[i]!.push(x));
      return eng;
    });
    expect(e[0]!.offer(1, emptySideT(), emptySideT())).toBe(true);
    await flush();
    expect(ev[0]!.map((x) => x.type)).toEqual(['stopped']);
    expect(ev[1]!).toEqual([]);
    expect(net.log.some((m) => m.k === 'tOffer' && m.to === 1)).toBe(false);
  });

  it('🚪 đóng cửa sổ chỉ khi chưa ai khóa; ItemWire sai → host dừng; vàng không đủ lúc giữ chỗ → hủy nguyên vẹn (AC-2, 12, 29)', async () => {
    const r = await openWindow();
    r.e[0]!.put(r.id, W[0]!);
    await flush();
    r.e[0]!.lock(r.id, true);
    await flush();
    r.e[1]!.answer(r.id, false); // đã có người khóa → host bỏ qua
    await flush();
    expect(kinds2(r, 1)).not.toContain('stopped');
    r.e[0]!.lock(r.id, false);
    await flush();
    // món sai dạng gửi thẳng (bỏ qua kiểm của máy): host dừng cả giao dịch
    (r.net.port(0) as TradePort).send({ k: 'tPut', id: r.id, item: { ...W[1]!, id: 'la' } }, 0);
    await flush();
    expect(kinds2(r, 0)).toContain('stopped');
    expect(kinds2(r, 1)).toContain('stopped');
    // cửa sổ mới: UI khai khống vàng khả dụng → prepare NO_GOLD → hủy
    const r2 = await openWindow();
    const before = totals(r2);
    r2.e[0]!.gold(r2.id, 999, 999);
    r2.e[1]!.gold(r2.id, 1, 500);
    await flush();
    r2.e[0]!.lock(r2.id, true);
    r2.e[1]!.lock(r2.id, true);
    await flush();
    await r2.net.advance(TRADE_COUNT_MS + 40_000);
    expect(r2.bag.some((b) => [...b.trades.values()].some((t) => t.state === 'done'))).toBe(false);
    expect(kinds2(r2, 0)).toContain('stopped');
    expect(totals(r2)).toEqual(before);
    expect(r2.bag.every((b) => b.held.size === 0)).toBe(true);
  });

  it('bên được mời ✖ lời mời → đóng, không giữ chỗ gì (AC-2)', async () => {
    const net = new Net();
    const bag = [new Bag(new Set(), 0), new Bag(new Set(), 0)];
    const ev: TradeEvent[][] = [[], []];
    const e = bag.map((b, i) => {
      const eng = new TradeEngine(net.port(i), b, content);
      eng.on((x) => ev[i]!.push(x));
      return eng;
    });
    e[0]!.offer(1, emptySideT(), emptySideT());
    await flush();
    const id = (ev[1]!.find((x) => x.type === 'offer') as Extract<TradeEvent, { type: 'offer' }>).id;
    e[1]!.answer(id, false);
    await flush();
    expect(ev[0]!.map((x) => x.type)).toEqual(['asked', 'stopped']);
    expect(ev[1]!.map((x) => x.type)).toEqual(['offer', 'stopped']);
  });
});
const kinds2 = (r: WRig, i: number) => r.ev[i]!.map((x) => x.type);

describe('TradeEngine · B-262 mời chéo cùng lúc (AC-SOC-4-30)', () => {
  const EMPTY: TradeSide = { items: [], gold: 0 };
  it('hai bé bấm 🔁 nhau, nhiều thứ tự đến khác nhau (host, bên mời trước, độ lệch) → luôn đúng 1 cửa sổ, vàng bảo toàn', async () => {
    let runs = 0;
    for (const host of [0, 1, 2]) {
      for (const first of [1, 2]) {
        for (const gap of [0, 1, 2, 3]) {
          for (const sameTick of [false, true]) {
            const r = rig();
            r.net.host = host;
            const a = first;
            const b = first === 1 ? 2 : 1;
            expect(r.e[a]!.offer(b, EMPTY, EMPTY)).toBe(true);
            if (!sameTick) for (let i = 0; i < gap; i++) await Promise.resolve();
            if (gap === 0 || sameTick) expect(r.e[b]!.offer(a, EMPTY, EMPTY)).toBe(true);
            else if (!r.e[b]!.offer(a, EMPTY, EMPTY)) {
              await flush(); // lời của bạn đã tới tay: không còn là mời chéo, bé ✔ như thường
              r.e[b]!.answer((r.ev[b]!.find((x) => x.type === 'offer') as { id: string }).id, true);
            }
            await flush();
            for (const i of [a, b]) {
              expect(r.ev[i]!.filter((x) => x.type === 'window')).toHaveLength(1);
              expect(r.ev[i]!.filter((x) => x.type === 'stopped')).toHaveLength(0);
            }
            const ids = new Set(r.ev.flat().filter((x) => x.type === 'window').map((x) => (x as { id: string }).id));
            expect(ids.size).toBe(1);
            const id = [...ids][0]!;
            expect(r.e[a]!.gold(id, 10, 500)).toBe(true);
            expect(r.e[b]!.gold(id, 20, 500)).toBe(true);
            await flush();
            expect(r.e[a]!.lock(id, true)).toBe(true);
            expect(r.e[b]!.lock(id, true)).toBe(true);
            await flush();
            await r.net.advance(TRADE_COUNT_MS);
            await flush();
            expect(r.v[a]!.commits).toBe(1);
            expect(r.v[b]!.commits).toBe(1);
            expect(goldTotal(r)).toBe(1000);
            expect(r.v[a]!.gold + r.v[b]!.gold).toBe(1000);
            runs++;
          }
        }
      }
    }
    expect(runs).toBeGreaterThanOrEqual(20);
  });
});

// ───────────── US-092-14 · đổi đồ trong tổ 6 (AC-092-14-1, 14-2, 14-4): nhiều đôi song song trong một phòng, mỗi bé ≤ 1 giao dịch

describe('TradeEngine · tổ 6 bé (US-092-14)', () => {
  interface R6 {
    net: Net;
    bag: Bag[];
    e: TradeEngine[];
    ev: TradeEvent[][];
    ids: Map<string, string>;
  }
  /** 6 bé, host = bé 0; bé i có W[i] + 100 vàng. `open` = các đôi (a, b) mở cửa sổ ngay. */
  async function rig6(open: [number, number][]): Promise<R6> {
    const net = new Net();
    net.online = new Set([0, 1, 2, 3, 4, 5]);
    const bag = [0, 1, 2, 3, 4, 5].map((i) => new Bag(new Set([itemKey(W[i]!)]), 100));
    const ev: TradeEvent[][] = bag.map(() => []);
    const e = bag.map((b, i) => {
      const eng = new TradeEngine(net.port(i), b, content);
      eng.on((x) => ev[i]!.push(x));
      return eng;
    });
    const r: R6 = { net, bag, e, ev, ids: new Map() };
    for (const [a, b] of open) {
      expect(e[a]!.offer(b, emptySideT(), emptySideT())).toBe(true);
      await flush();
      const id = (ev[b]!.find((x) => x.type === 'offer') as Extract<TradeEvent, { type: 'offer' }>).id;
      e[b]!.answer(id, true);
      await flush();
      r.ids.set(`${a}-${b}`, id);
    }
    return r;
  }
  const total6 = (r: R6) => ({ gold: r.bag.reduce((n, b) => n + b.gold, 0), all: [...r.bag.flatMap((b) => [...b.items])].sort().join() });
  const lock = async (r: R6, a: number, b: number, give: number) => {
    const id = r.ids.get(`${a}-${b}`)!;
    expect(r.e[a]!.put(id, W[a]!)).toBe(true);
    expect(r.e[b]!.gold(id, give, 100)).toBe(true);
    await flush();
    expect(r.e[a]!.lock(id, true)).toBe(true);
    expect(r.e[b]!.lock(id, true)).toBe(true);
    await flush();
  };

  it('AC-092-14-1: 3 đôi (0–1, 2–3, 4–5) đổi cùng lúc: mỗi đôi đủ hai pha, không lẫn escrow, tổng đồ + vàng bảo toàn, không nhân đôi', async () => {
    const r = await rig6([[0, 1], [2, 3], [4, 5]]);
    const before = total6(r);
    await lock(r, 0, 1, 10);
    await lock(r, 2, 3, 20);
    await lock(r, 4, 5, 30);
    expect(r.net.timers.filter((t) => !t.dead && t.at === TRADE_COUNT_MS)).toHaveLength(3); // mỗi đôi một bộ đếm riêng
    await r.net.advance(TRADE_COUNT_MS);
    for (const [a, b, g] of [[0, 1, 10], [2, 3, 20], [4, 5, 30]] as const) {
      const id = r.ids.get(`${a}-${b}`)!;
      expect([r.bag[a]!.state(id), r.bag[b]!.state(id)]).toEqual(['done', 'done']);
      expect(r.bag[a]!.trades.size).toBe(1); // chỉ giao dịch của đôi mình
      expect(r.bag[b]!.trades.size).toBe(1);
      expect(r.bag[a]!.trades.get(id)!.peer).toBe(String(b));
      expect(r.bag[b]!.trades.get(id)!.peer).toBe(String(a));
      expect(r.bag[a]!.items.has(itemKey(W[a]!))).toBe(false); // món sang bé b, đúng một chỗ
      expect(r.bag[b]!.items.has(itemKey(W[a]!))).toBe(true);
      expect(r.bag[b]!.gold).toBe(100 - g);
      expect(r.bag[a]!.gold).toBe(100 + g);
    }
    expect(total6(r)).toEqual(before);
    for (const i of [0, 1, 2, 3, 4, 5]) expect(r.ev[i]!.at(-1)!.type).toBe('done');
  });

  it('AC-092-14-2: bé A đang đổi với B → C xin A bị từ chối, A xin D bị từ chối; đôi A–B không bị ảnh hưởng', async () => {
    const r = await rig6([[0, 1]]);
    expect(r.e[2]!.offer(0, emptySideT(), emptySideT())).toBe(true); // C gửi, host từ chối (A bận)
    await flush();
    expect(r.ev[2]!.filter((x) => x.type === 'stopped')).toEqual([{ type: 'stopped', id: expect.any(String), why: 'no' }]);
    expect(r.ev[0]!.filter((x) => x.type === 'offer')).toHaveLength(0); // A không nhận lời nào thêm
    expect(r.e[0]!.offer(3, emptySideT(), emptySideT())).toBe(false); // A đã có giao dịch: chính A cũng không mở thêm
    expect(r.e[0]!.blockOf(1)).toBe('⏳');
    expect(r.e[4]!.blockOf(0)).toBe('⏳'); // bé khác thấy 🔁 tới A xám ⏳
    await r.net.advance(10); // tBusy tới nơi
    expect(r.e[4]!.blockOf(5)).toBe(null); // bé rảnh vẫn bấm được
    const before = total6(r);
    await lock(r, 0, 1, 10);
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.bag[0]!.state(r.ids.get('0-1')!)).toBe('done');
    expect(total6(r)).toEqual(before);
  });

  it('AC-092-14-4: một bé rớt mạng giữa đếm 10 s → chỉ đôi đó hủy (chưa giữ chỗ), hai đôi kia vẫn xong; không mất / nhân đôi', async () => {
    const r = await rig6([[0, 1], [2, 3], [4, 5]]);
    const before = total6(r);
    await lock(r, 0, 1, 10);
    await lock(r, 2, 3, 20);
    await lock(r, 4, 5, 30);
    await r.net.advance(TRADE_COUNT_MS - 1); // chưa tới 10 s
    expect(r.bag.every((b) => b.trades.size === 0)).toBe(true); // chưa giữ chỗ gì
    r.net.online.delete(3);
    r.net.roomChanged();
    await flush();
    await r.net.advance(1);
    await r.net.advance(TRADE_COUNT_MS);
    const idB = r.ids.get('2-3')!;
    expect(r.ev[2]!.some((x) => x.type === 'stopped')).toBe(true);
    expect(r.bag[2]!.state(idB)).toBe('none');
    expect(r.bag[3]!.state(idB)).toBe('none');
    expect(r.bag[2]!.items.has(itemKey(W[2]!))).toBe(true);
    expect(r.bag[2]!.gold).toBe(100);
    expect(r.bag[3]!.gold).toBe(100);
    for (const [a, b] of [[0, 1], [4, 5]] as const) {
      const id = r.ids.get(`${a}-${b}`)!;
      expect([r.bag[a]!.state(id), r.bag[b]!.state(id)]).toEqual(['done', 'done']);
    }
    expect(r.ev[0]!.some((x) => x.type === 'stopped')).toBe(false);
    expect(r.ev[4]!.some((x) => x.type === 'stopped')).toBe(false);
    expect(total6(r)).toEqual(before);
    // sau khi rớt, bé 2 mở lại được với bé còn mặt
    expect(r.e[2]!.offer(1, emptySideT(), emptySideT())).toBe(true);
  });

  it('AC-092-14-4: rớt SAU khi đã giữ chỗ (prep): không hoàn mù, nối lại hỏi bạn / host → xong đúng một lần; đôi khác không bị ảnh hưởng', async () => {
    const r = await rig6([[0, 1], [2, 3]]);
    const before = total6(r);
    await lock(r, 0, 1, 10);
    await lock(r, 2, 3, 20);
    r.net.intercept = (_f, to, k) => to === 3 && k === 'tDo'; // bé 3 (bên được mời, commit trước) mất tDo của đôi 2–3
    await r.net.advance(TRADE_COUNT_MS);
    const id01 = r.ids.get('0-1')!;
    expect([r.bag[0]!.state(id01), r.bag[1]!.state(id01)]).toEqual(['done', 'done']);
    const id23 = r.ids.get('2-3')!;
    expect(r.bag[2]!.state(id23)).toBe('prep');
    expect(r.bag[3]!.state(id23)).toBe('prep');
    r.net.intercept = null;
    r.net.roomChanged(); // nối lại: recover → tAsk → host trả tDo
    await flush();
    await r.net.advance(6000);
    r.net.roomChanged();
    await flush();
    await r.net.advance(1000);
    expect([r.bag[2]!.state(id23), r.bag[3]!.state(id23)]).toEqual(['done', 'done']);
    expect(total6(r)).toEqual(before);
    expect(r.bag.slice(0, 4).every((b) => b.trades.size === 1)).toBe(true); // mỗi bé trong đôi đúng 1 giao dịch (không nhân đôi)
  });
});

describe('FC-092-14-8 · quét mã đổi đồ', () => {
  it('không chat, không ô nhập chữ, không tiền thật / hộp may rủi, không dữ liệu cá nhân', async () => {
    const { readFileSync } = await import('node:fs');
    for (const f of ['./trade.ts', './tradeVault.ts', '../ui/trade.tsx', '../ui/tradeWindow.tsx', '../ui/friendList.tsx']) {
      const code = readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      expect(code, f).not.toMatch(/<input|<textarea|contentEditable|\bgacha\b|capsule|streak|localStorage|\bemail\b|\bpayment\b|\bpurchase\b/i);
    }
  });
});

// K-251229-379 · mọi đường huỷ đổi đồ (luật 14): vàng + đồ cả phòng bảo toàn, không bé nào kẹt giữ chỗ. Tổ 6, ba đôi (0–1, 2–3, 4–5), host = bé 0.
describe('TradeEngine · mọi đường huỷ bảo toàn vàng + đồ (K-251229-379)', () => {
  async function room3() {
    const net = new Net();
    net.online = new Set([0, 1, 2, 3, 4, 5]);
    const bag = [0, 1, 2, 3, 4, 5].map((i) => new Bag(new Set([itemKey(W[i]!)]), 100));
    const ev: TradeEvent[][] = bag.map(() => []);
    const e = bag.map((b, i) => {
      const eng = new TradeEngine(net.port(i), b, content);
      eng.on((x) => ev[i]!.push(x));
      return eng;
    });
    const ids: string[] = [];
    for (const [a, b] of [[0, 1], [2, 3], [4, 5]] as const) {
      expect(e[a]!.offer(b, emptySideT(), emptySideT())).toBe(true);
      await flush();
      const id = (ev[b]!.find((x) => x.type === 'offer') as Extract<TradeEvent, { type: 'offer' }>).id;
      e[b]!.answer(id, true);
      await flush();
      ids.push(id);
    }
    const sum = () => ({ gold: bag.reduce((n, b) => n + b.gold, 0), all: bag.flatMap((b) => [...b.items]).sort().join() });
    const fill = async (k: number, lock: boolean) => {
      const [a, b] = [[0, 1], [2, 3], [4, 5]][k]!;
      expect(e[a]!.put(ids[k]!, W[a]!)).toBe(true);
      expect(e[a]!.gold(ids[k]!, 20, 100)).toBe(true);
      expect(e[b]!.gold(ids[k]!, 10, 100)).toBe(true);
      await flush();
      if (lock) {
        expect(e[a]!.lock(ids[k]!, true) && e[b]!.lock(ids[k]!, true)).toBe(true);
        await flush();
      }
    };
    return { net, bag, e, ev, ids, sum, fill };
  }
  /** Sau sự kiện: nối lại hết, chạy giờ (30 s + hỏi lại 5 s) → không ai còn giữ chỗ / treo, tổng đúng. */
  async function settle(r: Awaited<ReturnType<typeof room3>>) {
    r.net.online = new Set([0, 1, 2, 3, 4, 5]);
    r.net.host = 0;
    r.net.on = true;
    r.net.phase = 'lobby';
    for (let i = 0; i < 8; i++) {
      r.net.roomChanged();
      await flush();
      r.net.wall += 6000; // giờ tường chạy theo (hỏi lại tAsk mỗi 5 s)
      await r.net.advance(6000);
    }
  }

  // [tên, giờ trong đếm (ms) hoặc -1 = chưa ✔]
  const STAGES: [string, number][] = [['trước đếm (chưa ✔)', -1], ['đầu đếm', 0], ['giữa đếm 5 s', 5000], ['sát hết đếm', TRADE_COUNT_MS - 1]];
  for (const seat of [2, 3]) {
    for (const [name, t] of STAGES) {
      it(`rớt mạng bé ${seat} (${seat === 2 ? 'bên mời' : 'bên được mời'}) ${name}: đôi đó huỷ chưa giữ chỗ, đôi kia xong, tổng bảo toàn`, async () => {
        const r = await room3();
        const before = r.sum();
        await r.fill(0, true);
        await r.fill(1, t >= 0);
        await r.fill(2, true);
        if (t > 0) await r.net.advance(t);
        r.net.online.delete(seat);
        r.net.roomChanged();
        await flush();
        await r.net.advance(TRADE_COUNT_MS * 3);
        expect(r.bag[2]!.trades.size + r.bag[3]!.trades.size).toBe(0); // chưa giữ chỗ
        expect([r.bag[0]!.state(r.ids[0]!), r.bag[4]!.state(r.ids[2]!)]).toEqual(['done', 'done']);
        const gold = r.bag.map((b) => b.gold);
        expect([gold[2], gold[3]]).toEqual([100, 100]); // đôi bị rớt không đổi gì
        await settle(r);
        expect(r.bag.every((b) => b.held.size === 0 && b.pending().length === 0)).toBe(true);
        expect(r.sum()).toEqual(before);
        expect(r.bag.map((b) => b.gold)).toEqual(gold);
      });
    }
    it(`rớt mạng bé ${seat} SAU giữ chỗ (mất tReady): host huỷ, bé rớt nối lại nghe tStop → hoàn; tổng bảo toàn`, async () => {
      const r = await room3();
      const before = r.sum();
      await r.fill(1, true);
      r.net.intercept = (f, _t, k) => f === seat && k === 'tReady';
      await r.net.advance(TRADE_COUNT_MS);
      r.net.online.delete(seat);
      r.net.roomChanged();
      await flush();
      await r.net.advance(TRADE_COUNT_MS * 3);
      r.net.intercept = null;
      await settle(r);
      expect(r.bag.every((b) => b.held.size === 0 && b.pending().length === 0)).toBe(true);
      expect(r.bag[2]!.trades.get(r.ids[1]!)?.state === 'done' || r.bag[3]!.trades.get(r.ids[1]!)?.state === 'done').toBe(false);
      expect(r.sum()).toEqual(before);
      expect([r.bag[2]!.gold, r.bag[3]!.gold]).toEqual([100, 100]);
    });
  }
  it('rớt mạng bé 2 (bên mời, commit sau) SAU khi bé 3 đã commit: nối lại → tDo → xong đúng một lần, bảo toàn', async () => {
    const r = await room3();
    const before = r.sum();
    await r.fill(1, true);
    r.net.intercept = (_f, to, k) => to === 2 && k === 'tDo';
    await r.net.advance(TRADE_COUNT_MS);
    expect(r.bag[3]!.state(r.ids[1]!)).toBe('done');
    r.net.online.delete(2);
    r.net.roomChanged();
    await flush();
    r.net.intercept = null;
    await settle(r);
    expect([r.bag[2]!.state(r.ids[1]!), r.bag[3]!.state(r.ids[1]!)]).toEqual(['done', 'done']);
    expect(r.bag.every((b) => b.held.size === 0 && b.pending().length === 0)).toBe(true);
    expect(r.sum()).toEqual(before);
    expect([r.bag[2]!.gold, r.bag[3]!.gold]).toEqual([100 - 20 + 10, 100 + 20 - 10]);
  });
  it('rớt mạng bé 3 (bên được mời, commit trước) SAU khi đã commit nhưng host chưa nhận tDone: bé 2 vẫn commit khi gặp lại; bảo toàn', async () => {
    const r = await room3();
    const before = r.sum();
    await r.fill(1, true);
    r.net.intercept = (f, _t, k) => f === 3 && k === 'tDone';
    await r.net.advance(TRADE_COUNT_MS);
    r.net.online.delete(3);
    r.net.roomChanged();
    await flush();
    await r.net.advance(TRADE_DONE_MS + 1000); // host hết 30 s: deal đóng
    r.net.intercept = null;
    await settle(r);
    expect([r.bag[2]!.state(r.ids[1]!), r.bag[3]!.state(r.ids[1]!)]).toEqual(['done', 'done']);
    expect(r.sum()).toEqual(before);
  });

  // Các đường huỷ chung cả phòng: mọi đôi chưa giữ chỗ huỷ hết, không ai mất / thêm gì.
  const PATHS: [string, (r: Awaited<ReturnType<typeof room3>>) => void][] = [
    ['tắt công tắc phụ huynh của chủ phòng', (r) => (r.net.on = false)],
    ['rời làng / vào ván (canTrade sai)', (r) => (r.net.phase = 'started')],
    ['chủ phòng đổi sang bé 1', (r) => (r.net.host = 1)],
    ['chủ phòng rớt mạng', (r) => r.net.online.delete(0)],
  ];
  for (const [name, act] of PATHS) {
    for (const [sn, t] of STAGES) {
      it(`${name} · ${sn}: huỷ hết, chưa giữ chỗ, đồ + vàng nguyên vẹn`, async () => {
        const r = await room3();
        const before = r.sum();
        const gold = r.bag.map((b) => b.gold);
        for (let k = 0; k < 3; k++) await r.fill(k, t >= 0);
        if (t > 0) await r.net.advance(t);
        act(r);
        r.net.roomChanged();
        await flush();
        await r.net.advance(TRADE_COUNT_MS * 3);
        expect(r.bag.every((b) => b.trades.size === 0)).toBe(true);
        expect(r.bag.map((b) => b.gold)).toEqual(gold);
        await settle(r);
        expect(r.bag.every((b) => b.held.size === 0 && b.pending().length === 0)).toBe(true);
        expect(r.sum()).toEqual(before);
      });
    }
  }
  it('hết giờ: bé mời mà bạn không ✔ trong 30 s → huỷ cả hai, chưa giữ chỗ, tổng nguyên (bạn bận đã có ở AC-092-14-2)', async () => {
    const net = new Net();
    const bag = [new Bag(new Set([itemKey(W[0]!)]), 100), new Bag(new Set([itemKey(W[1]!)]), 100)];
    const e = bag.map((b, i) => new TradeEngine(net.port(i), b, content));
    const ev: TradeEvent[][] = [[], []];
    e.forEach((x, i) => x.on((y) => ev[i]!.push(y)));
    expect(e[0]!.offer(1, ITEM, GOLD)).toBe(true);
    await flush();
    await net.advance(TRADE_ANSWER_MS);
    expect(ev[0]!.some((x) => x.type === 'stopped')).toBe(true);
    expect(ev[1]!.some((x) => x.type === 'stopped')).toBe(true);
    expect(bag.map((b) => [b.gold, b.items.size, b.trades.size])).toEqual([[100, 1, 0], [100, 1, 0]]);
  });
});

describe('K-260101-156 · bản lưu đang kẹt từ 0.9.6–1.0.0 mở ở bản mới', () => {
  // Bé 0 (mời, đưa món, không có cờ tự hoàn) còn `prep`; bé 1 ở đúng chỗ cũ. Chỉ sổ của bé 1 cho biết cuộc đổi đi tới đâu.
  const old = async (peer: 'none' | 'prep' | 'void' | 'done') => {
    const r = rig();
    r.net.code = 'S'; // phòng mới, chủ phòng không biết cuộc đổi cũ
    r.net.host = 2;
    for (const i of [0, 1, 2]) swap(r, i);
    r.v[0]!.hasItem = false;
    r.v[0]!.trades.set('R-1', { state: 'prep', peer: '1', at: r.net.wall, give: 0, got: price, canExpire: false });
    if (peer !== 'none') r.v[1]!.trades.set('R-1', { state: peer, peer: '0', at: r.net.wall, give: price, got: 0, canExpire: true });
    if (peer === 'prep' || peer === 'done') r.v[1]!.gold -= price;
    if (peer === 'done') r.v[1]!.gotItem = 1;
    const meet = async () => {
      r.net.wall += 25 * 3_600_000;
      for (const i of [0, 1, 2]) swap(r, i);
      r.net.roomChanged();
      await flush();
    };
    await meet();
    await meet(); // lần hai: không đổi gì thêm
    const items = Number(r.v[0]!.hasItem) + r.v[1]!.gotItem + Number(r.v[0]!.state('R-1') === 'prep');
    expect(items).toBe(1);
    expect(r.v[1]!.gold + (r.v[0]!.state('R-1') === 'done' ? price : 0)).toBe(500);
    return r.v[0]!.state('R-1');
  };
  it('bạn còn giữ / đã huỷ → trả đồ; bạn đã nhận → không trả, chốt nốt', async () => {
    expect(await old('prep')).toBe('void');
    expect(await old('void')).toBe('void');
    expect(await old('done')).toBe('done');
  });
  it('bạn không có sổ (chưa giữ, đổi nhân vật hay người khác ngồi chỗ đó) → GIỮ NGUYÊN: không phân biệt được, trả mù có thể nhân đôi', async () => {
    expect(await old('none')).toBe('prep');
  });
  it('bên tự hoàn (đưa vàng, được mời) quá 24 giờ → trả đúng một lần dù không gặp bạn', async () => {
    const r = rig();
    r.v[1]!.gold -= price;
    r.v[1]!.trades.set('R-1', { state: 'prep', peer: '0', at: r.net.wall, give: price, got: 0, canExpire: true });
    r.net.online.delete(0);
    r.net.wall += 25 * 3_600_000;
    swap(r, 1);
    swap(r, 1);
    await flush();
    expect([r.v[1]!.state('R-1'), r.v[1]!.gold]).toEqual(['void', 500]);
  });
});

// K-260101-156: cắt mạng / tắt app ở MỌI bước của một cuộc đổi (món ↔ vàng) — không mất, không nhân đôi, cuối cùng không bé nào bị giữ đồ.
const POINTS = ['tPrep>b', 'tPrep>a', 'tReady<b', 'tReady<a', 'tDo>b', 'tDone<b', 'tDo>a', 'tDone<a'] as const;
const A = 0,
  B = 1;

const cutTotals = (r: Rig) => {
  const held = (i: number) => [...r.v[i]!.trades.values()].filter((t) => t.state === 'prep');
  return {
    gold: r.v[A]!.gold + r.v[B]!.gold + [A, B].reduce((s, i) => s + held(i).reduce((x, t) => x + t.give, 0), 0),
    items: Number(r.v[A]!.hasItem) + held(A).filter((t) => t.give === 0).length + r.v[B]!.gotItem,
  };
};

async function run(point: (typeof POINTS)[number], victim: number, host: number, migrate: boolean) {
  const r = rig();
  const open = (i: number) => {
    r.e[i]!.close();
    r.e[i] = new TradeEngine(r.net.port(i), r.v[i]!, content);
  };
  r.net.host = host;
  for (const i of [0, 1, 2]) open(i);
  // Lời mời + ✔✔ trên tin thật (bỏ qua bản ghi sự kiện của engine đầu).
  let id = '';
  r.e[B]!.on((e) => e.type === 'offer' && (id = e.id));
  r.e[A]!.offer(B, ITEM, GOLD);
  await flush();
  r.e[B]!.answer(id, true);
  await flush();
  r.e[A]!.answer(id, true);
  await flush();

  let cut = false;
  const kill = () => {
    cut = true;
    r.net.online.delete(victim);
    r.e[victim]!.close(); // tắt app: mất hết trí nhớ, chỉ còn bản lưu
  };
  const [kind, side] = [point.slice(0, point.search(/[<>]/)), point.endsWith('a') ? A : B];
  const down = point.includes('>');
  r.net.intercept = (from, to, k) => {
    if (cut) return false;
    if (k !== kind || (down ? to : from) !== side) return false;
    kill();
    return true;
  };
  // Tin host gửi cho chính mình không qua mạng: móc thêm ở bản lưu để vẫn cắt đúng bước.
  const v = r.v[side]!;
  const prepare = v.prepare.bind(v), commit = v.commit.bind(v);
  v.prepare = async (a) => {
    if (!cut && side === host && point.startsWith('tPrep')) return (kill(), false);
    const ok = await prepare(a);
    if (!cut && side === host && point.startsWith('tReady')) kill();
    return ok;
  };
  v.commit = async (x) => {
    if (!cut && side === host && point.startsWith('tDo>')) return (kill(), false);
    const ok = await commit(x);
    if (!cut && side === host && point.startsWith('tDone')) kill();
    return ok;
  };

  const settle = async () => {
    r.net.wall += 6000;
    r.net.roomChanged();
    await flush();
  };
  const before = cutTotals(r);
  await r.net.advance(TRADE_COUNT_MS);
  await settle();
  await r.net.advance(TRADE_READY_MS);
  await r.net.advance(TRADE_DONE_MS);
  r.net.intercept = null;
  if (cut && migrate && victim === host) {
    r.net.host = [0, 1, 2].find((i) => i !== victim)!;
    await settle();
  }
  if (cut) {
    r.net.online.add(victim);
    open(victim);
  }
  for (let k = 0; k < 4; k++) await settle();
  const mid = cutTotals(r);
  // Tối hôm sau hai bé gặp lại ở phòng mới.
  r.net.wall += 25 * 3_600_000;
  r.net.code = 'S';
  r.net.host = 2;
  for (const i of [0, 1, 2]) open(i);
  for (let k = 0; k < 4; k++) await settle();
  return { r, id, before, mid, end: cutTotals(r), state: [r.v[A]!.state(id), r.v[B]!.state(id)] as const, cut };
}

describe('K-260101-156 cắt ở mọi bước đổi đồ', () => {
  const start = { gold: 500, items: 1 };
  for (const point of POINTS)
    for (const victim of [0, 1, 2])
      for (const host of [2, 0, 1])
        for (const migrate of victim === host ? [false, true] : [false]) {
          it(`${point} · tắt máy ${'abc'[victim]} · chủ phòng ${'abc'[host]}${migrate ? ' · đổi chủ' : ''}`, async () => {
            const x = await run(point, victim, host, migrate);
            expect(x.mid).toEqual(start);
            expect(x.end).toEqual(start);
            expect(x.state).not.toContain('prep');
            expect(x.r.v[A]!.commits).toBe(x.r.v[B]!.commits); // cả hai xong, hoặc cả hai không
          });
        }
});

// K-260101-470: máy chủ phòng dựng lại bộ đổi đồ (làng chung → sảnh) khi một đôi đang giữ chỗ.
describe('đổi đồ khi chủ phòng rời làng chung về sảnh (K-260101-470)', () => {
  it('đang giữ chỗ chưa chốt: bộ mới trả lời «dừng», đồ và vàng về đủ, không ai còn treo', async () => {
    const r = rig();
    r.net.host = 2;
    r.net.intercept = (from, _to, k) => from === 0 && k === 'tReady'; // chủ chưa nhận đủ hai «đã giữ»
    const id = await toCount(r);
    await r.net.advance(TRADE_COUNT_MS);
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['prep', 'prep']);
    swap(r, 2);
    r.net.intercept = null;
    for (let i = 0; i < 3; i++) {
      r.net.roomChanged();
      await flush();
      r.net.wall += 6000;
      await r.net.advance(6000);
    }
    expect([r.v[0]!.state(id), r.v[1]!.state(id)]).toEqual(['void', 'void']);
    expect([r.v[0]!.hasItem, r.v[1]!.gold]).toEqual([true, 500]);
  });
});
