// K-260101-331: đặt ở `party` vì đây là lớp duy nhất `app` gọi được mà được đọc `sim` (xem tools/check-boundaries.mjs).
import type { Content } from '@/content';
import { resolveLevel } from '@/sim/resolveLevel';

/** Máy này có dựng được màn của lượt dở không (lùi bản, lưu từ máy mới hơn → không). */
export function canOpenRun(content: Content, levelId: string): boolean {
  try {
    resolveLevel(content, levelId, 1);
    return true;
  } catch (e) {
    console.warn('[save] bỏ lượt dở không mở được', levelId, e);
    return false;
  }
}
