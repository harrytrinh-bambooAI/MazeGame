// 0.9.2b (K-251229-353) · Giao thức tổ 6 bé: kiểu tin v7 + máy trạng thái phòng (AC-092-11-1..4, 11-6, 11-7, FC-092-11-10).
import { describe, expect, it } from 'vitest';
import { AppMsg, ClientMsg, MAX_MEMBERS, P6_FLAG, PROTOCOL_VERSION, PROTOCOL_VERSION_P6, ROOM_MAX_P6, RoomCard, Seat, ServerMsg, StartInfo } from './protocol';
import { hostGroup, initialRoom, reduceRoom, type Member, type RoomView } from './room';

const HERO = { cls: 'guardian', g: 'm' as const, lv: 5 };
const mem = (seat: number): Member => ({ seat, hero: HERO, ready: false, away: false });
const lobby = (n: number, host = 0): RoomView => ({
  ...initialRoom(),
  phase: 'lobby',
  me: host,
  host,
  max: ROOM_MAX_P6,
  members: Array.from({ length: n }, (_, i) => mem(i)),
  picks: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { r: 'forest' }])),
});

describe('Giao thức v7 (FC-092-11-10: chỉ THÊM có điều kiện)', () => {
  it('bản: cờ tắt vẫn 6; v7 chỉ cho máy party6', () => {
    expect(PROTOCOL_VERSION).toBe(6);
    expect(PROTOCOL_VERSION_P6).toBe(7);
    expect(MAX_MEMBERS).toBe(3);
    expect(ROOM_MAX_P6).toBe(6);
  });
  it('Seat 0..5 hợp lệ, 6 không; mọi tin cũ (ghế ≤ 2) vẫn hợp lệ', () => {
    for (const s of [0, 1, 2, 3, 4, 5]) expect(Seat.safeParse(s).success).toBe(true);
    expect(Seat.safeParse(6).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'm', to: 2, d: { k: 'ready', on: true } }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'kick', seat: 5 }).success).toBe(true);
  });
  it('create xin phòng 6 bằng `max: 6` (chỉ 6; 4 hay 7 bị từ chối); vắng = như cũ', () => {
    expect(ClientMsg.safeParse({ t: 'create', v: 7, max: 6 }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'create', v: 6 }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'create', v: 7, max: 4 }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'list' }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'list', v: 7 }).success).toBe(true);
  });
  it('hello mang cờ `p6` (≤ 8 ký tự, trong 8 cờ)', () => {
    expect(AppMsg.safeParse({ k: 'hello', hero: HERO, f: ['mid', 'vlg', 'soc', 'eng', P6_FLAG] }).success).toBe(true);
  });
  it('relay → máy: joined/rooms mang tới 6 bạn; tin cũ (3 bạn, max 3) vẫn hợp lệ', () => {
    const members = (n: number) => Array.from({ length: n }, (_, i) => ({ seat: i, away: false }));
    const joined = (n: number, max: number) => ({ t: 'joined', v: 7, code: '4827', seat: n - 1, token: 'x', host: 0, members: members(n), locked: false, max });
    expect(ServerMsg.safeParse(joined(6, 6)).success).toBe(true);
    expect(ServerMsg.safeParse(joined(3, 3)).success).toBe(true);
    expect(ServerMsg.safeParse(joined(7, 6)).success).toBe(false);
    expect(RoomCard.safeParse({ code: '4827', host: null, n: 6, max: 6, full: true }).success).toBe(true);
    expect(ServerMsg.safeParse({ t: 'created', v: 7, code: '4827', seat: 0, token: 'x', max: 6 }).success).toBe(true);
  });
  it('dạng dây tới 6 chỗ CHỈ cho làng chung (K-251229-366): start/count/lock.party, StartInfo.seats, seat.i; 7 chỗ bị từ chối; helpUse.t tới ghế 5 (TECH-101 T2)', () => {
    const seatBase = { stats: {}, weapon: 'sword', shield: false, pet: null };
    const six = [0, 1, 2, 3, 4, 5];
    expect(AppMsg.safeParse({ k: 'start', party: [0, 1, 2] }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'start', party: six }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'start', party: [...six, 6] }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'start', party: [0, 4, 5] }).success).toBe(true); // ghế phòng 3–5 được vào ván (đội trưởng chỗ 4…)
    expect(AppMsg.safeParse({ k: 'count', party: six, at: 1 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'count', party: [...six, 6], at: 1 }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'lock', on: true, party: six }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'lock', on: true, party: [...six, 6] }).success).toBe(false);
    expect(StartInfo.safeParse({ level: 'l', lv: 1, seed: 's', seats: six.map(() => seatBase) }).success).toBe(true);
    expect(StartInfo.safeParse({ level: 'l', lv: 1, seed: 's', seats: [...six, 6].map(() => seatBase) }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'seat', i: 5, ls: 5, base: seatBase }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'seat', i: 6, ls: 5, base: seatBase }).success).toBe(false);
    expect(ServerMsg.safeParse({ t: 'joined', v: 7, code: '4827', seat: 5, token: 'x', host: 0, members: six.map((s) => ({ seat: s, away: false })), locked: true, party: six, max: 6 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'helpUse', t: 5 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'helpUse', t: 6 }).success).toBe(false);
  });
});

describe('Máy trạng thái phòng · sức chứa và nhóm vào ván', () => {
  it('created/joined lưu `max` (mặc định 3 khi chưa vào phòng)', () => {
    expect(initialRoom().max).toBe(MAX_MEMBERS);
    const c = reduceRoom(initialRoom(), { type: 'server', msg: { t: 'created', v: 7, code: '4827', seat: 0, token: 'x', max: 6 } });
    expect(c.max).toBe(6);
    const j = reduceRoom(initialRoom(), { type: 'server', msg: { t: 'joined', v: 7, code: '4827', seat: 1, token: 'x', host: 0, members: [{ seat: 0, away: false }, { seat: 1, away: false }], locked: false, max: 3 } });
    expect(j.max).toBe(3);
  });
  it('phòng 6: tin `join` nhận tới 6 bạn, bạn thứ 7 bị bỏ; phòng 3 như cũ', () => {
    let v = lobby(5);
    v = reduceRoom(v, { type: 'server', msg: { t: 'join', seat: 5 } });
    expect(v.members).toHaveLength(6);
    expect(reduceRoom(v, { type: 'server', msg: { t: 'join', seat: 6 as never } }).members).toHaveLength(6);
    const small = { ...lobby(3), max: 3 };
    expect(reduceRoom(small, { type: 'server', msg: { t: 'join', seat: 3 as never } }).members).toHaveLength(3);
  });
  it('hostGroup: ≤ 3 bé giữ nguyên (cờ tắt = y như cũ)', () => {
    expect(hostGroup(lobby(3))).toEqual([0, 1, 2]);
    expect(hostGroup(lobby(2))).toEqual([0, 1]);
  });
  it('hostGroup: 6 bé cùng bản đồ → 3 bé (đội trưởng + chỗ nhỏ); đội trưởng chỗ 4 vẫn trong ván', () => {
    expect(hostGroup(lobby(6))).toEqual([0, 1, 2]);
    expect(hostGroup(lobby(6, 4))).toEqual([0, 1, 4]);
    expect(hostGroup(lobby(6, 5))).toEqual([0, 1, 5]);
  });
  it('hostGroup: bé khác bản đồ / mất sóng không chiếm chỗ; còn lại vẫn ≤ 3', () => {
    const v = lobby(6);
    v.picks[1] = { r: 'mine' };
    v.members = v.members.map((m) => (m.seat === 2 ? { ...m, away: true } : m));
    expect(hostGroup(v)).toEqual([0, 3, 4]);
  });
  it('bé ngoài nhóm (chỗ 3–5) nhận `start` không có mình → chờ ⏳ ở sảnh; bé trong nhóm vào ván', () => {
    const base = { ...lobby(6, 0), me: 4 };
    const w = reduceRoom(base, { type: 'server', msg: { t: 'm', from: 0, d: { k: 'start', party: [0, 1, 2], r: 'forest' } } });
    expect(w.waiting).toBe(true);
    expect(w.phase).toBe('lobby');
    expect(w.party).toEqual([0, 1, 2]);
    const inn = reduceRoom({ ...base, me: 2 }, { type: 'server', msg: { t: 'm', from: 0, d: { k: 'start', party: [0, 1, 2], r: 'forest' } } });
    expect(inn.phase).toBe('started');
  });
});
