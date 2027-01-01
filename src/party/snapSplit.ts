// K-915: ảnh chụp quá trần relay thì chia thành nhiều tin nhỏ. Chỉ dùng khuôn tin `snap` sẵn có nên máy 0.9.6 / 0.9.8 nhận được:
// - Ảnh đầy đủ: mọi phần mang `full: true` và cùng `n` (khỏi bị coi là thiếu số). Phần đầu giữ `d.full` (dựng lại khung), các phần sau chỉ trộn thêm.
// - Delta: mỗi phần một số `n` liên tiếp.
// Mất một phần thì ảnh đầy đủ sau vá lại. Phần đầu mang trước hết quái CÓ SẴN trong màn đã chết (thiếu thì máy nhận lấy nền = còn sống), rồi quái chết khác, rồi quái gần bé nhất.
import { wireBytes } from '@/net/connection';
import type { AppMsg } from '@/net/protocol';
import { ENEMY_STATES } from '@/sim/netSnapshot';

/** Trần cho riêng `d` của một tin: chừa ~1,3 KB cho phong bì relay. */
export const MAX_SNAP_BYTES = 15_000;

export const snapBytes = (d: unknown) => wireBytes(JSON.stringify(d));

type Snap = Extract<AppMsg, { k: 'snap' }>;
type Obj = Record<string, unknown>;

/** `near` = vị trí các bé (để xếp quái gần trước). `nextSeq` cấp số cho các phần sau của delta. Trả các tin gửi theo thứ tự, mỗi tin ≤ trần. */
export function splitSnap(msg: Snap, near: readonly { x: number; y: number }[], nextSeq: () => number): Snap[] {
  if (snapBytes(msg) <= MAX_SNAP_BYTES) return [msg];
  const { e = {}, eh = {}, ea = {}, ...head } = msg.d as Obj & { e?: Record<string, Obj>; eh?: Record<string, number[]>; ea?: Record<string, number[]> };
  const dead = ENEMY_STATES.indexOf('dead');
  const rank = (r: Obj) => (r['s'] === dead ? (r['c'] ? -1 : -2) : Math.min(...near.map((p) => Math.hypot(Number(r['x'] ?? p.x) - p.x, Number(r['y'] ?? p.y) - p.y))));
  const items: { size: number; put: (d: Obj, m: Snap) => void }[] = [
    ...Object.entries(e)
      .sort((a, b) => rank(a[1]) - rank(b[1]))
      .map(([uid, r]) => ({ size: snapBytes(r) + uid.length + 4, put: (d: Obj) => void (((d['e'] ??= {}) as Obj)[uid] = r) })),
    ...Object.entries(eh).map(([mh, uids]) => ({ size: snapBytes(uids) + mh.length + 4, put: (d: Obj) => void (((d['eh'] ??= {}) as Obj)[mh] = uids) })),
    ...Object.entries(ea).map(([hit, uids]) => ({ size: snapBytes(uids) + hit.length + 4, put: (d: Obj) => void (((d['ea'] ??= {}) as Obj)[hit] = uids) })),
    ...(msg.ev ?? []).map((x) => ({ size: snapBytes(x) + 1, put: (_: Obj, m: Snap) => void (m.ev ??= []).push(x) })),
  ];
  // Phần đầu còn quá trần vì những thứ không chia được: bỏ dần phần ít cần nhất (ảnh đầy đủ lần sau / máy nhận tự tính lại).
  const first: Snap = { k: 'snap', n: msg.n, ...(msg.full ? { full: true } : {}), d: { ...head } };
  for (const k of ['ex', 'hs', 'pr']) {
    if (snapBytes(first) <= MAX_SNAP_BYTES) break;
    delete first.d[k];
    console.warn(`[lan] ảnh quá trần: bỏ "${k}"`);
  }
  const out = [first];
  let cur = first;
  let size = snapBytes(cur) + 32; // 32: khóa `e` / `eh` / `ev` thêm vào sau
  let filled = false;
  for (const it of items) {
    if (size + it.size > MAX_SNAP_BYTES && (filled || cur === first)) {
      cur = { k: 'snap', n: msg.full ? msg.n : nextSeq(), ...(msg.full ? { full: true } : {}), d: { tick: head['tick'], t: head['t'] } };
      out.push(cur);
      size = snapBytes(cur) + 32;
      filled = false;
    }
    it.put(cur.d, cur);
    size += it.size;
    filled = true;
  }
  if (msg.tl) out[out.length - 1]!.tl = msg.tl; // phần cuối: máy nhận đã đếm hết `ev` của các phần trước
  return out;
}
