// S96-13: `st` (ẩn thân/Màn Đêm) + `ls` (mất dấu) qua ảnh co-op; lobby chặn ghế Sát Thủ khi thiếu cờ `cls2`; máy cũ không sập. Không đổi PROTOCOL_VERSION.
import { getContent } from '@/content';
import { buildWorld, type Scenario } from '@/sim/golden/scenarios';
import { emptyFrame, mergeSnap, NetMirror } from '@/sim/netSnapshot';
import { cls2ForParty } from '@/party/summary';
import { CLS2_FLAG, PROTOCOL_VERSION } from '@/net/protocol';

void getContent();
const SC: Scenario = { id: 's13', level: 'gen:forest:net1', cls: 'guardian', seed: 'n1', mode: 'bot', ticks: 10, heroLevel: 10, mazeLevel: 10 };
const wire = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const mirrorOf = () => {
  const m = buildWorld(SC, 3);
  m.viewSeat = 1;
  return m;
};
const hostRecs = (d: unknown) => (d as { h?: Record<string, Record<string, unknown>> }).h ?? {};

describe('S96-13 st/ls qua ảnh co-op', () => {
  it('chỉ gửi khi > 0: nghề cũ không có khoá st/ls, giao thức vẫn 6', () => {
    const host = buildWorld(SC, 3);
    const full = wire(host.netFull()) as { h: Record<string, Record<string, unknown>>; e?: Record<string, Record<string, unknown>> };
    for (const r of Object.values(full.h)) expect('st' in r).toBe(false);
    for (const r of Object.values(full.e ?? {})) expect('ls' in r).toBe(false);
    expect(PROTOCOL_VERSION).toBe(6);
  });

  it('ẩn + veil + lostSight đi qua ảnh đầy đủ và delta; hết hạn gửi [0,0] một lần', () => {
    const host = buildWorld(SC, 3);
    const mirror = mirrorOf();
    const nm = new NetMirror(mirror);
    let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    host.netSnapshot();
    host.netTap = true;
    host.heroes[1]!.stealthUntil = host.time + 3;
    host.heroes[1]!.veilUntil = host.time + 6;
    host.enemies[0]!.lostSight = true;
    const d = host.netSnapshot();
    expect(hostRecs(d)[1]!['st']).toEqual([Math.round((host.time + 3) * 100) / 100, Math.round((host.time + 6) * 100) / 100]);
    expect('st' in (hostRecs(d)[0] ?? {})).toBe(false);
    frame = mergeSnap(frame, wire(d) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(mirror.heroes[1]!.stealthUntil).toBeCloseTo(host.heroes[1]!.stealthUntil, 1);
    expect(mirror.heroes[1]!.veilUntil).toBeCloseTo(host.heroes[1]!.veilUntil, 1);
    expect(mirror.heroes[0]!.stealthUntil).toBe(0);
    expect(mirror.enemies[0]!.lostSight).toBe(true);
    // hết hạn
    host.heroes[1]!.stealthUntil = 0;
    host.heroes[1]!.veilUntil = 0;
    host.enemies[0]!.lostSight = false;
    const d2 = host.netSnapshot();
    expect(hostRecs(d2)[1]!['st']).toEqual([0, 0]);
    frame = mergeSnap(frame, wire(d2) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(mirror.heroes[1]!.stealthUntil).toBe(0);
    expect(mirror.enemies[0]!.lostSight).toBe(false);
    expect('st' in (hostRecs(host.netSnapshot())[1] ?? {})).toBe(false); // không lặp lại
  });

  it('máy cũ/ảnh rác: thiếu st hoặc st sai kiểu không ném lỗi, không ẩn', () => {
    const host = buildWorld(SC, 3);
    const mirror = mirrorOf();
    const frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
    const nm = new NetMirror(mirror);
    expect(() => nm.apply(frame, null, 0, frame.t)).not.toThrow();
    expect(mirror.heroes[1]!.stealthUntil).toBe(0);
    for (const bad of ['x', null, [1], { a: 1 }]) {
      (frame.h[1] as Record<string, unknown>)['st'] = bad;
      expect(() => nm.apply(frame, null, 0, frame.t)).not.toThrow();
    }
  });
});

describe('S96-13 lobby: ghế Sát Thủ cần cờ cls2 của host và mọi khách trong tổ', () => {
  const hero = (cls: string) => ({ cls, g: 'm', lv: 1 });
  const members = (m: { seat: number; cls: string; f?: string[] }[]) => m.map((x) => ({ seat: x.seat, hero: hero(x.cls), ...(x.f ? { f: x.f } : {}) }));
  const room = (me: number, m: { seat: number; cls: string; f?: string[] }[]) => ({ me, members: members(m) }) as never;

  it('đủ cờ: bắt đầu được', () => {
    expect(cls2ForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'assassin', f: [CLS2_FLAG] }]), true)).toBe(true);
  });
  it('khách thiếu cờ: chặn', () => {
    expect(cls2ForParty(room(0, [{ seat: 0, cls: 'assassin' }, { seat: 1, cls: 'mage', f: ['mid'] }]), true)).toBe(false);
  });
  it('host thiếu cờ (0.9.5): chặn', () => {
    expect(cls2ForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'assassin', f: [CLS2_FLAG] }]), false)).toBe(false);
  });
  it('tổ lọc theo party: khách thiếu cờ ngoài tổ không chặn', () => {
    const all = members([{ seat: 0, cls: 'assassin' }, { seat: 1, cls: 'mage', f: [CLS2_FLAG] }, { seat: 2, cls: 'ranger', f: ['mid'] }]);
    expect(cls2ForParty({ me: 0, members: all.filter((m) => [0, 1].includes(m.seat)) } as never, true)).toBe(true);
    expect(cls2ForParty({ me: 0, members: all } as never, true)).toBe(false);
  });
  it('không có Sát Thủ: máy cũ chơi như 0.9.5', () => {
    expect(cls2ForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'mage' }]), false)).toBe(true);
  });
});
