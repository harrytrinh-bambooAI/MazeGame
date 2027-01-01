// K-251231-956: lịch sử bán chỉ giữ 100 lần gần nhất để mua lại (TẠM, Jarvis). Không dọn thì gói nhân vật vượt 512 KB
// (khoảng 740–840 lần bán) và máy chủ từ chối (413).
import type { ItemRecord, SaleRecord } from '../records';

export const SALE_HISTORY_MAX = 100;

/**
 * Bản ghi bán cũ hơn 100 lần gần nhất, và món SOLD không còn bản ghi bán được giữ nào trỏ tới (kể cả món đã đổi cho bạn:
 * không mua lại được, chống chạy trùng dựa vào sổ giao dịch + `trades`). Món còn được lịch sử nhắc tới phải giữ (`validateData`).
 * `fresh`: lần bán vừa làm, luôn đứng đầu kể cả khi giờ máy bị vặn lùi.
 */
export function soldOverflow(
  sales: ReadonlyMap<string, Readonly<SaleRecord>>,
  /** Duyệt một lượt, không chép: balo có thể rất lớn. */
  items: Iterable<Readonly<ItemRecord>>,
  fresh: ReadonlySet<string> = new Set(),
): { sales: Set<string>; items: Set<string> } {
  const newestFirst = [...sales.values()].sort((a, b) => Number(fresh.has(b.id)) - Number(fresh.has(a.id)) || b.at - a.at);
  const needed = new Set(newestFirst.slice(0, SALE_HISTORY_MAX).map((s) => s.itemId));
  const gone = new Set<string>();
  for (const i of items) if (i.state === 'SOLD' && !needed.has(i.id)) gone.add(i.id);
  return { sales: new Set(newestFirst.slice(SALE_HISTORY_MAX).map((s) => s.id)), items: gone };
}
