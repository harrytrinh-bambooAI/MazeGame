// S98-02 / BD-1: phần thuần của màn bản đồ to (US-098): kiểu dữ liệu, câu cách đánh quái, chia trang hai cột. Không đọc world, không DOM.
import type { Content, EnemyDef } from '@/content';

export type MapStepState = 'done' | 'next' | 'open' | 'lock';

export interface MapStep {
  /** Id bước trong world (`q1s2`, `s3`) hoặc `gate:key` · `gate:door` · `gate:exit` · `village:gate`. */
  id: string;
  /** Chữ gốc. Chữ mờ hay "?" cho bước khóa là việc của lớp vẽ (H-55). */
  text: string;
  /** Câu thay của bước dễ lộ truyện; chỉ có khi `state = 'lock'` (MAP-GUIDE-TEXT mục 7). */
  altText?: string;
  progress?: number;
  target?: number;
  state: MapStepState;
}

export interface MapGroup {
  id: string;
  name: string;
  done: number;
  total: number;
  rows: MapStep[];
}

export interface MapFoe {
  id: string;
  name: string;
  atlas: string | null;
  elite: boolean;
  boss: boolean;
  line: string;
}

export interface MapNote {
  name: string;
  line: string;
  frame: string;
  /** Chỉ dòng cửa khóa: số cửa còn khóa. */
  left?: number;
}

export interface MapSide {
  id: string;
  title: string;
  /** Mã người giao (`story.json` `npcs`). */
  giver: string;
  sub: string;
}

export interface MapScreenData {
  /** «Giữ Cổng»: chỉ còn tên map, «Quái ở đây» và bản đồ. */
  hold?: boolean;
  title: string;
  /** "Màn x/y": chỉ màn cốt truyện chính. */
  stage?: { no: number; total: number };
  groups: MapGroup[];
  foes: MapFoe[];
  notes: MapNote[];
  sides: MapSide[];
  /** "Còn N việc mở sau." — vắng khi N = 0. */
  lockedSides?: string;
}

/** Đếm từ theo tiếng (bỏ dấu câu đứng riêng). */
export const words = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Câu cách đánh: theo `id`; chưa có thì mượn câu của quái cùng loại hỗ trợ / hành vi; cuối cùng theo vai. */
export function foeLine(content: Content, def: Pick<EnemyDef, 'id' | 'behavior' | 'support' | 'role'>): string {
  const { foes, roles } = content.mapGuide;
  const own = foes[def.id];
  if (own) return own;
  const like = [...content.enemies.values()].find((e) => foes[e.id] && e.behavior === def.behavior && e.support?.kind === def.support?.kind);
  return like ? foes[like.id]! : roles[def.role];
}

export interface PageSlice {
  group: number;
  /** Dòng [from, to) của nhóm trên trang này. */
  from: number;
  to: number;
}

/**
 * AC-098M-5-3: chia trang một cột theo chiều cao đã đo. Ngắt giữa các nhóm; nhóm cao hơn cả cột mới sang trang riêng rồi
 * ngắt giữa hai dòng, mỗi trang lặp đầu nhóm (`head`). `gap` = khe giữa hai nhóm cùng trang.
 */
export function paginate(groups: readonly { head: number; rows: readonly number[] }[], cap: number, gap: number): PageSlice[][] {
  const pages: PageSlice[][] = [];
  let used = 0;
  const put = (slice: PageSlice, h: number, fresh: boolean) => {
    const page = fresh ? undefined : pages.at(-1);
    if (page && used + gap + h <= cap) {
      page.push(slice);
      used += gap + h;
    } else {
      pages.push([slice]);
      used = h;
    }
  };
  groups.forEach(({ head, rows }, group) => {
    const all = rows.reduce((s, h) => s + h, head);
    if (all <= cap) return put({ group, from: 0, to: rows.length }, all, false);
    for (let from = 0; from < rows.length; ) {
      let to = from + 1;
      let h = head + rows[from]!;
      while (to < rows.length && h + rows[to]! <= cap) h += rows[to++]!;
      put({ group, from, to }, h, true);
      from = to;
    }
  });
  return pages;
}
