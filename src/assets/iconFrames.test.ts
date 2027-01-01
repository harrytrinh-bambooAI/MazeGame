import { describe, expect, it, vi } from 'vitest';
import { iconStyle } from './iconFrames';

vi.mock('@/assets/atlasRes', () => ({ ATLAS_RES: '1' })); // bản thật đọc window

// K-893: khung đã cắt viền không vuông (ổ khoá 48×57) → ô vuông phải xén phần thừa, không thì lộ điểm ảnh hình bên cạnh trong atlas.
describe('iconStyle', () => {
  const f = { url: 'a.png', x: 10, y: 20, w: 48, h: 64, sheetW: 256, sheetH: 256 };
  it('xén hai bên đúng phần ngoài khung', () => {
    expect(iconStyle(f, 32).clipPath).toBe('inset(0% 12.5%)');
  });
  it('khung nằm ngang xén trên dưới; khung vuông không xén', () => {
    expect(iconStyle({ ...f, w: 64, h: 48 }, 32).clipPath).toBe('inset(12.5% 0%)');
    expect(iconStyle({ ...f, w: 64 }, 32).clipPath).toBe('inset(0% 0%)');
  });
});
