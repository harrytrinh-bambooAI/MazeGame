// K-251231-978 DN-6 (TECH-100 mục "ui/lobby.tsx"): sảnh không bao giờ gửi nghề mới kèm tóm tắt của nghề cũ.
// Hook giả có xét danh sách phụ thuộc (khác lobbyStart.test.ts) để thấy đúng lúc nào sảnh tính lại tóm tắt.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { Lobby } from './lobby';

const hooks = vi.hoisted(() => ({ slots: [] as unknown[], i: 0, deps: [] as (unknown[] | undefined)[], e: 0, run: [] as (() => unknown)[] }));
vi.mock('preact/hooks', () => {
  const slot = <T,>(init: () => T): [T, (v: unknown) => void] => {
    const k = hooks.i++;
    if (!(k in hooks.slots)) hooks.slots[k] = init();
    return [hooks.slots[k] as T, (v) => void (hooks.slots[k] = typeof v === 'function' ? (v as (p: unknown) => unknown)(hooks.slots[k]) : v)];
  };
  const effect = (f: () => unknown, deps?: unknown[]) => {
    const k = hooks.e++;
    const old = hooks.deps[k];
    if (!deps || !old || deps.some((d, j) => !Object.is(d, old[j]))) hooks.run.push(f);
    hooks.deps[k] = deps;
  };
  return {
    useState: (v: unknown) => slot(() => (typeof v === 'function' ? (v as () => unknown)() : v)),
    useRef: (v: unknown) => slot(() => ({ current: v }))[0],
    useMemo: (f: () => unknown) => f(),
    useCallback: (f: unknown) => f,
    useEffect: effect,
    useLayoutEffect: effect,
  };
});
vi.mock('@/ui/icons', () => ({ Icon: () => null }));
vi.mock('@/party/summary', async (orig) => ({ ...(await orig<typeof import('@/party/summary')>()), buildSummary: (_c: unknown, char: { classId: string; updatedAt: number }) => ({ of: `${char.classId}@${char.updatedAt}` }) }));

const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};
beforeAll(() => vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'x', search: '' }));
afterAll(() => vi.unstubAllGlobals());

async function lobby() {
  const char = { id: 'c1', name: 'Bong', classId: 'guardian', gender: 'male', level: 10, updatedAt: 1, unlockedRegions: [], flags: {} };
  const state = { characters: [char], settings: { internetPlay: true } };
  const sent: [string, string | undefined][] = [];
  const session = {
    kind: 'internet',
    connState: 'idle',
    room: { phase: 'idle', me: -1, host: -1, members: [], rooms: [], picks: {}, story: {}, max: 3, count: null, startInfo: null, error: null, waiting: false, party: [], closeReason: null },
    setHero: (h: { cls: string }, sum?: { of: string }) => sent.push([h.cls, sum?.of]),
    waitSecs: () => 0,
    relayNow: () => 0,
  };
  const listeners: ((s: typeof state) => void)[] = [];
  const app = {
    content: getContent(),
    store: { get: () => state, subscribe: (f: (s: typeof state) => void) => (listeners.push(f), () => {}) },
    lobbySess: { kind: 'internet' },
    collectLate: async () => {},
    takeLobbySession: () => session,
    service: { openCharacter: async () => {}, view: () => ({ character: state.characters[0], items: new Map() }) },
    toast: () => {},
  };
  hooks.slots = [];
  hooks.deps = [];
  const render = async () => {
    hooks.i = 0;
    hooks.e = 0;
    hooks.run = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as { type: (p: unknown) => unknown; props: unknown };
    try {
      outer.type(outer.props);
    } catch {
      /* phần vẽ sau các hiệu ứng không liên quan */
    }
    for (const f of hooks.run) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM */
      }
    }
    await flush();
  };
  const settle = async () => {
    for (let i = 0; i < 3; i++) await render();
  };
  await settle();
  const change = async () => {
    state.characters = [{ ...char, classId: 'ranger', updatedAt: 2 }];
    sent.length = 0;
    for (const f of listeners) f(state);
    await settle();
  };
  return { sent, change };
}

describe('sảnh: hồ sơ phòng sau khi đổi nghề', () => {
  it('cờ bật: tin đầu tiên có nghề mới đã kèm tóm tắt của nghề mới', async () => {
    HERO_GATE.live = true;
    try {
      const l = await lobby();
      expect(l.sent.at(-1)).toEqual(['guardian', 'guardian@1']);
      await l.change();
      expect(l.sent).toEqual([['ranger', 'ranger@2']]);
    } finally {
      HERO_GATE.live = false;
    }
  });
  it('cờ tắt: như trước, `updatedAt` đổi không làm sảnh gửi lại tóm tắt', async () => {
    const l = await lobby();
    await l.change();
    expect(l.sent.map((s) => s[1])).toEqual(['guardian@1']);
  });
});
