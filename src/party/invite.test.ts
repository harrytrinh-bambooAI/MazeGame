import { describe, expect, it, vi } from 'vitest';
import type { AppMsg } from '@/net/protocol';
import { INVITE_MS, Inviter, InviteInbox } from './invite';

function rig() {
  let t = 0;
  const q: { at: number; fn: () => void; id: number }[] = [];
  let n = 0;
  const timers = { now: () => t, set: (fn: () => void, ms: number) => (q.push({ at: t + ms, fn, id: ++n }), n), clear: (h: unknown) => void q.splice(0, q.length, ...q.filter((x) => x.id !== h)) };
  const adv = (ms: number) => {
    t += ms;
    for (const x of q.filter((y) => y.at <= t)) (q.splice(q.indexOf(x), 1), x.fn());
  };
  const net = (sent: [AppMsg, unknown][] = []) => {
    const ls = new Set<(f: number, d: AppMsg) => void>();
    return { sent, ls, sendApp: (d: AppMsg, to?: unknown) => (sent.push([d, to]), true), onApp: (fn: (f: number, d: AppMsg) => void) => (ls.add(fn), () => void ls.delete(fn)) };
  };
  return { timers, adv, net };
}

describe('Inviter (đội trưởng)', () => {
  it('mời → gửi inv riêng; trùng thì bỏ; ✔ → accept; ✖ → declined', () => {
    const r = rig(), n = r.net(), end = vi.fn(), acc = vi.fn(() => true);
    const iv = new Inviter(n, acc, end, r.timers);
    expect(iv.invite(2)).toBe(true);
    expect(iv.invite(2)).toBe(false);
    expect(n.sent).toEqual([[{ k: 'inv' }, 2]]);
    n.ls.forEach((f) => f(2, { k: 'invAns', ok: true }));
    expect(acc).toHaveBeenCalledWith(2);
    expect(iv.waiting(2)).toBe(false);
    iv.invite(1);
    n.ls.forEach((f) => f(1, { k: 'invAns', ok: false }));
    expect(end).toHaveBeenCalledWith(1, 'declined');
    expect(iv.lastEnd(1)).toBe('declined');
    expect(acc).toHaveBeenCalledTimes(1);
  });
  it('30 s hết → expired, không addMember; trả lời muộn bị bỏ; rớt mạng → lost', () => {
    const r = rig(), n = r.net(), end = vi.fn(), acc = vi.fn(() => true);
    const iv = new Inviter(n, acc, end, r.timers);
    iv.invite(2);
    r.adv(INVITE_MS);
    expect(end).toHaveBeenCalledWith(2, 'expired');
    n.ls.forEach((f) => f(2, { k: 'invAns', ok: true }));
    expect(acc).not.toHaveBeenCalled();
    iv.invite(2);
    iv.drop(2);
    expect(end).toHaveBeenLastCalledWith(2, 'lost');
  });
  it('invAns từ người không được mời bị bỏ', () => {
    const r = rig(), n = r.net(), acc = vi.fn(() => true);
    new Inviter(n, acc, () => {}, r.timers);
    n.ls.forEach((f) => f(3, { k: 'invAns', ok: true }));
    expect(acc).not.toHaveBeenCalled();
  });
});

describe('InviteInbox (bạn được mời)', () => {
  it('chỉ nhận inv từ đội trưởng; ✔ trả invAns ok; một lời mời mỗi lúc; 30 s tự đóng', () => {
    const r = rig(), n = r.net();
    let host = 0;
    const ib = new InviteInbox(n, () => host, r.timers);
    n.ls.forEach((f) => f(5, { k: 'inv' }));
    expect(ib.from).toBeNull();
    n.ls.forEach((f) => f(0, { k: 'inv' }));
    expect(ib.from).toBe(0);
    n.ls.forEach((f) => f(0, { k: 'inv' }));
    ib.answer(true);
    expect(n.sent).toEqual([[{ k: 'invAns', ok: true }, 0]]);
    expect(ib.from).toBeNull();
    n.ls.forEach((f) => f(0, { k: 'inv' }));
    r.adv(INVITE_MS);
    expect(ib.from).toBeNull();
    n.ls.forEach((f) => f(0, { k: 'inv' }));
    host = 1;
    ib.sync();
    expect(ib.from).toBeNull();
  });
});
