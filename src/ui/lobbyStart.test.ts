// K-251231-707 P7 (đột biến M9): sảnh THẬT (`lobby.tsx` → `setStarter`) không ra `start` khi ghế Dược Sĩ / Sát Thủ mà khách thiếu cờ.
// Không có DOM: thay hook của preact bằng ô nhớ tối giản rồi gọi thẳng component; phiên LanSession thật trên relay giả.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, type StartInfo } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { Lobby, lockedCard } from './lobby';

const hooks = vi.hoisted(() => ({ slots: [] as unknown[], i: 0, effects: [] as (() => unknown)[] }));
vi.mock('preact/hooks', () => {
  const slot = <T,>(init: () => T): [T, (v: unknown) => void] => {
    const k = hooks.i++;
    if (!(k in hooks.slots)) hooks.slots[k] = init();
    return [hooks.slots[k] as T, (v) => void (hooks.slots[k] = typeof v === 'function' ? (v as (p: unknown) => unknown)(hooks.slots[k]) : v)];
  };
  return {
    useState: (v: unknown) => slot(() => (typeof v === 'function' ? (v as () => unknown)() : v)),
    useRef: (v: unknown) => slot(() => ({ current: v }))[0],
    useMemo: (f: () => unknown) => f(),
    useCallback: (f: unknown) => f,
    useEffect: (f: () => unknown) => void hooks.effects.push(f),
    useLayoutEffect: (f: () => unknown) => void hooks.effects.push(f),
  };
});
vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

const SUM = SeatSummary.parse({ stats: { hp: 100, mana: 50, atk: 10, def: 2, speed: 200, critRate: 0, critDamage: 1.5 }, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
vi.mock('@/party/summary', async (orig) => ({ ...(await orig<typeof import('@/party/summary')>()), buildSummary: () => SUM }));

const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};

beforeAll(() => {
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'x', search: '' });
});
afterAll(() => vi.unstubAllGlobals());

/** Host (bé `cls`, máy đủ cờ) + một khách pháp sư; trả về hàm dựng ván mà sảnh đã đăng ký. */
async function starterOf(cls: 'alchemist' | 'assassin' | 'beastmaster', guestFlags: { cls2?: boolean; cls3?: boolean; cls4?: boolean }) {
  const net = new FakeNetwork();
  const mk = (hero: string, flags: { cls2?: boolean; cls3?: boolean; cls4?: boolean }) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: hero, g: 'm', n: hero, lv: 10 }, summary: SUM, pingMs: 1000, graceMs: 20_000, ...flags });
  const host = mk(cls, { cls2: true, cls3: true, cls4: true });
  host.create();
  await flush();
  const guest = mk('mage', guestFlags);
  guest.join(host.room.code!);
  await flush();
  let starter: ((party: number[], r: string) => StartInfo | null) | null = null;
  host.setStarter = (fn) => void (starter = fn);
  const char = { id: 'c1', name: 'Bong', classId: cls, gender: 'm', level: 10, updatedAt: 1, unlockedRegions: [], flags: {} };
  const state = { characters: [char], settings: { internetPlay: true } };
  const app = {
    collectLate: async () => {},
    content: getContent(),
    newMazeId: () => 'gen:forest:x',
    store: { get: () => state, subscribe: () => () => {} },
    lobbySess: { kind: 'internet' },
    takeLobbySession: () => host,
    service: { openCharacter: async () => {}, view: () => ({ character: char, items: new Map() }) },
    coop: false,
    party6: false,
    cls2: true,
    cls3: true,
    cls4: true,
    toast: () => {},
  };
  hooks.slots = [];
  const render = () => {
    hooks.i = 0;
    hooks.effects = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as { type: (p: unknown) => unknown; props: unknown };
    outer.type(outer.props);
    for (const f of hooks.effects) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM (bàn phím, đọc to) không liên quan */
      }
    }
  };
  render();
  await flush(); // tóm tắt nhân vật tới
  render(); // hostRef nhận tóm tắt
  const party = host.room.members.map((m) => m.seat);
  expect(party).toHaveLength(2);
  return () => starter!(party, 'forest');
}

describe('K-707 P7 · sảnh không ra start khi khách thiếu cờ nghề mới', () => {
  it('Dược Sĩ: khách đủ cờ → có start; khách thiếu `cls3` → không', async () => {
    expect((await starterOf('alchemist', { cls3: true }))()?.seats).toHaveLength(2);
    expect((await starterOf('alchemist', {}))()).toBeNull();
  });
  it('Sát Thủ: khách đủ cờ → có start; khách thiếu `cls2` → không', async () => {
    expect((await starterOf('assassin', { cls2: true }))()?.seats).toHaveLength(2);
    expect((await starterOf('assassin', {}))()).toBeNull();
  });
  it('Gọi Thú: khách đủ cờ → có start; khách thiếu `cls4` (0.9.8) → không', async () => {
    expect((await starterOf('beastmaster', { cls4: true }))()?.seats).toHaveLength(2);
    expect((await starterOf('beastmaster', { cls2: true, cls3: true }))()).toBeNull();
  });
});

describe('K-251231-969 (S4) · thẻ bé bị khoá trong phòng đọc đúng tên nghề', () => {
  it('Gọi Thú và Sát Thủ đọc đúng nghề của mình; Dược Sĩ giữ chỉ «khoá» (PD-671)', () => {
    const of = (classId: string) => lockedCard(getContent(), { id: 'c1', name: 'Bong', classId });
    expect(of('beastmaster')).toEqual({ testid: 'char-cls4-lock-c1', label: 'Bong, cập nhật game để chơi Người Gọi Thú' });
    expect(of('assassin')).toEqual({ testid: 'char-cls2-lock-c1', label: 'Bong, cập nhật game để chơi Sát Thủ' });
    expect(of('alchemist')).toEqual({ testid: 'char-cls3-lock-c1', label: 'Bong, khoá' });
  });
});
