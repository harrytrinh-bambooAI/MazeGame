// K-260101-348 (soát K-345): Space bấm được nút trong khung menu, ô T4 có ổ khoá ≥ 16 px, nhiệm vụ đội chưa mở hiện khoá ở bảng nhiệm vụ vùng (AC-103K-4-5).
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { SOON_PART } from '@/domain/lockLines';
import { useKeyboardNav } from '@/ui/hooks';
import { Journeys } from '@/ui/journeys';
import { closeLock, lockState } from '@/ui/lockNote';

const h = vi.hoisted(() => ({ values: [] as unknown[], i: 0, effects: [] as (() => unknown)[], refs: [] as { current: unknown }[] }));
vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => {
    const f = h.values[h.i++];
    return [f !== undefined ? f : typeof v === 'function' ? (v as () => unknown)() : v, () => {}];
  },
  useRef: (v: unknown) => {
    const r = { current: v };
    h.refs.push(r);
    return r;
  },
  useEffect: (f: () => unknown) => void h.effects.push(f),
}));
vi.mock('@/ui/icons', () => ({ Icon: () => null, CoopIcon: () => null }));

type Node = { type?: unknown; props: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, out: Node[] = []): Node[] => {
  if (Array.isArray(n)) n.forEach((x) => all(x, out));
  else if (n && typeof n === 'object' && 'props' in n) {
    out.push(n as Node);
    all((n as Node).props.children, out);
  }
  return out;
};
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' || typeof n === 'number' ? String(n) : n ? text((n as Node).props?.children ?? []) : '');
const content = getContent();
afterEach(() => {
  closeLock();
  vi.unstubAllGlobals();
});

describe('Space trong khung menu là của nút, không tới phím của ván', () => {
  const mount = () => {
    h.effects = [];
    h.refs = [];
    const subs: Record<string, ((e: unknown) => void)[]> = {};
    const on: Record<string, (e: unknown) => void> = { keydown: (e) => subs['keydown']?.forEach((f) => f(e)), keyup: (e) => subs['keyup']?.forEach((f) => f(e)) };
    const root = { addEventListener: (t: string, f: (e: unknown) => void) => void (subs[t] ??= []).push(f), removeEventListener: () => {}, querySelector: () => null, querySelectorAll: () => [], contains: () => true };
    vi.stubGlobal('document', { activeElement: null, body: {} });
    useKeyboardNav();
    h.refs[0]!.current = root;
    h.effects.forEach((f) => f());
    return on;
  };
  const key = (k: string, button: boolean) => ({ key: k, target: { tagName: button ? 'BUTTON' : 'DIV', closest: () => (button ? {} : null) }, stopPropagation: vi.fn(), preventDefault: vi.fn() });
  it('đang đứng trên nút: chặn lan cả keydown lẫn keyup (không preventDefault để trình duyệt tự bấm)', () => {
    const on = mount();
    for (const t of ['keydown', 'keyup']) {
      const e = key(' ', true);
      on[t]!(e);
      expect(e.stopPropagation, t).toHaveBeenCalled();
      expect(e.preventDefault, t).not.toHaveBeenCalled();
    }
  });
  it('không đứng trên nút, hoặc phím khác: không đụng', () => {
    const on = mount();
    for (const e of [key(' ', false), key('j', true)]) {
      on['keydown']!(e);
      on['keyup']!(e);
      expect(e.stopPropagation).not.toHaveBeenCalled();
    }
  });
});

describe('AC-103K-1-1 · ổ khoá ô tầng 4 ≥ 16 px (vòng và hàng)', () => {
  it.each([
    ['src/ui/talentRing.css', '.tr-ring .nd.t4.is-locked .bd'],
    ['src/ui/talentTab.css', '.tp-node.is-locked .bd'],
  ])('%s', (file, selector) => {
    const line = readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith(selector));
    expect(line).toBeDefined();
    expect(Number(/font-size: (\d+)px/.exec(line!)![1])).toBeGreaterThanOrEqual(16);
  });
});

describe('AC-103K-4-5 · bảng nhiệm vụ vùng: nhiệm vụ đội chưa mở hiện dạng khoá', () => {
  const start = vi.fn();
  const panel = (open: string[], level: number) => {
    h.values = [null, { k: 'side' }];
    h.i = 0;
    const app = { content, coop: open.length > 0, coopOpen: new Set(open), startStory: start, store: { get: () => ({ questDifficulty: 'medium', journeyRegion: 'crystal_mine' }), subscribe: () => () => {} } };
    const v = Journeys({ app, character: { id: 'c', name: 'Bé', classId: 'mage', level, flags: {}, unlockedRegions: ['forest', 'crystal_mine'] }, onBack: () => {} } as never);
    return all(v).find((n) => n.props['data-testid'] === 'story-start-coop_mine');
  };
  it.each([1, 50])('chưa mở (cấp %i): dòng vẫn có tên, 🔒, bấm nghe «Phần này…», không vào ván', (level) => {
    const row = panel([], level)!;
    expect(row).toBeDefined();
    expect(row.props).toMatchObject({ 'aria-disabled': true, class: expect.stringContaining('is-locked') });
    expect(row.props['disabled']).toBeFalsy();
    expect(text(row)).toContain(content.coopQuests.find((q) => q.id === 'coop_mine')!.title);
    expect(text(row)).toContain('🔒');
    start.mockClear();
    (row.props['onClick'] as () => void)();
    expect(start).not.toHaveBeenCalled();
    expect(lockState()).toBe(SOON_PART);
  });
  it('mở rồi thì như thường, bấm là vào', () => {
    const row = panel(['coop_mine'], 50)!;
    expect(String(row.props['class'])).not.toContain('is-locked');
    start.mockClear();
    (row.props['onClick'] as () => void)();
    expect(start).toHaveBeenCalledWith('c', 'coop_mine');
  });
});
