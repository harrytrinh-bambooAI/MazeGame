// S99-14 AC-SB-4: cờ classKit bật → chữ thưởng nhiệm vụ trao sách ghi đúng số trang, không còn «sách biến thể».
import { expect, it } from 'vitest';
import { getContent } from '@/content';

const content = getContent();

it('5 nhiệm vụ trao sách: chữ thưởng ghi trang', () => {
  const per = content.progression.skillBooks.pagesPerBook;
  const withBook = [...content.storyById.values()].filter((q) => JSON.stringify(q.grants).includes('book:variant'));
  expect(withBook.map((q) => q.id).sort()).toEqual(['SQ-BANDO-03', 'SQ-BANDO-04', 'SQ-BANDO-05', 'SQ-THU-03', 'SQ-THU-05']);
  for (const q of withBook) {
    const n = q.grants.chest?.options?.some((o) => o.startsWith('book:')) ? per : per + (q.grants.pages ?? 0);
    expect(q.rewardText, q.id).toContain(`${n} trang sách kỹ năng`);
    expect(q.rewardText, q.id).not.toMatch(/sách biến thể/i);
  }
});
