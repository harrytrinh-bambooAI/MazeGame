// S2-b · US-M4MINE-18 phần hiển thị: cua được thanh tẩy đổi màu cyan (vỏ tím, mắt đỏ → cyan) + lời báo theo boss.
import { describe, expect, it } from 'vitest';
import { CRYSTAL_CRAB } from '@/sim/boss/regionBosses';
import { bossViewTint, purifyToast } from './bossPurify';

const isCyan = (c: number) => {
  const r = (c >> 16) & 0xff;
  const g = (c >> 8) & 0xff;
  const b = c & 0xff;
  return g >= 0xc0 && b >= 0xc0 && r < g && r < b;
};

describe('thanh tẩy cua (MINE-18, hiển thị)', () => {
  it('TC-M4MINE-18-1 cua còn sống giữ màu art (vỏ tím, mắt đỏ): không tô khi có art', () => {
    expect(bossViewTint(CRYSTAL_CRAB, true, true)).toBeNull();
  });

  it('TC-M4MINE-18-1 cua HP về 0 → tô cyan thanh tẩy (cả khi có art)', () => {
    const t = bossViewTint(CRYSTAL_CRAB, false, true);
    expect(t).not.toBeNull();
    expect(isCyan(t!)).toBe(true);
  });

  it('boss chưa có purifyTint: giữ hành vi cũ (tô `tint` chỉ khi chưa có art)', () => {
    expect(bossViewTint({ tint: 0xff6fb5 }, false, true)).toBeNull();
    expect(bossViewTint({ tint: 0xff6fb5 }, true, false)).toBe(0xff6fb5);
  });

  it('TC-M4MINE-18-1 lời báo thanh tẩy đúng boss (không còn báo nhầm Gấu Rêu khi hạ cua)', () => {
    expect(purifyToast('crystal_crab', 'Cua Xe Khoan')).toContain('Cua Xe Khoan');
    expect(purifyToast('crystal_crab', 'Cua Xe Khoan')).not.toContain('Gấu');
    expect(purifyToast('moss_bear', 'Gấu Rêu')).toBe('THANH TẨY! Gấu Rêu trở lại làm hộ vệ của rừng.');
    expect(purifyToast('mech_knight', 'Hiệp Sĩ Máy')).toContain('Hiệp Sĩ Máy');
  });
});
