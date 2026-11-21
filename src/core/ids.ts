import type { Rng } from './rng';

const HEX = '0123456789abcdef';

/** UUID v4 sinh từ Rng — xác định được khi test, dùng cho id vật phẩm/giao dịch trong domain. */
export function uuidFrom(rng: Rng): string {
  let out = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) out += '-';
    else if (i === 14) out += '4';
    else if (i === 19) out += HEX[8 + (rng.nextUint() & 3)];
    else out += HEX[rng.nextUint() & 15];
  }
  return out;
}

/** Id yêu cầu cho lệnh từ giao diện (không cần xác định). */
export function newRequestId(): string {
  const c = globalThis.crypto;
  // randomUUID chỉ có ở ngữ cảnh an toàn (HTTPS/localhost); mở qua http://<IP máy> (tablet, máy khác trong mạng) thì không có.
  if (typeof c?.randomUUID === 'function') return c.randomUUID();
  const b = new Uint8Array(16);
  if (typeof c?.getRandomValues === 'function') c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
