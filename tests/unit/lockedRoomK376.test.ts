// K-260101-376 (AC-103K-2-2): phòng đang giữ mã một trò máy này khoá → chủ phòng gửi lại 🌀, 🚀 bấm được.
// Đi qua đúng các đường vào phòng: tải lại (chỗ đã lưu), vào sau rồi lên chủ, đổi chủ khi đang ở sảnh, dựng lại sảnh sau ván.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent, type Content, type CoopQuest } from '@/content';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, type StartInfo } from '@/net/protocol';
import { LanSession, type SeatStorage } from '@/net/session';
import { soonModes, trialModes } from '@/party/modes';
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
const FOREST = content.coopQuests[0]!;
const MINE: CoopQuest = { ...FOREST, id: 'coop_mine', region: 'crystal_mine', peer: 'qmine' };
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
const findStart = (n: unknown): Record<string, unknown> | undefined => {
  if (Array.isArray(n)) return n.map(findStart).find(Boolean);
  const v = n as Node | null;
  if (!v?.props) return undefined;
  return v.props['data-testid'] === 'lobby-start' ? v.props : findStart(v.props.children);
};
const mem = (): SeatStorage => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};

/** Lựa chọn đang nằm trong phòng, mã nào cũng được. `open` = cờ máy đang vẽ sảnh. */
type Flags = { gate?: boolean; lamp?: boolean; quiz?: boolean; coopOpen?: string[] };
const PEERS = ['qmine', 'qgate', 'qlamp', 'qquiz', 'qf'];

function net3() {
  const net = new FakeNetwork();
  const mk = (n: string, storage?: SeatStorage) =>
    new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n, lv: 10 }, summary: SUM, pingMs: 1000, coop: true, modes: [...PEERS, FOREST.peer, 'gate', 'lamp', 'quiz'], ...(storage ? { storage } : {}) });
  return { net, mk };
}

/** Vẽ sảnh của một phiên; máy này mặc định KHÔNG mở trò nào (bản phát hành). */
function screen(session: LanSession, flags: Flags = {}) {
  let starter: ((party: number[], r: string) => StartInfo | null) | null = null;
  const set = session.setStarter.bind(session);
  session.setStarter = (fn) => ((starter = fn), set(fn));
  const char = { id: 'c1', name: 'Bong', classId: 'mage', gender: 'm', level: 10, updatedAt: 1, unlockedRegions: ['crystal_mine'], flags: {} };
  const state = { characters: [char], settings: { internetPlay: true, readAloud: false } };
  const coopOpen = new Set(flags.coopOpen ?? []);
  const app = {
    // Như App: công tắc mở thì dữ liệu trò đó thành `open` (`trialModes`).
    content: { ...content, modes: trialModes(content.modes, (['gate', 'lamp', 'quiz'] as const).filter((k) => flags[k])), coopQuests: [FOREST, MINE] } as Content,
    newMazeId: () => 'gen:forest:x',
    storyLevelId: (q: CoopQuest) => `gen:${q.region}:x|s=${q.id}`,
    store: { get: () => state, subscribe: () => () => {} },
    lobbySess: { kind: 'internet' },
    collectLate: async () => {},
    takeLobbySession: () => session,
    service: { openCharacter: async () => {}, view: () => ({ character: char, items: new Map() }) },
    coop: coopOpen.size > 0,
    coopOpen,
    gate: !!flags.gate,
    lamp: !!flags.lamp,
    quiz: !!flags.quiz,
    party6: false,
    partyCap: 3,
    toast: () => {},
  };
  const slots: unknown[] = [];
  let tree: unknown;
  const render = async () => {
    hooks.slots = slots;
    hooks.i = 0;
    hooks.effects = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as { type: (p: unknown) => unknown; props: unknown };
    tree = outer.type(outer.props);
    for (const f of hooks.effects) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM không liên quan */
      }
    }
    await flush();
  };
  const settle = async () => {
    for (let i = 0; i < 4; i++) await render();
  };
  return {
    app,
    settle,
    md: () => session.room.picks[session.room.host]?.md,
    startOff: () => findStart(tree)!['aria-disabled'] as boolean,
    start: () => starter!(session.room.members.map((m) => m.seat), session.room.picks[session.room.host]!.r),
    picked: () => (findAll(tree, 'PickButton')[0]?.props!['mode'] as { id: string } | undefined)?.id,
  };
}

/** Trò khoá: mã `pick.md` + vùng nó được chọn. */
const LOCKED = [
  { name: 'Giữ Cổng', md: 'gate', r: 'forest', flags: { gate: true } },
  { name: 'Soi Đèn', md: 'lamp', r: 'forest', flags: { lamp: true } },
  { name: 'Đố Vui', md: 'quiz', r: 'forest', flags: { quiz: true } },
  { name: 'Hai Đèn', md: 'coop', r: 'forest', flags: { coopOpen: [FOREST.id] } },
  { name: 'Xe Mỏ (vùng đang chọn của 🔦)', md: 'coop', r: 'crystal_mine', flags: { coopOpen: ['coop_mine'] } },
] as const;

async function expectFree(ui: ReturnType<typeof screen>) {
  expect(ui.md(), 'phòng không còn giữ mã trò khoá').toBeUndefined();
  expect(ui.picked()).toBe('free');
  expect(ui.startOff(), '🚀 bấm được').toBe(false);
  expect(ui.start()!.level, 'ván 🌀 thường').toBe('gen:forest:x');
}

describe('K-376 · mọi trò khoá là mã có trong dữ liệu', () => {
  it('bản phát hành khoá cả ba trò giữ và nhiệm vụ đội', () => {
    const ids = soonModes(content.modes, { gate: false, lamp: false, quiz: false, coop: false }).map((m) => m.id);
    expect(ids).toEqual(expect.arrayContaining(['coop', 'gate', 'lamp', 'quiz']));
  });
});

describe.each(LOCKED)('K-376 · $name', ({ md, r, flags }) => {
  it('chủ phòng tải lại không còn công tắc: phòng về 🌀, 🚀 chạy 🌀', async () => {
    const { net, mk } = net3();
    const storage = mem();
    const [h, g] = [mk('chu', storage), mk('ban')];
    h.create();
    await flush();
    g.join(h.room.code!);
    await flush();
    h.setPick(r, undefined, 'f', undefined, md);
    await flush();
    net.all[0]!.drop();
    (h as unknown as { conn: { stop(): void } }).conn.stop();
    await flush();
    const h2 = mk('chu', storage);
    const ui = screen(h2);
    await ui.settle(); // sảnh mở trước khi «Về đội» xong
    expect(h2.rejoinSaved()).toBe(true);
    await flush();
    await ui.settle();
    expect(h2.room.me).toBe(h2.room.host);
    await expectFree(ui);
  });

  it('bạn đang ở sảnh thì được lên chủ (đi theo lựa chọn cũ): về 🌀', async () => {
    const { mk } = net3();
    const [h, g] = [mk('chu'), mk('ban')];
    h.create();
    await flush();
    g.join(h.room.code!);
    await flush();
    const third = mk('kem');
    third.join(h.room.code!);
    await flush();
    h.setPick(r, undefined, 'f', undefined, md);
    await flush();
    const ui = screen(g);
    await ui.settle();
    expect(g.room.me).not.toBe(g.room.host);
    expect(ui.md(), 'khách thấy đúng trò chủ chọn').toBe(md);
    h.leave();
    await flush();
    await ui.settle();
    expect(g.room.me).toBe(g.room.host);
    await expectFree(ui);
    expect(third.room.picks[third.room.host]?.md, 'bạn thứ ba cũng thấy 🌀').toBeUndefined();
  });

  it('vào sau, sảnh dựng khi đã là chủ: về 🌀', async () => {
    const { mk } = net3();
    const [h, g] = [mk('chu'), mk('ban')];
    h.create();
    await flush();
    h.setPick(r, undefined, 'f', undefined, md);
    g.join(h.room.code!);
    await flush();
    h.setPick(r, undefined, 'f', undefined, md); // gửi lại cho bạn vừa vào
    await flush();
    const other = mk('kem');
    other.join(h.room.code!);
    await flush();
    h.leave();
    await flush();
    const ui = screen(g);
    await ui.settle();
    await expectFree(ui);
  });

  it('rời phòng đã đi theo chủ rồi tự tạo phòng: phòng mới là 🌀', async () => {
    const { mk } = net3();
    const [h, g] = [mk('chu'), mk('ban')];
    h.create();
    await flush();
    g.join(h.room.code!);
    await flush();
    h.setPick(r, undefined, 'f', undefined, md);
    await flush();
    const ui = screen(g);
    await ui.settle();
    g.leave(true);
    await flush();
    await ui.settle();
    g.create();
    await flush();
    const friend = mk('kem');
    friend.join(g.room.code!);
    await flush();
    await ui.settle();
    await expectFree(ui);
  });

  it('sảnh dựng lại sau ván (phiên còn giữ mã cũ): về 🌀', async () => {
    const { mk } = net3();
    const [h, g] = [mk('chu'), mk('ban')];
    h.create();
    await flush();
    g.join(h.room.code!);
    await flush();
    h.setPick(r, undefined, 'f', undefined, md);
    await flush();
    const ui = screen(h);
    await ui.settle();
    await expectFree(ui);
  });

  it('máy còn công tắc thì tải lại vẫn giữ trò đó (không đụng trò đã mở)', async () => {
    const { net, mk } = net3();
    const storage = mem();
    const [h, g] = [mk('chu', storage), mk('ban')];
    h.create();
    await flush();
    g.join(h.room.code!);
    await flush();
    h.setPick(r, undefined, 'f', undefined, md);
    await flush();
    net.all[0]!.drop();
    (h as unknown as { conn: { stop(): void } }).conn.stop();
    await flush();
    const h2 = mk('chu', storage);
    const ui = screen(h2, flags as Flags);
    await ui.settle();
    h2.rejoinSaved();
    await flush();
    await ui.settle();
    expect(ui.md()).toBe(md);
    expect(ui.picked()).toBe(md);
    expect(h2.room.picks[h2.room.host]!.r).toBe(r);
  });
});

// Bản chỉ mở Hai Đèn, phòng còn giữ 🔦 ở vùng của nhiệm vụ khoá (TC-103K-2-2-8): không dựng ván của nhiệm vụ khoá, 🚀 không kẹt.
describe('K-376 · nhiệm vụ đội khác còn mở', () => {
  it('chủ phòng tải lại: phòng gửi lại lựa chọn chạy được', async () => {
    const { net, mk } = net3();
    const storage = mem();
    const [h, g] = [mk('chu', storage), mk('ban')];
    h.create();
    await flush();
    g.join(h.room.code!);
    await flush();
    h.setPick('crystal_mine', undefined, 'f', undefined, 'coop');
    await flush();
    net.all[0]!.drop();
    (h as unknown as { conn: { stop(): void } }).conn.stop();
    await flush();
    const h2 = mk('chu', storage);
    const ui = screen(h2, { coopOpen: [FOREST.id] });
    await ui.settle();
    h2.rejoinSaved();
    await flush();
    await ui.settle();
    expect(ui.startOff()).toBe(false);
    const level = ui.start()?.level;
    expect(level, '🚀 phải dựng được ván').toBeTruthy();
    expect(level).not.toContain('coop_mine');
    const { r, md } = h2.room.picks[h2.room.host]!;
    expect(md === 'coop' && r === 'crystal_mine', 'phòng không còn trỏ vào nhiệm vụ khoá').toBe(false);
  });
});
