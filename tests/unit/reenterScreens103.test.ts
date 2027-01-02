// K-260101-484 · TC-103I-4-2-1 (AC-103ID-2-2) và TC-103I-6-1-1 (AC-103ID-4-1): đường vào Làng của App thật và danh sách bé ở sảnh «Chơi cùng».
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/', protocol: 'http:', host: 'x', hostname: 'x' };
  g['screen'] ??= { width: 932, height: 430 };
  g['addEventListener'] ??= () => {};
  g['removeEventListener'] ??= () => {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); }, apply: () => mk() });
  return { default: mk(), __esModule: true };
});
const hooks = vi.hoisted(() => ({ slots: [] as unknown[], i: 0, effects: [] as (() => unknown)[] }));
vi.mock('preact/hooks', () => {
  const slot = <T,>(init: () => T): [T, (v: unknown) => void] => {
    const k = hooks.i++;
    if (!(k in hooks.slots)) hooks.slots[k] = init();
    return [hooks.slots[k] as T, (v) => void (hooks.slots[k] = typeof v === 'function' ? (v as (p: unknown) => unknown)(hooks.slots[k]) : v)];
  };
  function effect(f: () => unknown, deps?: unknown[]) {
    const seen = slot<{ deps?: unknown[] | undefined }>(() => ({}))[0];
    if (deps && seen.deps && deps.length === seen.deps.length && deps.every((d, k) => Object.is(d, seen.deps![k]))) return;
    seen.deps = deps;
    hooks.effects.push(f);
  }
  return {
    useState: (v: unknown) => slot(() => (typeof v === 'function' ? (v as () => unknown)() : v)),
    useRef: (v: unknown) => slot(() => ({ current: v }))[0],
    useMemo: (f: () => unknown) => f(),
    useCallback: (f: unknown) => f,
    useEffect: effect,
    useLayoutEffect: effect,
  };
});
vi.mock('@/ui/icons', () => ({ Icon: () => null }));

import { App } from '@/app/App';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { Lobby } from '@/ui/lobby';
import { content, sleep, startServer, stopServer, taken } from '../../tools/relay/reenterKit';

beforeAll(startServer);
afterAll(stopServer);

/* eslint-disable @typescript-eslint/no-explicit-any -- App / cảnh giả */
describe('TC-103I-4-2-1 · chọn bé trước khi lượt đồng bộ đầu xong, máy chủ trả 409', () => {
  it('không vào Làng bằng bản cũ; lần chọn bé phải qua màn nhập ID; nhập xong được bản máy chủ', async () => {
    const s = await taken();
    const state: any = { screen: 'title', charId: null, settings: {}, characters: [] };
    const started: string[] = [];
    const app: any = Object.assign(Object.create(App.prototype), {
      content,
      accounts: s.a.app,
      service: s.a.svc,
      store: { get: () => state, set: (p: object) => void Object.assign(state, p) },
      bus: { emit: (e: string) => void (e === 'startLevel' && started.push(e)) },
      partySeq: 0,
      party: null,
      toast() {},
      whileStarting: (f: () => unknown) => f(),
      restDismiss() {},
      leavePractice() {},
      endParty() {},
      offerPendingBossPick() {},
      beginLog() {},
      activeMaze: () => null,
      telemetry: { startRun() {}, endRun() {} },
      quitToTitle: async () => void Object.assign(state, { screen: 'title', inVillage: false }),
    });
    // Máy chủ báo bị lấy chỗ → đúng hàm App đang nối vào lớp đồng bộ.
    (s.a.app as any).onKicked = (c: string) => app.onKicked(c);
    // Như `pick` ở màn chọn bé: chưa biết bị lấy chỗ nên vào thẳng.
    expect(await s.a.app.needsLogin(s.charId)).toBe(false);
    await app.enterVillage(s.charId);
    await s.a.settle();
    const inOld = state.screen !== 'title' && (await s.a.me(s.charId)).level < s.want.level;
    expect({ vaoBanCu: inOld, vaoLang: !!state.inVillage }, 'không vào bản cũ, ở lại màn đầu').toEqual({ vaoBanCu: false, vaoLang: false });
    expect(await s.a.app.needsLogin(s.charId), 'chọn bé tiếp theo → màn nhập ID').toBe(true);
    expect((await s.a.app.login(s.id)).ok).toBe(true);
    expect((await s.a.me(s.charId)).level).toBe(s.want.level);
  });
});

type Node = { type?: unknown; props?: Record<string, any> };
const find = (n: unknown, ok: (x: Node) => boolean): Node[] => {
  if (Array.isArray(n)) return n.flatMap((c) => find(c, ok));
  const x = n as Node | null;
  if (!x || typeof x !== 'object' || !x.props) return [];
  return [...(ok(x) ? [x] : []), ...find(x.props['children'], ok)];
};

describe('TC-103I-6-1-1 · sảnh «Chơi cùng» không có bé đã bị lấy chỗ', () => {
  it.each(['(a) chưa nhập lại ID', '(b) còn nợ bản máy chủ'])('%s: danh sách không có bé A, bé B được chọn sẵn', async (which) => {
    const s = await taken('An');
    expect(await s.a.app.sync(s.charId)).toBe('kicked');
    if (which.startsWith('(b)')) {
      s.a.breakImport(true);
      expect((await s.a.app.login(s.id)).ok).toBe(false);
      await s.a.settle();
    }
    const bi = (await s.a.svc.createCharacter({ name: 'Bi', classId: 'guardian', gender: 'male' })).id;
    const cu = (await s.a.svc.createCharacter({ name: 'Cu', classId: 'guardian', gender: 'male' })).id;
    const kids = await s.a.disk.listCharacters();
    const at: Record<string, number> = { [s.charId]: 3e12, [bi]: 2e12, [cu]: 1e12 }; // bé A chơi gần nhất
    const state = { characters: kids.map((c) => ({ ...c, updatedAt: at[c.id]! })), settings: { internetPlay: true, readAloud: false } };
    const closed = vi.fn();
    const app = {
      content,
      accounts: s.a.app,
      store: { get: () => state, subscribe: () => () => {} },
      lobbySess: { kind: 'internet' },
      collectLate: async () => {},
      takeLobbySession: () => new LanSession({ url: 'ws://x/lan', WebSocketCtor: new FakeNetwork().WebSocketCtor, hero: { cls: 'guardian', g: 'm', n: 'Bi', lv: 1 } } as never),
      service: { openCharacter: async () => {}, view: () => ({ character: state.characters[0], items: new Map() }) },
      coop: false,
      party6: false,
      partyCap: 3,
      toast: () => {},
    };
    hooks.slots = [];
    let tree: unknown;
    for (let pass = 0; pass < 4; pass++) {
      hooks.i = 0;
      hooks.effects = [];
      const outer = Lobby({ app, onClose: closed } as never) as unknown as Node;
      tree = (outer.type as (p: unknown) => unknown)(outer.props);
      for (const f of hooks.effects) {
        try {
          f();
        } catch {
          /* hiệu ứng cần DOM */
        }
      }
      await sleep(50);
    }
    const cards = find(tree, (x) => x.type === 'button' && ['An', 'Bi', 'Cu'].includes(x.props!['aria-label']));
    expect(cards.map((c) => c.props!['aria-label'])).toEqual(['Bi', 'Cu']);
    expect(cards.filter((c) => String(c.props!['class']).split(' ').includes('on')).map((c) => c.props!['aria-label'])).toEqual(['Bi']);
    expect(closed).not.toHaveBeenCalled();
  });
});
