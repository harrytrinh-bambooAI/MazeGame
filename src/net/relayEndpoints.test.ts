import { describe, expect, it } from 'vitest';
import { AppMsg, ClientMsg, Code, ErrCode, ServerMsg } from './protocol';
import { FakeNetwork } from './fake';
import { LanSession, netChoices, probeLanPing, relayEndpoints } from './session';

const loc = (search = '') => ({ protocol: 'https:', host: 'game.test', search });
const INET = 'wss://mca-relay.fly.dev/lan';

describe('relayEndpoints (bảng §1.6)', () => {
  it('không biến, không ping → rỗng (chỉ còn thử tay)', () => {
    expect(relayEndpoints({ loc: loc(), internetOn: true, lanPing: false })).toEqual([]);
  });
  it('có ping, không biến → chỉ LAN như 0.4.0', () => {
    expect(relayEndpoints({ loc: loc(), internetOn: true, lanPing: true })).toEqual([{ kind: 'lan', url: 'wss://game.test/lan' }]);
  });
  it('có biến + công tắc bật, không ping → chỉ Internet (Vercel)', () => {
    expect(relayEndpoints({ loc: loc(), relayUrl: INET, internetOn: true, lanPing: false })).toEqual([{ kind: 'internet', url: INET }]);
  });
  it('có cả hai → LAN rồi Internet', () => {
    expect(relayEndpoints({ loc: loc(), relayUrl: INET, internetOn: true, lanPing: true }).map((e) => e.kind)).toEqual(['lan', 'internet']);
  });
  it('công tắc tắt → bỏ Internet, giữ LAN', () => {
    expect(relayEndpoints({ loc: loc(), relayUrl: INET, internetOn: false, lanPing: true }).map((e) => e.kind)).toEqual(['lan']);
    expect(relayEndpoints({ loc: loc(), relayUrl: INET, internetOn: false, lanPing: false })).toEqual([]);
  });
  it('biến rỗng/sai dạng → bỏ', () => {
    for (const relayUrl of ['', '  ', undefined, 'http://x/lan', 'javascript:alert(1)']) {
      expect(relayEndpoints({ loc: loc(), relayUrl, internetOn: true, lanPing: false })).toEqual([]);
    }
  });
  it('?lan=host:port → chỉ [lan], bỏ qua ping/Internet', () => {
    expect(relayEndpoints({ loc: loc('?lan=192.168.1.5:8787'), relayUrl: INET, internetOn: true, lanPing: false })).toEqual([{ kind: 'lan', url: 'wss://192.168.1.5:8787/lan' }]);
  });
  it('probeLanPing: 204 = có; 404 hoặc lỗi mạng = không', async () => {
    expect(await probeLanPing(async () => ({ status: 204 }))).toBe(true);
    expect(await probeLanPing(async () => ({ status: 404 }))).toBe(false);
    expect(await probeLanPing(async () => Promise.reject(new Error('x')))).toBe(false);
  });
});

describe('protocol v4 (khai báo)', () => {
  it('mã 4 hoặc 6 số, không 5 số, không chữ', () => {
    for (const c of ['4827', '482716']) expect(Code.safeParse(c).success).toBe(true);
    for (const c of ['482', '48271', '4827160', '48a716']) expect(Code.safeParse(c).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'join', code: '482716' }).success).toBe(true);
  });
  it('ErrCode wait + s; to:all; lock.party', () => {
    expect(ErrCode.safeParse('wait').success).toBe(true);
    expect(ServerMsg.safeParse({ t: 'err', c: 'wait', s: 42 }).success).toBe(true);
    expect(ServerMsg.safeParse({ t: 'err', c: 'nocode' }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'm', to: 'all', d: { k: 'pick', r: 'forest' } }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'm', to: 'x', d: { k: 'ready', on: true } }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'lock', on: true, party: [0, 2] }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'lock', on: true }).success).toBe(true);
  });
  it('pick / count / wait', () => {
    expect(AppMsg.safeParse({ k: 'pick', r: 'forest', lv: 3 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'pick', r: 'x'.repeat(25) }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'count', r: 'forest', party: [0, 1], at: 1234567 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'count', cancel: true }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'count', r: 'forest', party: [], at: 1 }).success).toBe(false); // 1 chỗ hợp lệ từ TECH-102 mục 2.3 (một bé bấm 🚀)
    expect(AppMsg.safeParse({ k: 'wait', r: 'mine' }).success).toBe(true);
  });
  it('tin giao dịch: đúng dạng qua, quá 20 món / vàng âm bị từ chối', () => {
    const item = { id: 'sword_1', rarity: 'rare', lv: 4, lines: [{ s: 'atk', v: 3 }] };
    expect(AppMsg.safeParse({ k: 'tOffer', to: 1, give: { items: [item], gold: 0 }, want: { items: [], gold: 50 } }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'tOffer', to: 1, give: { items: Array(21).fill(item), gold: 0 }, want: { items: [], gold: 0 } }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'tOffer', to: 1, give: { items: Array(20).fill(item), gold: 0 }, want: { items: [], gold: 0 } }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'tOffer', to: 1, give: { items: [], gold: -1 }, want: { items: [], gold: 0 } }).success).toBe(false);
    for (const k of ['tAns', 'tReady']) expect(AppMsg.safeParse({ k, id: 'a-1-xyz', ok: true }).success).toBe(true);
    for (const k of ['tPrep', 'tDo', 'tDone', 'tAsk']) expect(AppMsg.safeParse({ k, id: 'a-1-xyz' }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'tStop', id: 'a', why: 'fail' }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'tStop', id: 'a', why: 'zz' }).success).toBe(false);
  });
});

describe('LanSession.kind', () => {
  const mk = (kind?: 'lan' | 'internet') => new LanSession({ url: 'ws://x/lan', ...(kind ? { kind } : {}), WebSocketCtor: new FakeNetwork().WebSocketCtor, hero: { cls: 'guardian', g: 'm', lv: 1 } });
  it("mặc định 'lan' (tương thích), nhận 'internet'", () => {
    expect(mk().kind).toBe('lan');
    expect(mk('internet').kind).toBe('internet');
  });
});

describe('netChoices (DES-NET-01 §3)', () => {
  const st = (i: Parameters<typeof netChoices>[0]) => netChoices(i).map((c) => `${c.kind}:${c.state}`);
  it('luôn trả cả hai cách kèm lý do', () => {
    expect(st({ loc: loc(), internetOn: true, lanPing: false })).toEqual(['lan:noserver', 'internet:nobuild']);
    expect(st({ loc: loc(), relayUrl: INET, internetOn: true, lanPing: true })).toEqual(['lan:ok', 'internet:ok']);
    expect(st({ loc: loc(), relayUrl: INET, internetOn: false, lanPing: true })).toEqual(['lan:ok', 'internet:parent']);
    expect(st({ loc: loc(), relayUrl: INET, internetOn: true, lanPing: false, online: false })).toEqual(['lan:noserver', 'internet:offline']);
  });
  it('?lan= → LAN ok dù không ping; nobuild thắng parent', () => {
    expect(st({ loc: loc('?lan=1.2.3.4:8787'), internetOn: false, lanPing: false })).toEqual(['lan:ok', 'internet:nobuild']);
  });
  it('probeLanPing quá giờ = không có máy chủ (không kẹt)', async () => {
    expect(await probeLanPing(() => new Promise(() => {}), 20)).toBe(false);
  });
});
