// Mô hình cây vòng tròn (AC-E2-3-9, -16, -17): data-state map 1-1 từ domain, điểm hiển thị lấy từ hàm domain, free không đếm nút khoá / rẽ đã chọn.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { talentEarned } from '@/domain/character/talents';
import { ringModel } from './talentModel';

const content = getContent();
type F = Record<string, true>;
const story = (...m: number[]): F => Object.fromEntries(m.map((x) => [`story:TL-guardian-${x}`, true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [`tal:guardian:${i}`, true as const]));
const view = (level: number, flags: F) => ringModel(content, { classId: 'guardian', level, flags })!;
const st = (v: ReturnType<typeof view>, id: string) => v.nodes.find((n) => n.id === id)!.state;

describe('ringModel · Hộ vệ', () => {
  it('chỉ nghề có cây vòng tròn: Pháp sư / Xạ thủ → null (giao diện cũ); 16 nút, không có nút tầng tự mở / T0', () => {
    expect(ringModel(content, { classId: 'mage', level: 1, flags: {} })).toBeNull();
    expect(ringModel(content, { classId: 'ranger', level: 1, flags: {} })).toBeNull();
    const v = view(1, {});
    expect(v.nodes).toHaveLength(16);
    expect(v.nodes.every((n) => !n.id.includes('.t'))).toBe(true);
  });
  it('7 state theo domain: open → can, lock → excl, còn lại giữ chữ', () => {
    const f = { ...story(10, 20), ...own('he1.f0') };
    const v = view(20, f);
    expect([st(v, 'he1.f0'), st(v, 'he1.f1'), st(v, 'loi1.1'), st(v, 'loi1.2'), st(v, 'he2.f0')]).toEqual(['owned', 'excl', 'can', 'prev', 'level']);
    expect(st(view(10, {}), 'loi1.1')).toBe('quest');
    expect(st(view(10, story(10)), 'loi1.1')).toBe('can');
  });
  it('tổng điểm = max(earned, spent) theo hàm domain: 0 / 2 / 5 / 8 / 12 khi chưa tiêu; free = còn lại', () => {
    const marks = [[], [10], [10, 20], [10, 20, 30], [10, 20, 30, 40]];
    for (const m of marks) {
      const f = story(...m);
      const v = view(40, f);
      expect(v.total).toBe(talentEarned(content, 'guardian', f));
      expect(v.spent).toBe(0);
      expect(v.free).toBe(v.total);
    }
  });
  it('free không vượt tổng giá nút chưa mua: mua hết nút khả dụng ở 12 điểm → free 0; mỗi rẽ chọn rồi không tính nút kia', () => {
    const f = { ...story(10, 20, 30, 40), ...own('loi1.1', 'loi1.2', 'loi2.1', 'loi2.2', 'vk1.1', 'ht1.1', 'ht2.1', 'ht2.2') };
    const v = view(40, f);
    expect([v.spent, v.free, v.total]).toEqual([12, 0, 12]);
    // 2 điểm, đã chọn Lao Cứu (2): chưa còn điểm; Neo Bạn bị khoá không làm free tăng
    const g = view(20, { ...story(10), ...own('he1.f0') });
    expect([g.spent, g.free]).toEqual([2, 0]);
  });
  it('dải điểm 4 nhóm 2 / 3 / 3 / 4 = 12', () => {
    expect(view(1, {}).groups).toEqual([{ level: 10, n: 2 }, { level: 20, n: 3 }, { level: 30, n: 3 }, { level: 40, n: 4 }]);
  });
  it('nút VŨ KHÍ mang loại vũ khí, rẽ có excl + lockedBy khi đã chọn, nút sau có req', () => {
    const v = view(20, { ...story(10, 20), ...own('he1.f0') });
    expect(v.nodes.find((n) => n.id === 'vk1.1')!.weapon).toBe('sword');
    expect(v.nodes.find((n) => n.id === 'vk2.2')!.weapon).toBe('hammer');
    expect(v.nodes.find((n) => n.id === 'he1.f1')).toMatchObject({ excl: ['he1.f0'], lockedBy: 'he1.f0' });
    expect(v.nodes.find((n) => n.id === 'loi1.2')!.req).toBe('loi1.1');
  });
  it('Lối còn lại cho nút Đổi Lối', () => {
    expect(view(1, {}).otherLane?.laneId).toBe('giao_xuyen_nay');
    expect(view(1, { 'tal:guardian:giao_xuyen_nay.t0': true }).otherLane?.laneId).toBe('khien_day_len');
  });
});
