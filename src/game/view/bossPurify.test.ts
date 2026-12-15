// S2-b · US-M4MINE-18 phần hiển thị: cua được thanh tẩy đổi màu cyan (vỏ tím, mắt đỏ → cyan) + lời báo theo boss.
import { describe, expect, it } from 'vitest';
import { CRYSTAL_CRAB, ECLIPSE_DRAGON, GIANT_MUSHROOM, MECH_KNIGHT } from '@/sim/boss/regionBosses';
import { PILLAR_BELL, bossViewTint, purifyBursts, purifyToast } from './bossPurify';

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

describe('thanh tẩy nấm (SWAMP-18, hiển thị)', () => {
  it('TC-M4SWAMP-18-1 nấm HP về 0 → tô lime dịu (lỗ thông hơi hồng → lime), còn sống giữ màu art', () => {
    expect(bossViewTint(GIANT_MUSHROOM, true, true)).toBeNull();
    const t = bossViewTint(GIANT_MUSHROOM, false, true)!;
    const r = (t >> 16) & 0xff;
    const g = (t >> 8) & 0xff;
    const b = t & 0xff;
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
  });

  it('TC-M4SWAMP-18-2 sương tím tan thành đốm sáng: hạt tím + hạt sáng; lời báo nói cầu tự nối và trạm lọc ở làng', () => {
    const bursts = purifyBursts('giant_mushroom');
    expect(bursts.some((x) => x.color === 0xb266ff)).toBe(true);
    expect(bursts.some((x) => x.color === 0xfff4c2)).toBe(true);
    expect(purifyBursts('crystal_crab')).toEqual([]);
    const t = purifyToast('giant_mushroom', 'Nấm Lò Phản Ứng');
    expect(t).toContain('cầu');
    expect(t).toContain('lọc sương');
    expect(t).not.toContain('Gấu');
  });
});

describe('thanh tẩy rồng (CASTLE-19, hiển thị)', () => {
  it('TC-M4CASTLE-19-1 rồng HP về 0 → mặt trời #FFF4C2 bừng; còn sống giữ màu art', () => {
    expect(bossViewTint(ECLIPSE_DRAGON, true, true)).toBeNull();
    expect(bossViewTint(ECLIPSE_DRAGON, false, true)).toBe(0xfff4c2);
  });

  it('TC-M4CASTLE-19-1 hạt thanh tẩy: vàng mặt trời + cyan (mắt → cyan); lời báo cúi chào, thắp Đèn Trụ', () => {
    const b = purifyBursts('eclipse_dragon');
    expect(b.map((x) => x.color)).toContain(0xfff4c2);
    expect(b.some((x) => isCyan(x.color))).toBe(true);
    const t = purifyToast('eclipse_dragon', 'Rồng Vành Nhật Thực');
    expect(t).toContain('Đèn Trụ');
    expect(t).toContain('cúi chào');
    expect(t).not.toContain('Gấu');
  });

  it('TC-M4CASTLE-19-2 chuông Đèn Trụ ngân đúng 5 tiếng, lần lượt', () => {
    expect(PILLAR_BELL).toHaveLength(5);
    for (let i = 1; i < 5; i++) expect(PILLAR_BELL[i]!.delay).toBeGreaterThan(PILLAR_BELL[i - 1]!.delay);
  });
});

describe('thanh tẩy Hiệp Sĩ Máy (GEAR-19, hiển thị)', () => {
  it('TC-M4GEAR-19-1 Hiệp Sĩ HP về 0 → mắt/lõi đỏ thành cyan (tô cyan cả khi có art), còn sống giữ màu art', () => {
    expect(bossViewTint(MECH_KNIGHT, true, true)).toBeNull();
    expect(isCyan(bossViewTint(MECH_KNIGHT, false, true)!)).toBe(true);
  });

  it('TC-M4GEAR-19-2 lời báo: quỳ cắm kiếm, cổng thành mở, về làng làm hộ vệ; hạt đỏ tắt → cyan', () => {
    const t = purifyToast('mech_knight', 'Hiệp Sĩ Máy');
    expect(t).toContain('cắm kiếm');
    expect(t).toContain('cổng');
    expect(t).toContain('hộ vệ');
    const bursts = purifyBursts('mech_knight');
    expect(bursts.some((x) => isCyan(x.color))).toBe(true);
  });
});
