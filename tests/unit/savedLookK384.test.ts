// K-260101-384 lỗi 3 (G-8-8, Q-6): hình nhỏ «↩ Về đội» vẽ đúng bé đang mang nghề. Đội được lưu kèm `lk`, sảnh truyền `lk` cho chân dung.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession, SAVED_SEAT_KEY, type SeatStorage } from '@/net/session';
import { Lobby } from '@/ui/lobby';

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
    // Chỉ chạy lại khi deps đổi, như preact: nếu không thì `useEffect(closePanel, …)` đóng màn chọn ở mỗi lần vẽ.
    useEffect: effect,
    useLayoutEffect: effect,
  };
  function effect(f: () => unknown, deps?: unknown[]) {
    const seen = slot<{ deps?: unknown[] | undefined }>(() => ({}))[0];
    if (deps && seen.deps && deps.length === seen.deps.length && deps.every((d, k) => Object.is(d, seen.deps![k]))) return;
    seen.deps = deps;
    hooks.effects.push(f);
  }
});
vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window
const SUM = SeatSummary.parse({ stats: { hp: 100, mana: 50, atk: 10, def: 2, speed: 200, critRate: 0, critDamage: 1.5 }, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
vi.mock('@/party/summary', async (orig) => ({ ...(await orig<typeof import('@/party/summary')>()), buildSummary: () => SUM }));
const content = getContent();
const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};
beforeAll(() => vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'x', search: '' }));
afterAll(() => vi.unstubAllGlobals());

type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };
const findAll = (n: unknown, name: string): Node[] => {
  if (Array.isArray(n)) return n.flatMap((x) => findAll(x, name));
  const v = n as Node | null;
  if (!v?.props) return [];
  return [...((v.type as { name?: string } | undefined)?.name === name ? [v] : []), ...findAll(v.props.children, name)];
};

/** Sảnh thật của chủ phòng + một khách, phiên thật trên relay giả. `guestModes` = cờ máy bạn gửi trong `hello.x`. */
const mem = (): SeatStorage => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};
const net = new FakeNetwork();
const mk = (n: string, lk: 'bo' | 'sua' | 'kem' | undefined, storage?: SeatStorage) =>
  new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'guardian', g: 'f', n, lv: 10, ...(lk ? { lk } : {}) }, summary: SUM, pingMs: 1000, ...(storage ? { storage } : {}) });

const findClass = (n: unknown, cls: string): Node | undefined => {
  if (Array.isArray(n)) return n.map((c) => findClass(c, cls)).find(Boolean);
  const v = n as Node | null;
  if (!v?.props) return undefined;
  return v.props['class'] === cls ? v : findClass(v.props.children, cls);
};
/** Sảnh của máy đã thoát trang: đọc chỗ lưu, vẽ nút «↩ Về đội». */
async function savedIcons(storage: SeatStorage) {
  const session = mk('chu', 'kem', storage);
  const char = { id: 'c1', name: 'Bong', classId: 'guardian', gender: 'f', level: 10, updatedAt: 1, unlockedRegions: [], flags: {} };
  const state = { characters: [char], settings: { internetPlay: true, readAloud: false } };
  const app = {
    content,
    store: { get: () => state, subscribe: () => () => {} },
    lobbySess: { kind: 'internet' },
    collectLate: async () => {},
    takeLobbySession: () => session,
    service: { openCharacter: async () => {}, view: () => ({ character: char, items: new Map() }) },
    coopOpen: new Set<string>(),
    party6: false,
    partyCap: 3,
    toast: () => {},
  };
  hooks.slots = [];
  let box: Node | undefined;
  // Vẽ, chạy hiệu ứng (sảnh tự xin danh sách phòng), vẽ lại cho tới khi vào màn chọn phòng.
  for (let i = 0; i < 4 && !box; i++) {
    hooks.i = 0;
    hooks.effects = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as { type: (p: unknown) => unknown; props: unknown };
    box = findClass(outer.type(outer.props), 'lb-saved-icons');
    for (const f of hooks.effects) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM không liên quan */
      }
    }
    await flush();
  }
  return (box!.props!.children as { props: { g: string; lk?: string } }[]).map((p) => [p.props.g, p.props.lk]);
}

describe('K-384 · hình nhỏ «Về đội»', () => {
  it('lưu và vẽ đúng bé của từng bạn; bé gốc thì không có `lk`', async () => {
    const storage = mem();
    const [h, g, third] = [mk('chu', 'kem', storage), mk('ban', 'bo'), mk('ba', undefined)];
    h.create();
    await flush();
    g.join(h.room.code!);
    third.join(h.room.code!);
    await flush();
    const saved = JSON.parse(storage.getItem(SAVED_SEAT_KEY)!) as { roster: { lk?: string }[] };
    expect(saved.roster.map((r) => r.lk)).toEqual(['kem', 'bo', undefined]);
    expect(await savedIcons(storage)).toEqual([
      ['f', 'kem'],
      ['f', 'bo'],
      ['f', undefined],
    ]);
  });
});
