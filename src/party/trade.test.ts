// T2 · điều phối đổi đồ ở host + phục hồi tAsk (INTERNET-PLAY §4.2/§4.4). Mạng và đồng hồ giả; kho đồ giả mô hình đúng ngữ nghĩa
// prepare/commit/abort của lệnh domain (đã kiểm thật ở src/services/local/trade.test.ts).
import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { getTemplate, rollItemSpec } from '@/domain/items/items';
import { itemToWire, tradePriceTiers } from '@/domain/trade/trade';
import type { AppMsg, ItemWire, TradeSide } from '@/net/protocol';
import { checkOffer, TRADE_ANSWER_MS, TRADE_COUNT_MS, TRADE_READY_MS, TradeEngine, type TradeEvent, type TradePort, type TradeVault } from './trade';

const content = getContent();
const spec = rollItemSpec(content, new Rng('t2'), { template: getTemplate(content, 'forest_helmet'), level: 5, rarity: 'rare', forClass: 'guardian' });
const wire: ItemWire = itemToWire({ ...spec, sparkle: false });
const price = tradePriceTiers(content, spec)[0]!;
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
  port(me: number): TradePort {
    return {
      me: () => me,
      host: () => this.host,
      canTrade: () => this.phase === 'lobby' && !this.legacy,
      enabled: () => this.on,
      present: (s) => this.online.has(s),
      online: () => this.online.has(me),
      send: (d, to) => {
        this.log.push({ from: me, to, k: d.k });
        if (this.intercept?.(me, to, d.k)) return;
        if (!this.online.has(me) || !this.online.has(to)) return;
        void Promise.resolve().then(() => this.apps.get(to)?.forEach((f) => f(me, d)));
      },
      roomCode: () => this.code,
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

  it('đề nghị sai luật PD-478 (21 món, vàng ngoài 0..999 999, rỗng, mẫu lạ) bị chặn; 20 món + vàng hai bên, giá tự do thì qua', () => {
    expect(checkOffer(content, { items: Array(21).fill(wire), gold: 0 }, GOLD)).toBe(false);
    expect(checkOffer(content, { items: Array(20).fill(wire), gold: 5 }, { items: Array(20).fill(wire), gold: 999_999 })).toBe(true);
    expect(checkOffer(content, ITEM, { items: [], gold: 1_000_000 })).toBe(false);
    expect(checkOffer(content, ITEM, { items: [], gold: -1 })).toBe(false);
    expect(checkOffer(content, ITEM, { items: [], gold: price + 1 })).toBe(true);
    expect(checkOffer(content, ITEM, { items: [], gold: 0 })).toBe(true); // một bên cho không
    expect(checkOffer(content, { items: [], gold: 0 }, { items: [], gold: 0 })).toBe(false); // rỗng cả hai
    expect(checkOffer(content, { items: [{ ...wire, id: 'la' }], gold: 0 }, GOLD)).toBe(false);
    expect(checkOffer(content, ITEM, GOLD)).toBe(true);
    expect(checkOffer(content, GOLD, ITEM)).toBe(true);
  });

  it('PD-478: đếm ngược 10 s (không phải 5 s): sự kiện count ms = 10 000; 9 999 ms chưa tPrep, đủ 10 000 ms mới giữ chỗ', async () => {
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
    expect(r.v[0]!.state(id)).toBe('void');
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
    expect(r.v[0]!.state(id)).toBe('void');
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
    expect(r.v[0]!.state(id)).toBe('void');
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
