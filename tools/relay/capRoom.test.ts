// K-260101-53 (TECH-101 T1) · Relay: trần phòng là một số 3..6 (`create.cap`), ván mọi vùng cùng trần, xô tin theo cỡ, biến tắt nhanh `ROOM_CAP_MAX`.
// AC-101-1-1, 2-1, 6-7, 6-8, 7-3, 7-4, 7-5, 7-6 (phía relay). Lõi phòng + socket giả + đồng hồ giả.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRelayCore } from './core.mjs';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());

type Msg = Record<string, any>;
function rig(options: Record<string, unknown> = {}) {
  const core = createRelayCore({ mode: 'lan', ...options }) as any;
  let code = '';
  const client = (v = 7) => {
    const handlers: Record<string, (...a: any[]) => void> = {};
    const got: Msg[] = [];
    const ws: any = {
      readyState: 1,
      on: (e: string, f: any) => (handlers[e] = f),
      send: (s: string) => {
        const m = JSON.parse(s);
        if (m.t === 'created') code = m.code;
        got.push(m);
      },
      close: () => {
        ws.readyState = 3;
        handlers.close?.();
      },
      terminate: () => ws.close(),
      ping: () => handlers.pong?.(),
    };
    core.accept(ws, {});
    const raw = (m: Msg) => handlers.message!(Buffer.from(JSON.stringify(m)), false);
    return {
      got,
      raw,
      say: (m: Msg) => {
        raw({ ...(['create', 'join', 'rejoin', 'list'].includes(m.t) ? { v } : {}), ...(m.t === 'join' || m.t === 'rejoin' ? { code } : {}), ...m });
        vi.advanceTimersByTime(50);
      },
      last: (t: string) => got.filter((m) => m.t === t).at(-1),
      drop: () => ws.close(),
    };
  };
  /** Phòng do chủ tạo với `create`, thêm `n - 1` bé bản `v`. */
  const team = (n: number, create: Msg, v = 7) => {
    const h = client(7);
    h.say({ t: 'create', ...create });
    const guests = Array.from({ length: n - 1 }, () => {
      const c = client(v);
      c.say({ t: 'join', pin: '' });
      return c;
    });
    return { h, guests, all: [h, ...guests], room: () => [...core.rooms.values()][0] };
  };
  return { core, client, team };
}

describe.each([3, 4, 5, 6])('trần %i', (cap) => {
  it('đủ N ghế, bé thứ N + 1 «full», báo `cap`; ván MỌI vùng tới N bé, không xoay hàng chờ', () => {
    const { client, team } = rig();
    const { h, guests, all, room } = team(cap, { cap });
    expect(h.last('created')).toMatchObject({ max: cap, cap });
    expect(guests.at(-1)!.last('joined')).toMatchObject({ max: cap, cap, seat: cap - 1 });
    const extra = client(7);
    extra.say({ t: 'join', pin: '' });
    expect(extra.last('err')).toEqual({ t: 'err', c: 'full' });
    for (const r of ['forest', 'castle', 'village']) {
      h.say({ t: 'lock', on: true, party: [...Array(cap).keys()], r });
      expect([...room().party]).toEqual([...Array(cap).keys()]);
      const before = all.map((c) => c.got.length);
      h.say({ t: 'm', d: { k: 'x' } });
      expect(all.slice(1).every((c, i) => c.got.length === before[i + 1]! + 1)).toBe(true);
      h.say({ t: 'lock', on: false });
    }
    expect(room().queue).toEqual([...Array(cap).keys()].slice(1));
  });
});

describe('máy cũ (AC-101-7-4, 7-5, 7-6)', () => {
  it('phòng cap 6 đã có ghế 4 → máy v6 «full» ngay, ván không đổi; máy v6 không nhận `cap`', () => {
    const { client, team } = rig();
    const { h, room } = team(4, { cap: 6 });
    h.say({ t: 'lock', on: true, party: [0, 1, 2, 3], r: 'forest' });
    const old = client(6);
    old.say({ t: 'join', pin: '' });
    expect(old.got).toEqual([{ t: 'err', c: 'full' }]);
    expect([...room().party]).toEqual([0, 1, 2, 3]);
  });
  it('phòng cap 6 mới có 2 ghế → máy v6 vào được, phòng khoá ở 3, không trường lạ', () => {
    const { client, team } = rig();
    const { h, room } = team(2, { cap: 6 });
    const old = client(6);
    old.say({ t: 'join', pin: '' });
    expect(old.last('joined')!.max).toBe(3);
    expect(old.last('joined')).not.toHaveProperty('cap');
    const late = client(7);
    late.say({ t: 'join', pin: '' });
    expect(late.last('err')).toEqual({ t: 'err', c: 'full' });
    h.say({ t: 'lock', on: true, party: [0, 1, 2], r: 'forest' });
    expect([...room().party]).toEqual([0, 1, 2]);
  });
  it('`max: 6` kiểu cũ: luật cũ (làng 6, mê cung 3), không có `cap`', () => {
    const { team } = rig();
    const { h, guests, room } = team(6, { max: 6 });
    expect(h.last('created')).not.toHaveProperty('cap');
    expect(guests[0]!.last('joined')).not.toHaveProperty('cap');
    h.say({ t: 'lock', on: true, party: [0, 1, 2, 3, 4, 5], r: 'forest' });
    expect(room().party.size).toBe(3);
    h.say({ t: 'lock', on: false });
    h.say({ t: 'lock', on: true, party: [0, 1, 2, 3, 4, 5], r: 'village' });
    expect(room().party.size).toBe(6);
  });
  it.each([2, 7, 4.5, '4', null])('`cap` sai (%s) hoặc từ máy v6 → phòng 3 như thường', (bad) => {
    const { client, team } = rig();
    expect(team(1, { cap: bad }).h.last('created')).toEqual(expect.not.objectContaining({ cap: expect.anything() }));
    const v6 = client(6);
    v6.say({ t: 'create', cap: 6 });
    expect(v6.last('created')).toMatchObject({ max: 3 });
    expect(v6.last('created')).not.toHaveProperty('cap');
  });
});

describe('tắt nhanh: `capMax` (biến ROOM_CAP_MAX)', () => {
  it.each([{ cap: 6 }, { max: 6 }])('capMax 3: phòng mới %o tối đa 3, bé thứ 4 «full»', (create) => {
    const { client, team } = rig({ capMax: 3 });
    const { h } = team(3, create);
    expect(h.last('created')!.max).toBe(3);
    const d = client(7);
    d.say({ t: 'join', pin: '' });
    expect(d.last('err')).toEqual({ t: 'err', c: 'full' });
  });
  it('capMax 4: xin 6 được 4, làng của `max: 6` cũ cũng tới 4', () => {
    const { team } = rig({ capMax: 4 });
    const { h, room } = team(4, { max: 6 });
    expect(h.last('created')!.max).toBe(4);
    h.say({ t: 'lock', on: true, party: [0, 1, 2, 3], r: 'village' });
    expect(room().party.size).toBe(4);
  });
});

describe('xô tin theo cỡ (AC-101-7-3)', () => {
  /** `perSec` tin mỗi giây, rải theo mili giây, trong `secs` giây; trả số tin bị từ chối. */
  function flood(create: Msg, perSec: number, secs: number) {
    const { team } = rig();
    const { all } = team('cap' in create ? (create.cap as number) : 3, create);
    let sent = 0;
    for (let ms = 10; ms <= secs * 1000; ms += 10) {
      vi.advanceTimersByTime(10);
      for (const due = Math.floor((ms * perSec) / 1000); sent < due; sent++) all[sent % all.length]!.raw({ t: 'm', to: 0, d: { k: 'x' } });
    }
    return all.reduce((n, c) => n + c.got.filter((m) => m.t === 'err' && m.c === 'rate').length, 0);
  }
  it('phòng cap 6: 600 tin/giây trong 10 phút không mất tin nào', () => {
    expect(flood({ cap: 6 }, 600, 600)).toBe(0);
  }, 400_000);
  it('phòng 3 giữ nguyên 500/giây: 600 tin/giây thì có mất', () => {
    expect(flood({}, 600, 30)).toBeGreaterThan(0);
  });
  it('phòng cap 6 vẫn có trần: 900 tin/giây thì có mất', () => {
    expect(flood({ cap: 6 }, 900, 30)).toBeGreaterThan(0);
  });
});

describe('biến môi trường ROOM_CAP_MAX ở relay-server (chạy thật, cục bộ)', () => {
  it('ROOM_CAP_MAX=3: chủ phòng xin 6 chỉ được 3', async () => {
    vi.useRealTimers();
    const port = 20_000 + (process.pid % 20_000);
    const child = spawn(process.execPath, [fileURLToPath(new URL('./relay-server.mjs', import.meta.url))], { env: { PATH: process.env.PATH, PORT: String(port), HOST: '127.0.0.1', ROOM_CAP_MAX: '3' }, stdio: ['ignore', 'pipe', 'ignore'] });
    try {
      await new Promise((ok, fail) => {
        child.stdout.once('data', ok);
        child.once('exit', () => fail(new Error('relay thoát')));
      });
      const ws = new WebSocket(`ws://127.0.0.1:${port}/lan`);
      const created = await new Promise<Msg>((ok, fail) => {
        ws.addEventListener('open', () => ws.send(JSON.stringify({ t: 'create', v: 7, cap: 6 })));
        ws.addEventListener('message', (e) => {
          const m = JSON.parse(String(e.data));
          if (m.t === 'created') ok(m);
        });
        ws.addEventListener('error', () => fail(new Error('ws')));
      });
      ws.close();
      expect(created).toMatchObject({ max: 3, cap: 3 });
    } finally {
      child.kill();
    }
  }, 60_000);
});

it('phòng `cap`: tin `join` / `leave` gửi máy v7 mang trần hiện tại; máy v6 và phòng thường không có trường lạ', () => {
  const { client, team } = rig();
  const { h } = team(2, { cap: 6 });
  expect(h.last('join')).toEqual({ t: 'join', seat: 1, max: 6 });
  const old = client(6);
  old.say({ t: 'join', pin: '' });
  expect(h.last('join')).toEqual({ t: 'join', seat: 2, max: 3 });
  old.say({ t: 'bye' });
  expect(h.last('leave')).toEqual({ t: 'leave', seat: 2, max: 6 });
  const plain = rig();
  const p = plain.team(3, {});
  expect(p.h.last('join')).toEqual({ t: 'join', seat: 2 });
});
