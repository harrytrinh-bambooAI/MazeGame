// K-260101-53 (TECH-101 T1) · Khoá TỪNG BYTE tin relay → máy cho phòng không dùng `cap`: app 0.9.6 (v6) và máy `?party6` cũ (v7, `max: 6`).
// Tệp snapshot sinh trên mã TRƯỚC khi sửa (e5265a96); đỏ = relay mới đổi tin của máy cũ.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRelayCore } from './core.mjs';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());

function rig() {
  const core = createRelayCore({ mode: 'lan' }) as any;
  const log: string[] = [];
  let code = '';
  const client = (name: string, v: number) => {
    const handlers: Record<string, (...a: any[]) => void> = {};
    const ws: any = {
      readyState: 1,
      on: (e: string, f: any) => (handlers[e] = f),
      send: (s: string) => {
        const m = JSON.parse(s);
        if (m.t === 'created') code = m.code;
        log.push(`${name} < ${s}`);
      },
      close: () => {
        ws.readyState = 3;
        handlers.close?.();
      },
      terminate: () => ws.close(),
    };
    core.accept(ws, {});
    const tokens: string[] = [];
    const send = ws.send;
    ws.send = (s: string) => {
      const m = JSON.parse(s);
      if (m.token) tokens[0] = m.token;
      send(s);
    };
    return {
      say: (m: any) => {
        const withV = ['create', 'join', 'rejoin', 'list'].includes(m.t) ? { v, ...m } : m;
        handlers.message!(Buffer.from(JSON.stringify({ ...withV, ...(m.t === 'join' || m.t === 'rejoin' ? { code } : {}) })), false);
        vi.advanceTimersByTime(50);
      },
      drop: () => (ws.close(), vi.advanceTimersByTime(50)),
      token: () => tokens[0]!,
    };
  };
  const text = () => log.join('\n').replaceAll(code, 'CODE').replace(/"token":"[0-9a-f]{16}"/g, '"token":"TOKEN"');
  return { client, text };
}

describe.each([
  ['v6-3-be', 6, undefined],
  ['v7-party6-cu', 7, 6],
] as const)('relay · tin của máy không dùng cap (%s)', (label, v, max) => {
  it('tạo → vào → đầy → chơi → vào muộn → rớt, nối lại → rời: từng byte như trước', async () => {
    const { client, text } = rig();
    const viewer = client('xem', v);
    viewer.say({ t: 'list' });
    const h = client('h', v);
    h.say({ t: 'create', ...(max ? { max } : {}) });
    const a = client('a', v);
    const b = client('b', v);
    a.say({ t: 'join', pin: '' });
    h.say({ t: 'm', d: { k: 'hello', hero: { cls: 'guardian', g: 'm', lv: 5 } } });
    h.say({ t: 'lock', on: true, party: [0, 1], r: 'forest' });
    h.say({ t: 'm', d: { k: 'start', party: [0, 1] } });
    b.say({ t: 'join', pin: '' });
    h.say({ t: 'lock', on: true, party: [0, 1, 2], r: 'forest' });
    a.say({ t: 'm', d: { k: 'need' }, to: 0 });
    for (let i = 3; i < 7; i++) client(`c${i}`, v).say({ t: 'join', pin: '' });
    const token = a.token();
    a.drop();
    const a2 = client('a2', v);
    a2.say({ t: 'rejoin', seat: 1, token });
    b.say({ t: 'bye' });
    h.say({ t: 'lock', on: false });
    h.say({ t: 'bye' });
    await expect(text()).toMatchFileSnapshot(`./__wire__/${label}.txt`);
  });
});
