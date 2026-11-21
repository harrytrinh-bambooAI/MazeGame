// Khóa vật phẩm đếm số lượng (StackRecord.key = "<loại>:<id>").
//   use:  vật phẩm dùng (bình, đèn lồng…)     mat:  nguyên liệu / lõi / huy hiệu boss
//   book: sách kỹ năng   page: trang sách       quest: vật phẩm nhiệm vụ
export const useKey = (id: string) => `use:${id}`;
export const matKey = (id: string) => `mat:${id}`;

export type StackGroup = 'consumable' | 'material' | 'book' | 'quest' | 'other';

export function stackGroup(key: string): StackGroup {
  const kind = key.slice(0, key.indexOf(':'));
  switch (kind) {
    case 'use':
      return 'consumable';
    case 'mat':
      return 'material';
    case 'book':
    case 'page':
    case 'rune':
      return 'book';
    case 'quest':
      return 'quest';
    default:
      return 'other';
  }
}

export const stackId = (key: string) => key.slice(key.indexOf(':') + 1);
