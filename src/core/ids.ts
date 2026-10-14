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
  return globalThis.crypto.randomUUID();
}
