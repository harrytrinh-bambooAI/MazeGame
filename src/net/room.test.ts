// 0.9.2b (K-251229-360) · Hàng chờ xoay vòng chọn bé vào ván khi tổ 6 bé (PD-541, AC-092-11-11). Máy trạng thái phòng thuần, không I/O.
import { describe, expect, it } from 'vitest';
import { ROOM_MAX_P6, VILLAGE_REGION, type ServerMsg } from './protocol';
import { hostGroup, initialRoom, partyCap, reduceRoom, type RoomEvent, type RoomView } from './room';

const HERO = { cls: 'guardian', g: 'm' as const, lv: 5 };
const srv = (v: RoomView, msg: ServerMsg) => reduceRoom(v, { type: 'server', msg });
const app = (v: RoomView, from: number, d: Record<string, unknown>) => srv(v, { t: 'm', from, d } as ServerMsg);

/** Phòng `n` bé, chủ phòng chỗ 0 (máy của chủ phòng), vào lần lượt chỗ 1..n-1; mọi bé có hồ sơ, cùng bản đồ. */
function room(n: number, r = 'forest'): RoomView {
  let v = srv(initialRoom(), { t: 'created', v: 7, code: '4827', seat: 0, token: 't', max: ROOM_MAX_P6 } as ServerMsg);
  for (let s = 1; s < n; s++) v = srv(v, { t: 'join', seat: s });
  for (let s = 0; s < n; s++) v = app(v, s, { k: 'hello', hero: HERO });
  return reduceRoom(v, { type: 'localPick', r } as RoomEvent);
}
/** Một ván: host chọn nhóm, phát `start`, rồi cả phòng về sảnh. Trả nhóm vào ván. */
function play(v: RoomView): { v: RoomView; party: number[] } {
  const party = hostGroup(v)!;
  v = app(v, v.host, { k: 'start', party, r: 'forest' });
  v = reduceRoom(v, { type: 'lobbyAgain' });
  return { v, party };
}

describe('AC-092-11-11 (a) 3 ván đầu', () => {
  it('chủ phòng + 2 bé đầu hàng; 2 bé đó xuống cuối: {0,1,2}, {0,3,4}, {0,5,1}', () => {
    let v = room(6);
    const seen: number[][] = [];
    for (let i = 0; i < 3; i++) {
      const r = play(v);
      v = r.v;
      seen.push(r.party);
    }
    expect(seen).toEqual([[0, 1, 2], [0, 3, 4], [0, 1, 5]]);
  });
});

describe('AC-092-11-11 (b) mô phỏng 200 ván', () => {
  it('mỗi bé thường 80/200, hai bé chênh ≤ 1, không bé nào chờ > 2 ván liền; chủ phòng vào đủ 200', () => {
    let v = room(6);
    const played = new Array(6).fill(0);
    const waitRun = new Array(6).fill(0);
    let maxWait = 0;
    for (let g = 0; g < 200; g++) {
      const r = play(v);
      v = r.v;
      expect(r.party).toHaveLength(3);
      for (let s = 0; s < 6; s++) {
        if (r.party.includes(s)) {
          played[s]++;
          waitRun[s] = 0;
        } else {
          waitRun[s]++;
          maxWait = Math.max(maxWait, waitRun[s]);
        }
      }
    }
    expect(played[0]).toBe(200);
    for (let s = 1; s < 6; s++) expect(played[s]).toBe(80);
    expect(maxWait).toBeLessThanOrEqual(2);
  });
});

describe('AC-092-11-11 (d) vào / rời / đổi chủ phòng / tổ ≤ 3', () => {
  it('bé vào giữa chừng xếp cuối hàng', () => {
    let v = room(5);
    v = play(v).v; // {0,1,2}, hàng 3,4,1,2
    v = srv(v, { t: 'join', seat: 5 });
    v = app(v, 5, { k: 'hello', hero: HERO });
    expect(v.queue).toEqual([3, 4, 1, 2, 5]);
    expect(play(v).party).toEqual([0, 3, 4]);
  });
  it('bé rời phòng bị bỏ khỏi hàng', () => {
    let v = room(6);
    v = srv(v, { t: 'leave', seat: 1 });
    expect(v.queue).toEqual([2, 3, 4, 5]);
    expect(play(v).party).toEqual([0, 2, 3]);
  });
  it('đổi chủ phòng: chủ cũ (còn trong phòng) xếp cuối hàng, chủ mới ra khỏi hàng và luôn vào ván', () => {
    let v = room(6);
    v = srv(v, { t: 'host', seat: 3 });
    v = { ...v, me: 3 };
    expect(v.queue).toEqual([1, 2, 4, 5, 0]);
    expect(play(v).party).toEqual([1, 2, 3]);
  });
  it('tổ ≤ 3 bé: tất cả vào, hàng không đổi', () => {
    let v = room(3);
    const q = [...v.queue];
    for (let i = 0; i < 5; i++) {
      const r = play(v);
      v = r.v;
      expect(r.party).toEqual([0, 1, 2]);
    }
    expect(v.queue).toEqual(q);
  });
  it('phòng 6 nhưng chỉ 3 bé đang nối: cả 3 vào (3 bé mất sóng không chặn), 2 bé vừa chơi xuống sau 3 bé vắng', () => {
    let v = room(6);
    for (const s of [3, 4, 5]) v = srv(v, { t: 'away', seat: s, on: true });
    expect(v.queue).toEqual([1, 2, 3, 4, 5]);
    const r = play(v);
    expect(r.party).toEqual([0, 1, 2]);
    expect(r.v.queue).toEqual([3, 4, 5, 1, 2]);
  });
});

describe('K-251229-366 · hai đường bắt đầu: làng chung ≤ 6, ván chiến đấu ≤ 3', () => {
  it('partyCap: chỉ làng + phòng 6 mới > 3; vùng khác / phòng 3 / vùng chưa biết = 3', () => {
    expect(partyCap(VILLAGE_REGION, ROOM_MAX_P6)).toBe(6);
    expect(partyCap(VILLAGE_REGION, 3)).toBe(3);
    expect(partyCap('forest', ROOM_MAX_P6)).toBe(3);
    expect(partyCap(null, ROOM_MAX_P6)).toBe(3);
  });
  it('hostGroup ở làng: cả 6 bé vào, không xoay hàng; cờ tắt (phòng max 3) vẫn ≤ 3', () => {
    const v = room(6, VILLAGE_REGION);
    expect(hostGroup(v)).toEqual([0, 1, 2, 3, 4, 5]);
    const w = app(v, 0, { k: 'start', party: [0, 1, 2, 3, 4, 5], r: VILLAGE_REGION });
    expect(w.queue).toEqual([1, 2, 3, 4, 5]);
    expect(hostGroup({ ...room(3, VILLAGE_REGION), max: 3 })).toEqual([0, 1, 2]);
  });
  it('cùng phòng 6 bé: làng → 6 bé, đổi sang Rừng → vẫn đúng 3 bé theo hàng PD-541', () => {
    const v = room(6, VILLAGE_REGION);
    expect(hostGroup(v)).toHaveLength(6);
    expect(hostGroup(reduceRoom(v, { type: 'localPick', r: 'forest' } as RoomEvent))).toEqual([0, 1, 2]);
  });
});
