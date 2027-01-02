// K-260101-493 · TC-103W-1-4, AC-101-6-12 (PD-1228): khách mất mạng lúc đội thắng, đội trưởng rời màn thắng bằng đường khác
// ((a) bấm 🚪, (b) đóng app). Khách cắm lại, chờ tới 170 s: thưởng ván vừa thắng còn đúng một lần, không treo.
// Đội giả hai máy (`coopTestKit`, ghế 2 rời trước khi thắng). Phần nút 🚪 / màn hình: tests/e2e/pull_guest101.spec.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flush, rig } from '@/party/coopTestKit';
import type { SimEvent } from '@/sim/types';

type Rig = Awaited<ReturnType<typeof rig>>;
const TYPES = ['bossDefeated', 'chestOpened', 'enemyDefeated'];

function rewards(r: Rig) {
  const w = r.world(0);
  const at = { x: w.heroes[0]!.pos.x, y: w.heroes[0]!.pos.y };
  const credit = w.creditSeats(at);
  for (const e of [
    { type: 'enemyDefeated', uid: 999, enemyId: 'leaf_beetle', spawnId: 'm1', level: 5, elite: false, ...at, credit },
    { type: 'chestOpened', spawnId: 'c1', treasure: false, ...at },
    { type: 'bossDefeated', bossId: 'moss_bear', spawnId: 'boss', level: 5, ...at, credit },
  ] as SimEvent[])
    w.emit(e);
}
const paid = (r: Rig, i: number) => r.seen[i]!.flatMap((e) => (e !== 'END' && TYPES.includes(e.type) ? [e.type] : [])).sort();

const LEAVE = {
  '(a) đội trưởng bấm 🚪': async (r: Rig) => {
    r.sessions[0]!.leave();
    await flush();
  },
  '(b) đội trưởng đóng app': async (r: Rig) => {
    const ws = (r.sessions[0]!.conn as unknown as { ws: { net: { rooms: Map<string, unknown>; drop(a: unknown, seat: number, c: boolean): void }; onclose: unknown; drop(): void } }).ws;
    const net = ws.net;
    const room = [...net.rooms.values()][0];
    ws.onclose = null;
    ws.drop();
    r.sessions[0]!.conn.stop();
    net.drop(room, 0, true);
    await flush();
  },
} as const;

describe.each(Object.entries(LEAVE))('TC-103W-1-4 · %s', (_how, leave) => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
    vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  async function run(gotBeforeDrop: boolean) {
    const r = await rig();
    r.sessions[2]!.leave(); // đội còn hai máy
    await flush();
    if (gotBeforeDrop) {
      rewards(r);
      await r.tick(20);
      await r.drop(1);
    } else {
      r.cut(1);
      rewards(r);
      await r.tick(10);
      await r.drop(1);
    }
    r.ctx[0]!.host!.end('win');
    await flush();
    await leave(r);
    await r.back();
    for (let s = 0; s < 170; s += 5) {
      await vi.advanceTimersByTimeAsync(5000);
      await flush();
    }
    return r;
  }
  const settled = (r: Rig) => {
    const room = r.sessions[1]!.room;
    // Được phép chờ; nếu đã là đội trưởng thì phải đi tiếp được (sảnh, không kẹt «chờ»).
    if (room.me >= 0 && room.me === room.host) expect([room.phase, room.waiting], 'lên đội trưởng thì đi tiếp được').toEqual(['lobby', false]);
  };

  it('thưởng đã tới trước khi rớt: sau khi cắm lại vẫn đúng một lần, không treo', async () => {
    const r = await run(true);
    expect(paid(r, 1)).toEqual(TYPES);
    settled(r);
  });

  it('mạng chết đúng lúc thắng (thưởng chưa tới): sau khi cắm lại có đúng một lần', async () => {
    const r = await run(false);
    expect(paid(r, 1)).toEqual(TYPES);
    settled(r);
  });

  // K-260101-498: relay giữ tin; nhận trùng thì bỏ.
  it('cắm lại rồi rớt, cắm lại lần nữa: vẫn đúng một lần', async () => {
    const r = await run(false);
    await r.drop(1);
    await r.back();
    expect(paid(r, 1)).toEqual(TYPES);
  });

  it('khách tải lại trang rồi «Về đội»: nhận sổ thưởng của ván đúng một lần', async () => {
    const r = await rig();
    r.sessions[2]!.leave();
    await flush();
    r.cut(1);
    rewards(r);
    await r.tick(10);
    await r.drop(1);
    r.ctx[0]!.host!.end('win');
    await flush();
    await leave(r);
    const s = await r.reload(1);
    const late = s.takeResult();
    expect(late?.why).toBe('win');
    expect(late?.rw.map((x) => x.e['type']).filter((t) => TYPES.includes(t as string)).sort()).toEqual(TYPES);
    expect(s.takeResult()).toBeNull();
  });

  it('đội ba máy (bạn thứ ba lên đội trưởng, relay cũng giữ tin): khách về vẫn đúng một lần', async () => {
    const r = await rig();
    r.cut(1);
    rewards(r);
    await r.tick(10);
    await r.drop(1);
    r.ctx[0]!.host!.end('win');
    await flush();
    await leave(r);
    await r.back();
    expect([paid(r, 1), paid(r, 2)]).toEqual([TYPES, TYPES]);
  });
});

describe('TC-103W-1-4 · đối chứng', () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
    vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it('đội trưởng KHÔNG rời: cùng cách dựng thì khách cắm lại nhận đúng một lần (bài đỏ ở trên không phải do cách dựng)', async () => {
    const r = await rig();
    r.sessions[2]!.leave();
    await flush();
    r.cut(1);
    rewards(r);
    await r.tick(10);
    await r.drop(1);
    r.ctx[0]!.host!.end('win');
    await flush();
    await r.back();
    expect(paid(r, 1)).toEqual(TYPES);
  });
});
