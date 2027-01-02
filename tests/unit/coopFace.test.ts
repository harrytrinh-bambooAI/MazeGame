// TECH-103 N4 (AC-103M-1-2, 1-3, AC-103N-1-2; PD-1099, PD-1100): chọn nhiệm vụ đội theo vùng ở sảnh.
// Nhiệm vụ mới chưa có dữ liệu (N5): dựng thêm ngay trong bài. Không có DOM: thay hook của preact rồi gọi thẳng `lobby.tsx`.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent, type Content, type CoopQuest } from '@/content';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, type StartInfo } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { coopAt, coopFace, coopRegions } from '@/party/coopQuest';
import { Lobby } from '@/ui/lobby';
import { modeLines } from '@/ui/modeHow';
import { SOON_PART } from '@/domain/lockLines';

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
const MINE: CoopQuest & { line: string } = { ...FOREST, id: 'coop_mine', region: 'crystal_mine', title: 'Xe Mỏ Hộ Tống', peer: 'qmine', card: 'coop_mine_card', line: 'Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!' };
const COOP = content.modes.find((m) => m.id === 'coop')!;

const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};
beforeAll(() => vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'x', search: '' }));
afterAll(() => vi.unstubAllGlobals());

describe('N4 · tên, thẻ, hình theo nhiệm vụ của vùng', () => {
  it('Hai Đèn giữ nguyên đúng đối tượng trò cũ; trò khác không đổi', () => {
    expect(coopFace(COOP, FOREST)).toBe(COOP);
    expect(coopFace(COOP, undefined)).toBe(COOP);
    const free = content.modes.find((m) => m.id === 'free')!;
    expect(coopFace(free, MINE)).toBe(free);
    expect(modeLines(COOP)).toEqual([COOP.line]);
  });
  it('nhiệm vụ khác: tên, thẻ, ba hình, đọc tên rồi câu giới thiệu', () => {
    const f = coopFace(COOP, MINE);
    expect([f.id, f.name, f.card, f.line]).toEqual(['coop', 'Xe Mỏ Hộ Tống', 'coop_mine_card', MINE.line]);
    expect(f.steps).toEqual(['coop_mine_step_1', 'coop_mine_step_2', 'coop_mine_step_3']);
    expect(modeLines(f)).toEqual(['Xe Mỏ Hộ Tống', MINE.line]);
  });
  it('dữ liệu chưa có câu giới thiệu: chỉ đọc tên, không mượn câu Hai Đèn', () => {
    const { line: _, ...bare } = MINE;
    expect(modeLines(coopFace(COOP, bare))).toEqual(['Xe Mỏ Hộ Tống']);
  });
  it('chỉ vùng đội trưởng đã mở VÀ có nhiệm vụ; vùng khác thì về nhiệm vụ Rừng', () => {
    const open = [{ id: 'forest' }, { id: 'crystal_mine' }, { id: 'mist_swamp' }];
    expect(coopRegions([FOREST, MINE], open).map((r) => r.id)).toEqual(['forest', 'crystal_mine']);
    expect(coopRegions([FOREST, MINE], [{ id: 'forest' }]).map((r) => r.id)).toEqual(['forest']);
    expect(coopAt([FOREST, MINE], 'crystal_mine')!.id).toBe('coop_mine');
    expect(coopAt([FOREST, MINE], 'mist_swamp')!.id).toBe('coop_forest');
    expect(coopAt([FOREST, MINE], 'village')!.id).toBe('coop_forest');
  });
  it('PD-1099: trò đội nhận 2–6 bé', () => expect([COOP.min, COOP.max]).toEqual([2, 6]));
});

type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };
const findAll = (n: unknown, name: string): Node[] => {
  if (Array.isArray(n)) return n.flatMap((x) => findAll(x, name));
  const v = n as Node | null;
  if (!v?.props) return [];
  return [...((v.type as { name?: string } | undefined)?.name === name ? [v] : []), ...findAll(v.props.children, name)];
};

/** Sảnh thật của chủ phòng + một khách, phiên thật trên relay giả. `guestModes` = cờ máy bạn gửi trong `hello.x`. */
async function lobbyWith(quests: readonly CoopQuest[], { unlocked = ['crystal_mine'], guestCoop = true, guestModes = ['qmine'], coopOpen = undefined as string[] | undefined, trial = {} as { gate?: boolean; lamp?: boolean; quiz?: boolean } } = {}) {
  const net = new FakeNetwork();
  const mk = (n: string, coop: boolean, modes: string[]) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n, lv: 10 }, summary: SUM, pingMs: 1000, graceMs: 20_000, coop, modes, quests });
  const host = mk('chu', true, ['qmine']);
  host.create();
  await flush();
  const guest = mk('ban', guestCoop, guestModes);
  guest.join(host.room.code!);
  await flush();
  let starter: ((party: number[], r: string) => StartInfo | null) | null = null;
  const set = host.setStarter.bind(host);
  host.setStarter = (fn) => ((starter = fn), set(fn));
  const char = { id: 'c1', name: 'Bong', classId: 'mage', gender: 'm', level: 10, updatedAt: 1, unlockedRegions: unlocked, flags: {} };
  const state = { characters: [char], settings: { internetPlay: true, readAloud: false } };
  const app = {
    content: { ...content, coopQuests: quests } as Content,
    newMazeId: () => 'gen:forest:x',
    storyLevelId: (q: CoopQuest) => `gen:${q.region}:x|s=${q.id}`,
    store: { get: () => state, subscribe: () => () => {} },
    lobbySess: { kind: 'internet' },
    collectLate: async () => {},
    takeLobbySession: () => host,
    service: { openCharacter: async () => {}, view: () => ({ character: char, items: new Map() }) },
    coop: coopOpen ? coopOpen.length > 0 : true,
    ...(coopOpen ? { coopOpen: new Set(coopOpen) } : {}),
    party6: false,
    partyCap: 3,
    ...trial,
    toast: () => {},
  };
  hooks.slots = [];
  let tree: unknown;
  const render = async () => {
    hooks.i = 0;
    hooks.effects = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as { type: (p: unknown) => unknown; props: unknown };
    tree = outer.type(outer.props);
    for (const f of hooks.effects) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM (bàn phím, đọc to) không liên quan */
      }
    }
    await flush();
  };
  const one = (name: string) => findAll(tree, name)[0]?.props;
  const act = async (fn: () => void) => {
    fn();
    await render();
    await render();
  };
  await render();
  await render();
  const open = () => act(() => (one('PickButton')!['onClick'] as () => void)());
  /** Mở màn chọn trò, chọn 🔦, đóng. */
  const pickCoop = async () => {
    await open();
    await act(() => (one('RoomPanel')!['onMode'] as (id: string) => void)('coop'));
    await act(() => (one('RoomPanel')!['setPanel'] as (p: null) => void)(null));
  };
  const pickRegion = async (id: string) => {
    await act(() => (one('PlaceButton')!['onClick'] as () => void)());
    const panel = one('RoomPanel')!;
    await act(() => (panel['onRegion'] as (r: string) => void)(id));
    await act(() => (panel['setPanel'] as (p: null) => void)(null));
    return panel;
  };
  const start = () => starter!(host.room.members.map((m) => m.seat), host.room.picks[host.room.host]!.r);
  const closePanel = () => act(() => (one('RoomPanel')!['setPanel'] as (p: null) => void)(null));
  const startAt = (r: string) => starter!(host.room.members.map((m) => m.seat), r);
  return { host, guest, one, act, startAt, open, closePanel, pickCoop, pickRegion, start, startButton: () => findLobbyStart(tree) };
}
const findLobbyStart = (n: unknown): Record<string, unknown> | undefined => {
  if (Array.isArray(n)) return n.map(findLobbyStart).find(Boolean);
  const v = n as Node | null;
  if (!v?.props) return undefined;
  return v.props['data-testid'] === 'lobby-start' ? v.props : findLobbyStart(v.props.children);
};
const pickedMode = (l: Awaited<ReturnType<typeof lobbyWith>>) => l.one('PickButton')!['mode'] as { name: string; card: string } | undefined;

describe('N4 · sảnh của đội trưởng', () => {
  it('dữ liệu hôm nay (chỉ Hai Đèn): không có nút vùng, thẻ như cũ', async () => {
    const l = await lobbyWith([FOREST], { guestModes: [] });
    await l.pickCoop();
    expect(pickedMode(l)!.name).toBe('Hai Đèn');
    expect(pickedMode(l)!.card).toBe('coop_card');
    expect(l.one('PlaceButton')).toBeUndefined();
    expect(l.start()!.level).toContain('s=coop_forest');
  });
  it('AC-103M-1-2: có nút vùng, chọn Mỏ thì thẻ thành Xe Mỏ, khách nhận đúng, ván đúng màn', async () => {
    const l = await lobbyWith([FOREST, MINE]);
    await l.pickCoop();
    const panel = await l.pickRegion('crystal_mine');
    expect((panel['coopPlaces'] as { id: string }[]).map((r) => r.id)).toEqual(['forest', 'crystal_mine']);
    expect(pickedMode(l)).toMatchObject({ name: 'Xe Mỏ Hộ Tống', card: 'coop_mine_card' });
    expect(l.guest.room.picks[l.host.room.me]).toMatchObject({ r: 'crystal_mine', md: 'coop' });
    expect(l.start()!.level).toBe('gen:crystal_mine:x|s=coop_mine');
  });
  it('AC-103M-1-3 (PD-1146 thay «ẩn»): đội trưởng chưa mở Mỏ → ô Mỏ khoá, nói cách mở; không chọn được', async () => {
    const l = await lobbyWith([FOREST, MINE], { unlocked: [] });
    await l.pickCoop();
    expect(pickedMode(l)!.name).toBe('Hai Đèn');
    await l.act(() => (l.one('PlaceButton')!['onClick'] as () => void)());
    const panel = l.one('RoomPanel')!;
    expect((panel['coopPlaces'] as { id: string }[]).map((r) => r.id)).toEqual(['forest', 'crystal_mine']);
    expect((panel['locks'] as Map<string, string>).get('crystal_mine')).toMatch(/^Hạ 👑 .+ để mở$/);
    expect((panel['locks'] as Map<string, string>).has('forest')).toBe(false);
  });
  it('K-310 · AC-103K-4-3: Xe Mỏ chưa mở (công tắc riêng) → ô Mỏ khoá «Phần này…», ván không dựng ở Mỏ; Hai Đèn vẫn chơi', async () => {
    const l = await lobbyWith([FOREST, MINE], { coopOpen: ['coop_forest'] });
    await l.pickCoop();
    await l.act(() => (l.one('PlaceButton')!['onClick'] as () => void)());
    expect((l.one('RoomPanel')!['locks'] as Map<string, string>).get('crystal_mine')).toBe(SOON_PART);
    await l.closePanel();
    expect(l.start()!.level).toContain('s=coop_forest');
    expect(l.startAt('crystal_mine')).toBeNull();
  });
  it('AC-103K-2-2: mọi nhiệm vụ đội tắt → đội trưởng không chọn được trò đội, thẻ nằm ở hàng khoá', async () => {
    const l = await lobbyWith([FOREST, MINE], { coopOpen: [] });
    await l.pickCoop();
    expect(pickedMode(l)!.name).not.toBe('Hai Đèn');
    await l.open();
    expect((l.one('RoomPanel')!['soon'] as { id: string }[]).map((m) => m.id)).toContain('coop');
  });
  it('PD-1154 (AC-103K-2-4): bạn thiếu hẳn `coop` → vẫn giữ thẻ Hai Đèn, 🚀 mờ, không câu hẹn, không dựng ván', async () => {
    const l = await lobbyWith([FOREST, MINE], { guestCoop: false, guestModes: [] });
    await l.open();
    expect((l.one('RoomPanel')!['on'] as { coop: boolean }).coop).toBe(true);
    expect((l.one('RoomPanel')!['soon'] as { id: string }[]).map((m) => m.id)).not.toContain('coop');
    await l.closePanel();
    await l.pickCoop();
    expect(pickedMode(l)!.name).toBe('Hai Đèn');
    expect(l.startButton()!['aria-disabled']).toBe(true);
    expect(l.start()).toBeNull();
  });
  it('K-348 · màn chọn trò trong phòng nhận đủ công tắc: trò bật thử (gate, lamp, quiz) không biến mất', async () => {
    for (const id of ['gate', 'lamp', 'quiz'] as const) {
      const l = await lobbyWith([FOREST, MINE], { trial: { [id]: true } });
      await l.open();
      expect((l.one('RoomPanel')!['on'] as Record<string, boolean>)[id], id).toBe(true);
    }
  });
  it('C9 (PD-1154): nhiệm vụ mở không nằm ở vùng đội trưởng đã mở → thẻ 🔦 khoá, nói cách mở vùng gần nhất', async () => {
    const l = await lobbyWith([FOREST, MINE], { unlocked: [], coopOpen: ['coop_mine'] });
    await l.open();
    const soon = (l.one('RoomPanel')!['soon'] as { id: string; lockLine?: string }[]).find((m) => m.id === 'coop')!;
    expect(soon.lockLine).toMatch(/^Hạ 👑 .+ để mở$/);
    expect((l.one('RoomPanel')!['on'] as { coop: boolean }).coop).toBe(false);
  });
  it('bạn có `coop` nhưng thiếu `qmine`: thẻ giữ, 🚀 mờ', async () => {
    const l = await lobbyWith([FOREST, MINE], { guestModes: [] });
    await l.pickCoop();
    await l.pickRegion('crystal_mine');
    expect(pickedMode(l)!.name).toBe('Xe Mỏ Hộ Tống');
    expect(l.startButton()!['aria-disabled']).toBe(true); // ván không dựng: `session.makeStart` (N1, coopDoors.test)
  });
});

describe('K-310 / 336 · máy đội trưởng không dựng ván của phần chưa mở (🚀, 🔁, ván tiếp)', () => {
  async function pair(shut: string[]) {
    const net = new FakeNetwork();
    const mk = (n: string) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n, lv: 10 }, summary: SUM, pingMs: 1000, graceMs: 20_000, coop: true, modes: ['qmine', 'gate'], quests: [FOREST, MINE], shut });
    const host = mk('chu');
    host.create();
    await flush();
    const guest = mk('ban');
    guest.join(host.room.code!);
    await flush();
    return host;
  }
  const info = (level: string): StartInfo => ({ level, lv: 10, seed: 'abc', seats: [] });
  it.each([
    ['qmine', 'gen:crystal_mine:x|s=coop_mine'],
    ['gate', 'hold:gate:forest:x'],
  ])('cờ %s tắt → không bắt đầu', async (need, level) => {
    const host = await pair([need]);
    expect(host.start(info(level))).toBe(false);
    if (need === 'gate') expect(host.replayHold('gate')).toBe(false);
    expect(host.room.phase).toBe('lobby');
  });
  it('cờ mở thì bắt đầu như trước', async () => {
    const host = await pair([]);
    expect(host.start(info('gen:crystal_mine:x|s=coop_mine'))).toBe(true);
  });
});
