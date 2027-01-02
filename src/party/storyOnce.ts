// TECH-103 N3: tín hiệu «xong nhiệm vụ» tới app đúng một lần trên mỗi máy, dù sự kiện mạng (gửi một lần) bị lỡ.
import { isComplete } from '@/sim/quests';
import type { SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';

type Quests = World['quests'];

/** Chuyện đã đủ mọi bước trong World (cùng luật phát `storyComplete` của lõi). */
export function doneStories(quests: Quests): string[] {
  const all = new Map<string, boolean>();
  for (const q of quests) if (q.storyId) all.set(q.storyId, (all.get(q.storyId) ?? true) && isComplete(q));
  return [...all].filter(([, ok]) => ok).map(([id]) => id);
}

/**
 * Một cho cả ván (giữ qua đổi vai). Máy được thưởng bù khi đã thấy chuyện còn dở, hoặc có mặt từ lúc dựng màn (`fromStart`,
 * kể cả tải lại trang); bé vào sau khi đã xong thì không (AC 4-4). Nhận trùng sau tải lại do khoá `story:<id>` của app chặn.
 */
export class StoryOnce {
  private open = new Set<string>();
  private told = new Set<string>();
  private queue: string[] = [];

  /** true = lần đầu máy này đưa chuyện `id` tới app. */
  first(id: string): boolean {
    if (this.told.has(id)) return false;
    this.told.add(id);
    return true;
  }

  /** Đọc World: chuyện vừa đủ bước cần trao ngay. */
  see(quests: Quests, fromStart: boolean): string[] {
    const done = doneStories(quests);
    for (const q of quests) if (q.storyId && !done.includes(q.storyId)) this.open.add(q.storyId);
    return done.filter((id) => (fromStart || this.open.has(id)) && this.first(id));
  }

  /** Dấu chuyện xong ngoài khung hình (tin `end`, chủ mới): xếp hàng cho cảnh chơi lấy. */
  later(ids: readonly string[], fromStart: boolean) {
    for (const id of ids) if ((fromStart || this.open.has(id)) && this.first(id)) this.queue.push(id);
  }

  /** Sự kiện `storyComplete` còn trong bộ đệm khi dây nối đóng (máy này đã được gửi, chỉ chưa tới giờ hiện). */
  pending(evs: readonly SimEvent[]) {
    for (const e of evs) if (e.type === 'storyComplete' && this.first(e.storyId)) this.queue.push(e.storyId);
  }

  take(): string[] {
    return this.queue.splice(0);
  }
}
