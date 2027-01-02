// Mã hóa / đọc PNG tối giản (RGBA 8 bit) bằng zlib của Node — không cần thư viện ảnh.
// Xác định: cùng điểm ảnh → cùng byte (zlib mức cố định, không ghi thời gian).
import { deflateSync, inflateSync } from 'node:zlib';

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Ảnh RGBA không nhân trước (straight alpha). */
export function createImage(width, height) {
  return { width, height, data: Buffer.alloc(width * height * 4) };
}

/** resvg trả điểm ảnh nhân trước alpha → đổi sang alpha thẳng cho PNG. */
export function fromPremultiplied(width, height, pixels) {
  const img = createImage(width, height);
  const d = img.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3];
    if (a === 0) continue;
    if (a === 255) {
      d[i] = pixels[i];
      d[i + 1] = pixels[i + 1];
      d[i + 2] = pixels[i + 2];
    } else {
      d[i] = Math.min(255, Math.round((pixels[i] * 255) / a));
      d[i + 1] = Math.min(255, Math.round((pixels[i + 1] * 255) / a));
      d[i + 2] = Math.min(255, Math.round((pixels[i + 2] * 255) / a));
    }
    d[i + 3] = a;
  }
  return img;
}

export function encodePng(img) {
  const { width, height, data } = img;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const stride = width * 4;
  // Thử hai bộ lọc, giữ bản nhỏ hơn (cùng điểm ảnh → cùng byte): "None" thường thắng với mảng màu phẳng + viền mịn, "Sub" thắng với chuyển màu.
  const pack = (filter) => {
    const raw = Buffer.alloc((stride + 1) * height);
    for (let y = 0; y < height; y++) {
      const o = y * (stride + 1);
      raw[o] = filter;
      const row = y * stride;
      if (filter === 0) data.copy(raw, o + 1, row, row + stride);
      else for (let x = 0; x < stride; x++) raw[o + 1 + x] = (data[row + x] - (x >= 4 ? data[row + x - 4] : 0)) & 0xff;
    }
    return deflateSync(raw, { level: 9, memLevel: 9 });
  };
  const none = pack(0);
  const sub = pack(1);
  const idat = none.length <= sub.length ? none : sub;
  return Buffer.concat([SIGNATURE, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

/** Đọc kích thước PNG từ IHDR (dùng trong kiểm tra). */
export function pngSize(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error('Không phải file PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** Giải mã PNG RGBA 8 bit không xen kẽ (đủ cho file do chính pipeline sinh). */
export function decodePng(buf) {
  const { width, height } = pngSize(buf);
  if (buf[24] !== 8 || buf[25] !== 6 || buf[28] !== 0) throw new Error('Chỉ đọc được PNG RGBA 8 bit không xen kẽ');
  const parts = [];
  let p = 8;
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IDAT') parts.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * 4;
  const img = createImage(width, height);
  const d = img.data;
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? d[row + x - 4] : 0;
      const b = y > 0 ? d[row - stride + x] : 0;
      const c = x >= 4 && y > 0 ? d[row - stride + x - 4] : 0;
      let v = raw[src + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const pp = a + b - c;
        const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      d[row + x] = v & 0xff;
    }
  }
  return img;
}

/** Sao chép vùng ảnh nguồn vào ảnh đích tại (dx, dy). */
export function blit(src, sx, sy, w, h, dst, dx, dy) {
  for (let y = 0; y < h; y++) {
    const s = ((sy + y) * src.width + sx) * 4;
    const t = ((dy + y) * dst.width + dx) * 4;
    src.data.copy(dst.data, t, s, s + w * 4);
  }
}

/** Hộp bao các điểm ảnh có alpha > 0; null nếu ảnh trống. */
export function alphaBounds(img) {
  const { width, height, data } = img;
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] !== 0) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
