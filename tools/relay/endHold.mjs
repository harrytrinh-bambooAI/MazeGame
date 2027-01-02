// K-260101-498 (AC-101-6-12): đội trưởng rời rồi thì không còn ai gửi bù kết quả ván thắng cho bạn đang đứt → relay giữ tin `end` đó.
// Chỉ khi chủ phòng bản này ghi `hg` (tên ván) vào `end`: máy cũ không ghi → relay y như trước. Chỉ trong RAM, theo phòng.
// Dùng chung: `core.mjs` và relay giả của bài (`src/net/fake.ts`). Người giữ chỗ tính theo ĐỐI TƯỢNG (không theo số ghế): ghế có bé khác ngồi thì không phát.

/** Mọi tin ván của máy `m`: nhớ máy đó có nhận được tin gửi bù không, và giữ tin `end` thắng của chủ phòng. */
export function noteApp(room, m, isHost, d, now) {
  if (d?.k === 'hello') m.rseat = Array.isArray(d.x) && d.x.includes('rseat');
  if (d?.k !== 'end' || !isHost || d.why !== 'win' || typeof d.hg !== 'string' || !d.hg || d.hg.length > 200 || !room.locked || !room.party) return;
  const to = new Set([...room.members.values()].filter((x) => x !== m && x.rseat && room.party.has(x.seat)));
  const { hg, ...rest } = d;
  room.end = to.size ? { src: m, from: m.seat, d: { ...rest, g: hg }, at: now, gone: false, to } : null;
}

/** Máy `m` đứt hoặc rời: nếu là người đã phát tin đang giữ thì từ giờ relay gửi bù thay. */
export function noteGone(room, m) {
  if (room.end?.src === m) room.end.gone = true;
}

/** Còn bạn đang giữ chỗ chờ tin (trong hạn) → phòng không còn ai nối vẫn chưa đóng. */
export function endOwed(room, now, graceMs) {
  const e = room.end;
  return !!e && e.gone && now - e.at <= graceMs && [...e.to].some((x) => room.members.get(x.seat) === x);
}

/** Tin gửi bù cho máy `m` vừa nối lại, hoặc null. Gửi lại được nhiều lần trong hạn: máy nhận bỏ bản trùng. */
export function endReplay(room, m, now, graceMs) {
  const e = room.end;
  return e && e.gone && e.to.has(m) && now - e.at <= graceMs ? { t: 'm', from: e.from, d: e.d } : null;
}
