// AC-103E-2-5 (bánh xe hệ) + US-103-PHAN-UNG-HE mục 2 (sáu ô phản ứng). Gọi thẳng component, đi cây vnode.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const hooks = vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 667, innerHeight: 375, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', hash: '', hostname: 'localhost', pathname: '/' };
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, removeEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
  g['addEventListener'] ??= () => {};
  return { set: vi.fn() };
});
vi.mock('preact/hooks', () => ({ useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, hooks.set], useEffect: () => {}, useRef: (v: unknown) => ({ current: v }), useCallback: (f: unknown) => f, useMemo: (f: () => unknown) => f() }));

import { MEDIC_LINE, REACTION_NAMES, WHEEL_LINE } from '@/app/elementVoice';
import { markReactions, seenReactions } from '@/app/reactionSeen';
import { getContent } from '@/content';
import { ELEMENT_ICON } from '@/domain/elementMarks';
import { SOON_PART } from '@/domain/lockLines';
import { ElementWheel } from './elementWheel';
import * as lockNote from './lockNote';
import { HelpTabs } from './helpTabs';

/* eslint-disable @typescript-eslint/no-explicit-any -- cây vnode */
const content = getContent();

function all(node: any, testid: string, out: any[] = []): any[] {
  if (Array.isArray(node)) node.forEach((n) => all(n, testid, out));
  else if (node && typeof node === 'object') {
    if (node.props?.['data-testid'] === testid) out.push(node);
    all(node.props?.children, testid, out);
  }
  return out;
}

const wheel = (o: { seen?: string[]; hx?: boolean } = {}) => {
  const say = vi.fn();
  const tree = ElementWheel({ content, seen: o.seen ?? [], hx: o.hx ?? true, say });
  return { say, tree, get: (id: string) => all(tree, id) };
};

describe('AC-103E-2-5 · bánh xe hệ', () => {
  it('hai vòng đúng thứ tự dữ liệu, mười hình khác nhau; Y dược đứng ngoài', () => {
    const w = wheel();
    const rings = w.get('ew-ring');
    expect(rings.map((r) => all(r, 'ew-node').map((n) => n.props['data-el']))).toEqual(content.combat.elements!.cycles);
    expect(new Set(w.get('ew-node').map((n) => n.props.children)).size).toBe(10);
    expect(w.get('ew-medic')).toHaveLength(1);
    expect(rings.flatMap((r) => all(r, 'ew-medic'))).toHaveLength(0);
  });

  it('22 quái trong trang đều có hình hệ; chạm quái thì sáng đúng nút hệ', () => {
    const w = wheel();
    const foes = w.get('ew-foe');
    expect(foes).toHaveLength(22);
    for (const f of foes) expect(f.props.children[1].props.children).toBe(ELEMENT_ICON[f.props['data-el']]);
    hooks.set.mockClear();
    foes[0].props.onClick();
    expect(hooks.set).toHaveBeenCalledWith({ el: 'sinhvat', text: 'Sói Thép Rêu' });
    expect(w.say).not.toHaveBeenCalled();
  });

  it('chạm bánh xe đọc V2, chạm Y dược đọc V3', () => {
    const w = wheel();
    w.get('ew-node')[3].props.onClick();
    w.get('ew-medic')[0].props.onClick();
    expect(w.say.mock.calls.map((c) => c[0])).toEqual([WHEEL_LINE, MEDIC_LINE]);
  });
});

describe('sáu ô phản ứng', () => {
  it('đủ 6 ô, ô chưa nổ thì mờ, chạm đọc tên', () => {
    const w = wheel({ seen: ['R2'] });
    const boxes = w.get('ew-react');
    expect(boxes.map((b) => b.props['data-id'])).toEqual(['R1', 'R2', 'R3', 'R4', 'R5', 'R6']);
    expect(boxes.map((b) => /\bdim\b/.test(b.props.class))).toEqual([true, false, true, true, true, true]);
    const pics = content.combat.reactions!.pairs.map((p) => p.els.map((e) => ELEMENT_ICON[e]).join(''));
    expect(boxes.map((b) => b.props.children[1].props.children)).toEqual([...pics, '']);
    for (const b of boxes) b.props.onClick();
    expect(w.say.mock.calls.map((c) => c[0])).toEqual(Object.values(REACTION_NAMES));
  });

  it('phản ứng còn tắt: sáu ô vẫn hiện, khoá, bấm ra câu hẹn, không đọc tên', () => {
    const w = wheel({ hx: false, seen: ['R2'] });
    const boxes = w.get('ew-react');
    expect(boxes).toHaveLength(6);
    for (const b of boxes) expect([b.props['aria-disabled'], b.props.disabled, /\bdim\b/.test(b.props.class)]).toEqual([true, undefined, true]);
    boxes[1].props.onClick();
    expect(lockNote.lockState()).toBe(SOON_PART);
    expect(w.say).not.toHaveBeenCalled();
    lockNote.closeLock();
  });

  it('dấu «đã thấy nổ» nhớ theo nhân vật', () => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) });
    markReactions('a', ['R1']);
    markReactions('a', ['R1', 'R6']);
    expect(seenReactions('a')).toEqual(['R1', 'R6']);
    expect(seenReactions('b')).toEqual([]);
    vi.unstubAllGlobals();
  });
});

describe('thẻ «Hệ» trong Cẩm nang', () => {
  const tab = (he: boolean) => {
    const setTab = vi.fn();
    const t = all(HelpTabs({ tab: 'rules', setTab, he }), 'help-tab-wheel')[0];
    return { setTab, t };
  };

  it('hệ bật: mở trang', () => {
    const { setTab, t } = tab(true);
    t.props.onClick();
    expect(setTab).toHaveBeenCalledWith('wheel');
  });

  it('thẻ khoá xám như thẻ khoá khác (AC-103K-1-1): nền #222, chữ #c4c4c4', () => {
    const css = readFileSync('src/ui/lockNote.css', 'utf8');
    expect(css).toMatch(/button\.chip\.is-locked[^{]*\{[^}]*background: #222;[^}]*color: #c4c4c4/);
    expect(tab(false).t.props.class).toBe('chip is-locked');
  });

  it('hệ tắt: vẫn hiện, khoá, không đổi trang (US-103-PHAN-KHOA)', () => {
    const { setTab, t } = tab(false);
    expect([t.props['aria-disabled'], /is-locked/.test(t.props.class)]).toEqual([true, true]);
    t.props.onClick();
    expect(setTab).not.toHaveBeenCalled();
    expect(lockNote.lockState()).toBe(SOON_PART);
    lockNote.closeLock();
  });
});
