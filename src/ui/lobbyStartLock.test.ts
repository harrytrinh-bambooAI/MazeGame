// K-260101-13 · PD-869 · AC-099-9-10..13: phòng còn nghề khoá thì «Bắt đầu» mờ + 🔒, không đếm 3-2-1, chạm thì đọc nhắc; đổi được nhân vật.
// Cùng cách dựng của lobbyStart.test.ts: sảnh thật, hook preact giả, LanSession thật trên relay giả.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { speech } from '@/app/speech';
import { getContent } from '@/content';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { Lobby } from './lobby';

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
vi.mock('@/ui/icons', () => ({ Icon: () => null }));

const SUM = SeatSummary.parse({ stats: { hp: 100, mana: 50, atk: 10, def: 2, speed: 200, critRate: 0, critDamage: 1.5 }, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
vi.mock('@/party/summary', async (orig) => ({ ...(await orig<typeof import('@/party/summary')>()), buildSummary: () => SUM }));

const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};
beforeAll(() => {
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'x', search: '' });
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) }); // nudge() hỏi giảm chuyển động
});
afterAll(() => vi.unstubAllGlobals());

type Flags = { cls2?: boolean; cls3?: boolean; cls4?: boolean };
type Node = { type?: unknown; props?: Record<string, unknown> } | null | undefined | boolean | string | number | Node[];
const ALL: Flags = { cls2: true, cls3: true, cls4: true };
const find = (n: Node, testid: string): Record<string, unknown>[] => {
  if (Array.isArray(n)) return n.flatMap((c) => find(c, testid));
  if (!n || typeof n !== 'object' || !n.props) return [];
  return [...(n.props['data-testid'] === testid ? [n.props] : []), ...find(n.props['children'] as Node, testid)];
};
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' ? n : n && typeof n === 'object' ? text((n as { props?: { children?: unknown } }).props?.children) : '');

async function room(hostCls: string, guestCls: string, guestFlags: Flags, hostFlags: Flags = ALL) {
  const net = new FakeNetwork();
  const mk = (cls: string, flags: Flags) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls, g: 'm', n: cls, lv: 10 }, summary: SUM, ...flags });
  const host = mk(hostCls, hostFlags);
  host.create();
  await flush();
  const guest = mk(guestCls, guestFlags);
  guest.join(host.room.code!);
  await flush();
  const chars = [hostCls, 'mage'].map((classId, i) => ({ id: `c${i}`, name: `Bé${i}`, classId, gender: 'male', level: 10, updatedAt: 1, unlockedRegions: [], flags: {} }));
  const state = { characters: chars, settings: { internetPlay: true } };
  const app = {
    collectLate: async () => {},
    content: getContent(),
    newMazeId: () => 'gen:forest:x',
    store: { get: () => state, subscribe: () => () => {} },
    lobbySess: { kind: 'internet' },
    takeLobbySession: () => host,
    service: { openCharacter: async () => {}, view: () => ({ character: chars[0], items: new Map() }) },
    coop: false,
    party6: false,
    ...hostFlags,
    toast: () => {},
  };
  hooks.slots = [];
  let tree: Node;
  const render = () => {
    hooks.i = 0;
    hooks.effects = [];
    const outer = Lobby({ app, onClose: () => {} } as never) as unknown as { type: (p: unknown) => Node; props: unknown };
    tree = outer.type(outer.props);
    for (const f of hooks.effects) {
      try {
        f();
      } catch {
        /* hiệu ứng cần DOM không liên quan */
      }
    }
  };
  render();
  await flush();
  render();
  await flush();
  render();
  const button = () => find(tree, 'lobby-start')[0]!;
  return { host, guest, render, button, tree: () => tree };
}

describe('K-260101-13 · phòng còn nghề khoá', () => {
  it.each([
    ['khách mang nghề, chủ thiếu cờ', 'mage', 'beastmaster', ALL, { cls2: true, cls3: true }],
    ['chủ mang nghề, khách máy cũ', 'beastmaster', 'mage', {}, ALL],
    ['Sát Thủ, khách máy cũ', 'assassin', 'mage', {}, ALL],
    ['Dược Sĩ, khách máy cũ', 'alchemist', 'mage', {}, ALL],
  ])('%s: nút mờ + 🔒, chạm không đếm, đọc nhắc', async (_n, hostCls, guestCls, guestFlags, hostFlags) => {
    const say = vi.spyOn(speech, 'speak').mockReturnValue(true);
    const r = await room(hostCls, guestCls, guestFlags, hostFlags);
    expect(r.button()['aria-disabled']).toBe(true);
    expect(text(r.button()['children'])).toContain('🔒');
    expect(text(r.button()['children'])).not.toContain('👤+');
    (r.button()['onClick'] as () => void)();
    await flush();
    expect(say).toHaveBeenCalledWith('Có bạn chưa vào được. Đổi nhân vật nhé');
    expect(r.host.room.count).toBeFalsy();
    r.render();
    expect(String(r.button()['class'])).toContain('nope');
    say.mockRestore();
  });
  it('mọi máy chơi được mọi nghề: nút sáng, không 🔒, bấm thì đếm', async () => {
    const r = await room('mage', 'beastmaster', ALL);
    expect(r.button()['aria-disabled']).toBe(false);
    expect(text(r.button()['children'])).not.toContain('🔒');
    (r.button()['onClick'] as () => void)();
    await flush();
    expect(r.host.room.count).toBeTruthy();
  });
  it('chủ mang nghề bị khoá có 2 nhân vật: hàng đổi hiện ra, nghề khoá 🔒; đổi xong nút sáng', async () => {
    const r = await room('beastmaster', 'mage', {});
    expect(find(r.tree(), 'char-cls4-lock-c0')[0]?.['disabled']).toBe(true);
    const other = (n: Node): Record<string, unknown> | undefined => {
      if (Array.isArray(n)) return n.map(other).find(Boolean);
      if (!n || typeof n !== 'object' || !n.props) return undefined;
      return n.props['aria-label'] === 'Bé1' ? n.props : other(n.props['children'] as Node);
    };
    (other(r.tree())!['onClick'] as () => void)();
    r.render();
    await flush();
    r.render();
    expect(r.button()['aria-disabled']).toBe(false);
    expect(find(r.tree(), 'char-cls4-lock-c0')[0]?.['disabled']).toBe(true);
  });
});
