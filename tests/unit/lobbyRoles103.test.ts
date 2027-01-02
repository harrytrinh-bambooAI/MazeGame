// K-260101-295 · #30 Vai đội bằng icon ở sảnh + gợi ý (AC-103G-30-1..8, PD-1124, PD-1125). Không có DOM: gọi thẳng `lobby.tsx`.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ClassId, getContent } from '@/content';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { Lobby } from '@/ui/lobby';
import { ROLE_OF, RoleHint, roleHint, RoleIcon } from '@/ui/lobbyRoles';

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
  for (let i = 0; i < 30; i++) await Promise.resolve();
};
beforeAll(() => vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'x', search: '' }));
afterAll(() => vi.unstubAllGlobals());

type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, ok: (x: Node) => boolean): Node[] => {
  if (Array.isArray(n)) return n.flatMap((c) => all(c, ok));
  if (!n || typeof n !== 'object') return [];
  const x = n as Node;
  return [...(ok(x) ? [x] : []), ...all(x.props?.children, ok)];
};
const named = (n: unknown, name: string) => all(n, (x) => typeof x.type === 'function' && (x.type as { name: string }).name === name);
const call = (n: Node) => (n.type as (p: unknown) => unknown)(n.props);
const text = (n: unknown): string => {
  if (Array.isArray(n)) return n.map(text).join('');
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  return n && typeof n === 'object' ? text((n as Node).props?.children) : '';
};
const icons = (s: { slots: { role: string }[] }) => s.slots.map((x) => ({ hold: '🛡', hit: '⚔️', buff: '🧪', pet: '🐾' })[x.role]).join('');

describe('AC-103G-30-1, 30-3, 30-4 · bảng vai', () => {
  it('30-1: đủ 6 nghề, mỗi nghề một icon; không dùng trái tim', () => {
    expect(Object.fromEntries(ClassId.options.map((c) => [c, text(RoleIcon({ cls: c }))]))).toEqual({ guardian: '🛡', ranger: '⚔️', mage: '⚔️', assassin: '⚔️', alchemist: '🧪', beastmaster: '🐾' });
    expect(Object.keys(ROLE_OF)).toHaveLength(6);
    expect(RoleIcon({ cls: 'nghe_moi_ban_sau' })).toBeNull();
  });
  it('30-3: số ô bằng trần phòng', () => {
    expect([3, 4, 5, 6].map((n) => icons(roleHint(n, [])))).toEqual(['🛡🧪⚔️', '🛡🧪⚔️⚔️', '🛡🛡🧪⚔️⚔️', '🛡🛡🧪⚔️⚔️⚔️']);
  });
  it('30-3: ô sáng theo số bé mỗi vai; 🐾 không lấp ô nào', () => {
    const on = (max: number, cls: string[]) => roleHint(max, cls).slots.map((x) => (x.on ? 1 : 0)).join('');
    expect(on(6, ['guardian', 'mage', 'ranger', 'beastmaster'])).toBe('100110');
    expect(on(6, ['guardian', 'guardian', 'alchemist'])).toBe('111000');
    expect(on(3, ['beastmaster', 'beastmaster'])).toBe('000');
  });
  it('30-4: ✔ chỉ khi có đủ 🛡 🧪 ⚔️; thiếu thì không ✗, không đỏ', () => {
    expect(roleHint(6, ['guardian', 'alchemist', 'assassin']).full).toBe(true);
    for (const cls of [['guardian', 'alchemist'], ['alchemist', 'mage'], ['guardian', 'mage', 'beastmaster'], []]) {
      const t = text(RoleHint({ max: 3, classes: cls }));
      expect(roleHint(3, cls).full).toBe(false);
      expect(t).not.toMatch(/[✔✗✘❌❗⚠]/);
    }
    expect(text(RoleHint({ max: 3, classes: ['guardian', 'alchemist', 'mage'] }))).toContain('✔');
  });
});

async function lobby(hostCls: ClassId, guestCls: ClassId) {
  const net = new FakeNetwork();
  const mk = (n: string, cls: ClassId) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls, g: 'm', n, lv: 10 }, summary: SeatSummary.parse({ stats: { hp: 100, mana: 50, atk: 10, def: 2, speed: 200, critRate: 0, critDamage: 1.5 }, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }), pingMs: 1000, graceMs: 20_000 });
  const host = mk('chu', hostCls);
  host.create();
  await flush();
  const guest = mk('ban', guestCls);
  guest.join(host.room.code!);
  await flush();
  const char = { id: 'c1', name: 'Bong', classId: hostCls, gender: 'm', level: 10, updatedAt: 1, unlockedRegions: [], flags: {} };
  const state = { characters: [char], settings: { internetPlay: true, readAloud: false } };
  const app = {
    content,
    store: { get: () => state, subscribe: () => () => {} },
    lobbySess: { kind: 'internet' },
    collectLate: async () => {},
    takeLobbySession: () => host,
    service: { openCharacter: async () => {}, view: () => ({ character: char, items: new Map() }) },
    coop: false,
    party6: false,
    partyCap: 3,
    toast: () => {},
  };
  hooks.slots = [];
  let tree: unknown;
  const render = async () => {
    hooks.i = 0;
    hooks.effects = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as Node;
    tree = call(outer);
    for (const f of hooks.effects) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM */
      }
    }
    await flush();
  };
  await render();
  await render();
  const rows = () =>
    named(tree, 'MemberRow')
      .map(call)
      .map((r) => (r as Node).props!['data-testid'] === 'member-empty' ? null : named(r, 'RoleIcon').map((i) => text(call(i))).join(''))
      .filter((x) => x !== null);
  const hint = () => named(tree, 'RoleHint')[0]?.props as { max: number; classes: string[] } | undefined;
  const start = () => all(tree, (x) => x.props?.['data-testid'] === 'lobby-start')[0]?.props;
  return { host, guest, render, rows, hint, start };
}

describe('sảnh thật · hàng thành viên và dòng gợi ý', () => {
  it('30-1, 30-3, 30-2: mỗi hàng một icon theo nghề; bạn rời thì bỏ khỏi gợi ý', async () => {
    const l = await lobby('mage', 'guardian');
    expect(l.rows()).toEqual(['⚔️', '🛡']);
    expect(l.hint()).toEqual({ max: l.host.room.max, classes: ['mage', 'guardian'] });
    l.guest.leave();
    await flush();
    await l.render();
    expect(l.rows()).toEqual(['⚔️']);
    expect(l.hint()!.classes).toEqual(['mage']);
  });
  it('30-5: đội thiếu vai (hai bé ⚔️) vẫn bấm được 🚀, không hỏi lại', async () => {
    const l = await lobby('mage', 'ranger');
    expect(roleHint(l.host.room.max, l.hint()!.classes).full).toBe(false);
    expect(l.start()!['aria-disabled']).toBe(false);
    expect(l.start()!.class).not.toContain('nope');
  });
  it('30-7: bạn mất sóng vẫn có icon ở hàng và vẫn tính vào gợi ý', async () => {
    const l = await lobby('mage', 'alchemist');
    const m = l.host.room.members.find((x) => x.seat !== l.host.room.me)!;
    m.away = true;
    await l.render();
    expect(l.rows()).toEqual(['⚔️', '🧪']);
    expect(l.hint()!.classes).toEqual(['mage', 'alchemist']);
  });
});
