// B-K-251229-319 · US-091-15: giao thức chơi chung cho cỗ máy — cờ `eng` trong hello.f, loadout trong tóm tắt ghế (AC-091-15-1, 15-5; FC-15-8). Phần có sim: src/party/engNet.test.ts (luật phân lớp: net không import sim).
import { AppMsg, ENG_FLAG, EngLoadout, SeatSummary, parseAppMsg } from './protocol';
import { FakeNetwork } from './fake';
import { LanSession } from './session';

const KINDS_090 = ['count', 'elig', 'emote', 'end', 'hello', 'helpUse', 'home', 'iAsk', 'iCard', 'in', 'inv', 'invAns', 'need', 'pick', 'ping', 'potion', 'ready', 'seat', 'snap', 'sp', 'start', 'tAns', 'tAsk', 'tBusy', 'tCount', 'tDo', 'tDone', 'tGold', 'tLock', 'tOffer', 'tPrep', 'tPut', 'tReady', 'tStop', 'tTake', 'wait'];
const LOADOUT = { id: 'set_nhay', t: 2, s: 2, kind: 'spread', params: { jumps: 4, growMul: 1.1, decay: 0.1, range: 3 } };
const SUM = { stats: { hp: 1 }, weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 };

describe('US-091-15 · cờ `eng` và loadout (AC-1, FC-8)', () => {
  it('cờ "eng" hợp lệ trong hello.f; không thêm loại tin mới (danh sách loại tin giữ nguyên, PROTOCOL_VERSION giữ 6)', () => {
    expect(ENG_FLAG).toBe('eng');
    expect(AppMsg.safeParse({ k: 'hello', hero: { cls: 'guardian', g: 'm', lv: 1 }, f: ['mid', 'vlg', 'soc', ENG_FLAG] }).success).toBe(true);
    const kinds = AppMsg.options.map((o) => (o.shape as { k: { value: string } }).k.value).sort();
    expect(kinds).toEqual(KINDS_090);
  });

  it('loadout = Lối + tầng + ⭐ + số đã tính; từ chối sai dạng', () => {
    expect(EngLoadout.safeParse(LOADOUT).success).toBe(true);
    expect(EngLoadout.safeParse({ ...LOADOUT, params: { jumps: Infinity } }).success).toBe(false);
    expect(EngLoadout.safeParse({ ...LOADOUT, params: { jumps: 'x' } }).success).toBe(false);
    expect(EngLoadout.safeParse({ ...LOADOUT, t: 9 }).success).toBe(false);
    expect(EngLoadout.safeParse({ ...LOADOUT, s: -1 }).success).toBe(false);
    expect(EngLoadout.safeParse({ ...LOADOUT, id: '' }).success).toBe(false);
    expect(EngLoadout.safeParse({ ...LOADOUT, params: Object.fromEntries(Array.from({ length: 17 }, (_, i) => [`p${i}`, 1])) }).success).toBe(false);
  });

  it('SeatSummary mang loadout trong `eng`; host cũ (schema không có `eng`) bỏ qua, không lỗi (AC-5, FC-8)', () => {
    expect(SeatSummary.parse({ ...SUM, eng: LOADOUT }).eng).toEqual(LOADOUT);
    expect(SeatSummary.parse({ ...SUM, eng: null }).eng).toBeNull();
    expect('eng' in SeatSummary.parse(SUM)).toBe(false); // cờ tắt: không thêm khoá nào
    const oldShape = SeatSummary.omit({ eng: true });
    expect(oldShape.safeParse({ ...SUM, eng: LOADOUT }).success).toBe(true);
    expect('eng' in oldShape.parse({ ...SUM, eng: LOADOUT })).toBe(false);
  });

  it('hello.f có "eng" chỉ khi tóm tắt mang `eng` (cờ tắt → y như 0.9.0)', () => {
    const net = new FakeNetwork();
    const mk = (summary?: object) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', lv: 1 }, summary: summary as SeatSummary });
    const f = (s: LanSession) => (s as unknown as { helloMsg(): { f?: string[] } }).helloMsg().f;
    expect(f(mk())).toEqual(['mid', 'vlg', 'soc']);
    expect(f(mk(SUM))).toEqual(['mid', 'vlg', 'soc']);
    expect(f(mk({ ...SUM, eng: null }))).toEqual(['mid', 'vlg', 'soc', 'eng']);
    expect(f(mk({ ...SUM, eng: LOADOUT }))).toEqual(['mid', 'vlg', 'soc', 'eng']);
  });

  it('`snap` mang sự kiện `eng` vẫn hợp lệ (ev là record tự do, không loại tin mới)', () => {
    expect(parseAppMsg({ k: 'snap', n: 1, d: {}, ev: [{ type: 'eng', s: 0, k: 'spread', n: 1, p: [1, 2] }] })).not.toBeNull();
  });
});
