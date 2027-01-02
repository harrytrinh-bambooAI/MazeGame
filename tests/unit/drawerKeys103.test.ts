// K-260101-308 · AC-103G-57-3 phím và tay cầm khi ngăn đang mở (TC-103G-57-3-2, 3-3). Không có DOM: phần tử giả có hộp đo.
// Khung 0..667, ngăn rộng 342 (mép trái 325). «che» nằm dưới ngăn, «thấy» nằm bên trái, «ngăn» là nút trong ngăn.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { underDrawer } from '@/app/drawerCover';
import { pollGamepad } from '@/app/gamepad';
import { useKeyboardNav } from '@/ui/hooks';

const h = vi.hoisted(() => ({ root: null as unknown, effects: [] as (() => unknown)[] }));
vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v === null ? h.root : v }),
  useEffect: (f: () => unknown) => void h.effects.push(f),
}));
afterEach(() => {
  vi.unstubAllGlobals();
  h.effects = [];
});

type Fake = ReturnType<typeof world>['cover'];
function world(open = true) {
  const doc = { activeElement: null as unknown, body: {}, documentElement: { dataset: {} as Record<string, string> } };
  const keys: string[] = [];
  let onKey: (e: unknown) => void = () => {};
  const drawer = { getBoundingClientRect: () => ({ width: 342, right: 900 }), contains: (e: unknown) => e === inside };
  const host = { getBoundingClientRect: () => ({ right: 667 }), querySelector: () => (open ? drawer : null) };
  const el = (name: string, right: number) => {
    const e = {
      name,
      clicks: 0,
      tagName: 'BUTTON',
      closest: (s: string) => (s === '.drawer-host' ? host : null),
      getBoundingClientRect: () => ({ right }),
      getClientRects: () => [{}],
      contains: (x: unknown) => x === e,
      focus: () => void (doc.activeElement = e),
      click: () => void e.clicks++,
      dispatchEvent: (ev: { key: string }) => (keys.push(ev.key), onKey({ key: ev.key, target: e, preventDefault() {}, stopPropagation() {} }), true),
    };
    return e;
  };
  const seen = el('thấy', 320);
  const cover = el('che', 520);
  const inside = el('ngăn', 660);
  const all = [seen, cover, inside];
  const root = {
    querySelector: () => null,
    querySelectorAll: () => all,
    contains: (x: unknown) => all.includes(x as Fake),
    addEventListener: (_: string, f: (e: unknown) => void) => (onKey = f),
    removeEventListener: () => {},
  };
  vi.stubGlobal('document', Object.assign(doc, { querySelectorAll: () => all, querySelector: () => null }));
  return { doc, seen, cover, inside, root, keys, press: (key: string, shiftKey = false) => onKey({ key, shiftKey, target: doc.activeElement, preventDefault() {}, stopPropagation() {} }) };
}
const active = (w: ReturnType<typeof world>) => (w.doc.activeElement as Fake).name;

describe('underDrawer: chỉ phần bị ngăn che', () => {
  it('che một phần cũng tính; món bên trái và nút trong ngăn thì không; không có ngăn thì không che gì', () => {
    const w = world();
    expect([w.seen, w.cover, w.inside].map((e) => underDrawer(e as never))).toEqual([false, true, false]);
    expect(underDrawer(world(false).cover as never)).toBe(false);
  });
});

describe('AC-103G-57-3 · bàn phím', () => {
  it('Tab, Shift+Tab, 4 mũi tên 30 lần: đi giữa phần còn thấy và ngăn, không bao giờ vào món bị che', () => {
    const w = world();
    h.root = w.root;
    useKeyboardNav();
    for (const f of h.effects) f();
    const seen = new Set<string>([active(w)]);
    for (let i = 0; i < 30; i++)
      for (const [k, s] of [['Tab', false], ['Tab', true], ['ArrowDown', false], ['ArrowUp', false], ['ArrowLeft', false], ['ArrowRight', false], ['ArrowRight', false]] as const) {
        w.press(k, s);
        seen.add(active(w));
      }
    expect([...seen].sort()).toEqual(['ngăn', 'thấy']);
  });
});

describe('AC-103G-57-3 · tay cầm', () => {
  const pad = (...down: number[]) => {
    const buttons = Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i), value: down.includes(i) ? 1 : 0 }));
    vi.stubGlobal('navigator', { getGamepads: () => [{ id: 'x', connected: true, axes: [0, 0, 0, 0], buttons }] });
  };
  class Key {
    key: string;
    constructor(_: string, o: { key: string }) {
      this.key = o.key;
    }
  }
  it('d-pad 30 lần không vào món bị che; ✕ bấm trong ngăn; ○ phát Escape (đóng ngăn trước)', () => {
    const w = world();
    vi.stubGlobal('KeyboardEvent', Key);
    h.root = w.root;
    useKeyboardNav();
    for (const f of h.effects) f();
    let now = 0;
    const tap = (b: number) => (pad(b), pollGamepad((now += 20)), pad(), pollGamepad((now += 20)));
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) for (const b of [12, 13, 14, 15]) (tap(b), seen.add(active(w)));
    expect([...seen].sort()).toEqual(['ngăn', 'thấy']);
    w.inside.focus();
    tap(0);
    expect([w.inside.clicks, w.cover.clicks]).toEqual([1, 0]);
    tap(1);
    expect(w.keys.at(-1)).toBe('Escape');
  });
  it('focus đang ở món bị che: ✕ kéo ra chỗ thấy được, không bấm món đó', () => {
    const w = world();
    vi.stubGlobal('KeyboardEvent', Key);
    w.cover.focus();
    pad(0);
    pollGamepad(10);
    pad();
    pollGamepad(30);
    expect(w.cover.clicks).toBe(0);
    expect(active(w)).toBe('thấy');
  });
});

describe('AC-103G-57-3 · mở ngăn bằng phím / tay cầm', () => {
  it('base.tsx hỏi underDrawer để đưa focus vào ngăn; không còn khoá cả lưới', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/ui/base.tsx', 'utf8');
    expect(src).toContain('!underDrawer(a)) return;');
    expect(src).not.toContain('inert={');
  });
});
