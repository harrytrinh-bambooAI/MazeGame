// TECH-103 N13 (AC-103M-3-7, AC-103N-3-7): 🔁 sau thắng nhiệm vụ đội mà chỉ còn một bé đủ trò → 🔒🔄, không để nút im.
// Không có DOM: thay hook của preact rồi gọi thẳng màn thắng thật (cùng khuôn `src/ui/victoryCls.test.ts`).
import { describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { getContent } from '@/content';
import type { StartInfo } from '@/net/protocol';
import { Victory } from '@/ui/victory';

vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v }),
  useMemo: (f: () => unknown) => f(),
  useCallback: (f: unknown) => f,
  useEffect: () => {},
  useLayoutEffect: () => {},
}));
vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window
vi.mock('@/ui/atlasSprite', () => ({ AtlasSprite: () => null })); // atlas cần window
vi.mock('@/ui/readAloud', () => ({ useAutoRead: () => {} }));

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
type Node = { props?: Record<string, unknown> & { children?: unknown } };
const find = (n: unknown, testid: string): Node | undefined => {
  if (Array.isArray(n)) return n.map((x) => find(x, testid)).find(Boolean);
  const v = n as Node | null;
  if (!v?.props) return undefined;
  return v.props['data-testid'] === testid ? v : find(v.props.children, testid);
};

const OLD = '😕 Không mở được: đội chưa sẵn sàng';
/** Chủ phòng + `guests` (cờ `hello.f` của từng bạn), vừa thắng màn `level`. */
function setup(guests: string[][], { startOk = true, level = 'gen:forest:a|s=coop_forest' } = {}) {
  const toasts: string[] = [];
  const started: StartInfo[] = [];
  const sum = { stats: {}, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] } };
  const members = [['coop'], ...guests].map((f, seat) => ({ seat, hero: { cls: 'mage', g: 'm', n: `b${seat}`, lv: 9 }, sum, f }));
  const room = {
    me: 0,
    host: 0,
    max: 3,
    phase: 'lobby',
    homeCall: 0,
    picks: { 0: { r: 'forest', m: 'f', md: 'coop' } },
    story: {},
    elig: Object.fromEntries(members.map((m) => [m.seat, { r: 'forest', ok: true }])),
    quests: getContent().coopQuests,
    own: ['coop'],
    members,
  };
  const state = { summary: { fireflies: 0 }, charId: 'c1', levelId: level, restNudge: false };
  const app = {
    content: getContent(),
    accounts: {},
    store: { get: () => state, subscribe: () => () => {} },
    character: { id: 'c1', level: 9, unlockedRegions: ['forest'], flags: {}, quests: {} },
    keptLobby: { room, cls2: true, cls3: true, cls4: true, start: (i: StartInfo) => (started.push(i), startOk), subscribe: () => () => {} },
    newMazeId: () => 'gen:forest:b',
    restDismiss: () => {},
    toast: (t: string) => toasts.push(t),
  } as unknown as App;
  return { toasts, started, press: async (id: string) => ((find(Victory({ app }), id)!.props!.onClick as () => void)(), await flush()) };
}

describe('N13 · 🔁 mà bạn thiếu trò', () => {
  it('chỉ còn một bé đủ trò → 🔒🔄, không gửi lệnh vào ván', async () => {
    const s = setup([[]]);
    await s.press('replay');
    expect(s.started).toHaveLength(0);
    expect(s.toasts).toEqual(['🔒🔄']);
  });
  it('còn đủ hai bé: bé thiếu trò đứng ngoài, ván vẫn đi, không toast', async () => {
    const s = setup([['coop'], []]);
    await s.press('replay');
    expect(s.started.map((i) => i.seats.length)).toEqual([2]);
    expect(s.toasts).toEqual([]);
  });
  it('đủ trò mà lệnh Bắt đầu không đi được → giữ thông báo cũ', async () => {
    const s = setup([['coop']], { startOk: false });
    await s.press('replay');
    expect(s.toasts).toEqual([OLD]);
  });
  it('còn hai bé đủ trò, lệnh không đi được vì lý do khác → giữ thông báo cũ', async () => {
    const s = setup([['coop'], []], { startOk: false });
    await s.press('replay');
    expect(s.toasts).toEqual([OLD]);
  });
  it('▶ sang mê cung mới không phải nhiệm vụ đội: bạn thiếu trò không liên quan', async () => {
    const s = setup([[]], { startOk: false });
    await s.press('new-maze');
    expect(s.toasts).toEqual([OLD]);
  });
});
