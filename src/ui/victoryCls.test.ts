// PD-688: "Chơi tiếp" / "Chơi lại" bị chặn vì cờ nghề mới (cls2/cls3) → toast 🔒🔄; lý do khác giữ thông báo cũ.
// Không có DOM: thay hook của preact rồi gọi thẳng component thật (kèm `useVictoryParty` thật).
import { describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { getContent } from '@/content';
import { Victory } from './victory';

vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v }),
  useMemo: (f: () => unknown) => f(),
  useCallback: (f: unknown) => f,
  useEffect: () => {},
  useLayoutEffect: () => {},
}));
vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window
vi.mock('./atlasSprite', () => ({ AtlasSprite: () => null })); // atlas cần window
vi.mock('./readAloud', () => ({ useAutoRead: () => {} }));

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

function setup(cls: string, guestFlags: string[], startOk = true) {
  const toasts: string[] = [];
  const hero = (c: string) => ({ cls: c, g: 'm', n: c, lv: 9 });
  const sum = { stats: {}, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] } };
  const room = {
    me: 0,
    host: 0,
    phase: 'lobby',
    homeCall: 0,
    picks: { 0: { r: 'forest' } },
    story: {},
    elig: { 0: { r: 'forest', ok: true }, 1: { r: 'forest', ok: true } },
    members: [
      { seat: 0, hero: hero(cls), sum, f: ['cls2', 'cls3'] },
      { seat: 1, hero: hero('mage'), sum, f: guestFlags },
    ],
  };
  const state = { summary: { fireflies: 0 }, charId: 'c1', levelId: 'gen:forest:a', restNudge: false };
  const app = {
    content: getContent(),
    accounts: {},
    store: { get: () => state, subscribe: () => () => {} },
    character: { id: 'c1', level: 9, unlockedRegions: ['forest'], flags: {}, quests: {} },
    keptLobby: { room, cls2: true, cls3: true, cls4: true, start: () => startOk, subscribe: () => () => {} },
    newMazeId: () => 'gen:forest:b',
    restDismiss: () => {},
    toast: (t: string) => toasts.push(t),
  } as unknown as App;
  return { toasts, press: async (id: string) => ((find(Victory({ app }), id)!.props!.onClick as () => void)(), await flush()) };
}

describe('PD-688 · toast khi cờ nghề mới chặn ván kế', () => {
  for (const [cls, flag] of [['alchemist', 'cls3'], ['assassin', 'cls2'], ['beastmaster', 'cls4']] as const) {
    for (const id of ['new-maze', 'replay']) {
      it(`${id}: ${cls} mà khách thiếu ${flag} → 🔒🔄`, async () => {
        const s = setup(cls, []);
        await s.press(id);
        expect(s.toasts).toEqual(['🔒🔄']);
      });
    }
  }
  for (const id of ['new-maze', 'replay']) {
    it(`${id}: đủ cờ mà lệnh Bắt đầu không đi được → giữ thông báo cũ`, async () => {
      const s = setup('alchemist', ['cls2', 'cls3'], false);
      await s.press(id);
      expect(s.toasts).toEqual(['😕 Không mở được: đội chưa sẵn sàng']);
    });
  }
});
