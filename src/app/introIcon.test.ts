// S98-27: chiêu nhập môn lấy icon chiêu mốc 10 (không có khung riêng trong atlas).
import { getContent } from '@/content';
import { kitIconFrame } from './skillPopupApi';

it.each([['wind_dash_intro', 'kit_assassin_gio_10'], ['sleep_bubble_intro', 'kit_alchemist_doc_10']])('%s dùng icon %s', (id, frame) => {
  expect(kitIconFrame(getContent().skills.get(id)!, () => false)).toBe(frame);
});
