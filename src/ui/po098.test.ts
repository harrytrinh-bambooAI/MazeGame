// S98-37 (PD-813): đầu nhóm một bước không hiện số; Học chơi / Đọc to dùng hình vẽ. PD-818: không còn trái tim trên cây.
import { describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { getContent } from '@/content';
import { CoachTools } from './coach';
import { Icon } from './icons';
import { QuestColumn } from './mapColumns';
import { ReadAloudToggle } from './readAloud';

const speech = vi.hoisted(() => ({ status: 'ready' }));
vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v }),
  useMemo: (f: () => unknown) => f(),
  useCallback: (f: unknown) => f,
  useEffect: () => {},
  useLayoutEffect: () => {},
}));
vi.mock('./icons', () => ({ Icon: () => null })); // atlas cần window
vi.mock('./atlasSprite', () => ({ AtlasSprite: () => null }));
vi.mock('@/app/speech', () => ({ speech: Object.assign(speech, { onChange: () => () => {} }) }));
vi.mock('./hooks', () => ({ useStore: (_: unknown, pick: (s: unknown) => unknown) => pick({ settings: { readAloud: true } }), useKeyboardNav: () => ({ current: null }) }));

type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, out: Node[] = []): Node[] => {
  if (Array.isArray(n)) n.forEach((x) => all(x, out));
  else if (n && typeof n === 'object' && 'props' in n) {
    out.push(n as Node);
    all((n as Node).props!.children, out);
  }
  return out;
};
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' || typeof n === 'number' ? String(n) : text((n as Node | null)?.props?.children ?? []));
const frames = (n: unknown) => all(n).filter((v) => v.type === Icon).map((v) => v.props!['frame']);
const app = { store: {} } as unknown as App;

describe('S98-37', () => {
  it('AC-098M-3-3 · nhóm một bước không có số ở đầu nhóm, nhóm nhiều bước vẫn có', () => {
    const row = (id: string) => ({ id, text: id, state: 'open' as const, progress: 0, target: 1 });
    const data = {
      title: 'Rừng',
      groups: [
        { id: 'a', name: 'Một', done: 0, total: 1, rows: [row('a1')] },
        { id: 'b', name: 'Hai', done: 1, total: 2, rows: [row('b1'), row('b2')] },
      ],
    } as unknown as Parameters<typeof QuestColumn>[0]['data'];
    const paged = all(QuestColumn({ data, tier: 'sm' })).find((v) => v.props!['name'] === 'map-quests')!;
    const heads = (paged.props!['blocks'] as { head: unknown }[]).map((b) => text(b.head));
    expect(heads).toEqual(['Một', 'Hai1/2']);
  });

  it('AC-098M-9A-7 · Học chơi dùng help; Đọc to sound_on / sound_off, không còn emoji', () => {
    const tools = CoachTools({ app });
    expect(frames(tools)).toContain('help');
    expect(text(tools)).not.toMatch(/❓/);
    for (const [status, frame] of [['ready', 'sound_on'], ['missing', 'sound_off']] as const) {
      speech.status = status;
      for (const compact of [false, true]) {
        const t = ReadAloudToggle({ app, compact });
        expect(frames(t)).toEqual([frame]);
        expect(text(t)).not.toMatch(/🔊|🔇/);
      }
    }
  });
});

describe('S98-40 (PD-818)', () => {
  const raw = JSON.stringify(getContent().talents);
  it('AC-TT-1 · không còn ❤ 💖 trong talents.json', () => {
    expect(raw).not.toMatch(/❤|💖|♥/);
  });
  it('AC-TT-1 · đúng hình và chữ mới theo bảng', () => {
    const nodes = all0(getContent().talents);
    const count = (icon: string) => nodes.filter((n) => n === icon).length;
    expect([count('🌿'), count('🌿⏱'), count('🌿🌙'), count('🧪🌿'), count('🧥➕')]).toEqual([2, 1, 1, 1, 1]);
    for (const s of ['➕ máu +9 %', '🌿 tự hồi máu', '🌿 thêm chiêu vùng hồi nhẹ 5 s']) expect(raw).toContain(s);
  });
});
function all0(v: unknown, out: string[] = []): string[] {
  if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) {
      if (k === 'icon' && typeof x === 'string') out.push(x);
      else all0(x, out);
    }
  return out;
}
