// Bộ giả hook cho bài gọi thẳng component của `base.tsx` (không DOM): mỗi component giữ state riêng theo thứ tự gọi useState.
export type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };

export const hooks = { land: true, wide: false, cur: '', i: 0, state: new Map<string, unknown[]>(), effects: [] as (() => unknown)[], ref: null as unknown };
export function resetHooks() {
  Object.assign(hooks, { land: true, wide: false, cur: '', i: 0 });
  hooks.state.clear();
  hooks.effects = [];
  hooks.ref = null;
}
export function render(name: string, n: Node): Node {
  Object.assign(hooks, { cur: name, i: 0 });
  return (n.type as (p: unknown) => Node)(n.props);
}

export const preactHooks = {
  useState: (init: unknown) => {
    const slots = hooks.state.get(hooks.cur) ?? hooks.state.set(hooks.cur, []).get(hooks.cur)!;
    const i = hooks.i++;
    if (!(i in slots)) slots[i] = typeof init === 'function' ? (init as () => unknown)() : init;
    return [slots[i], (v: unknown) => (slots[i] = typeof v === 'function' ? (v as (p: unknown) => unknown)(slots[i]) : v)];
  },
  useRef: (v: unknown) => ({ current: v ?? hooks.ref }),
  useMemo: (f: () => unknown) => f(),
  useCallback: (f: unknown) => f,
  useEffect: (f: () => unknown) => void hooks.effects.push(f),
  useLayoutEffect: () => {},
};
export const uiHooks = {
  useStore: (store: { get(): unknown }, select: (s: unknown) => unknown) => select(store.get()),
  usePhoneLand: () => hooks.land,
  useCompact: () => true,
  useMedia860: () => hooks.wide,
  useKeyboardNav: () => ({ current: null }),
};

export const all = (n: unknown, ok: (x: Node) => boolean): Node[] => {
  if (Array.isArray(n)) return n.flatMap((c) => all(c, ok));
  if (!n || typeof n !== 'object') return [];
  const x = n as Node;
  return [...(ok(x) ? [x] : []), ...all(x.props?.children, ok)];
};
export const byId = (n: unknown, id: string) => all(n, (x) => x.props?.['data-testid'] === id);
export const byName = (n: unknown, name: string) => all(n, (x) => typeof x.type === 'function' && (x.type as { name: string }).name === name);
export const text = (n: unknown): string => {
  if (Array.isArray(n)) return n.map(text).join('');
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  return n && typeof n === 'object' ? text((n as Node).props?.children) : '';
};
