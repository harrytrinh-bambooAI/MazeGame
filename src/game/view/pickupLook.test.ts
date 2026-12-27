import { describe, expect, it } from 'vitest';
import story from '../../content/data/story.json';
import quests from '../../content/data/quests.json';
import { pickupFrame } from './pickupLook';

/** Mọi câu của bước "pickup" trong nội dung (cốt truyện + nhiệm vụ phụ). */
function pickupLabels(): string[] {
  const out: string[] = [];
  const walk = (o: unknown) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    const r = o as Record<string, unknown>;
    if (r.type === 'pickup' && typeof r.label === 'string') out.push(r.label);
    Object.values(r).forEach(walk);
  };
  walk(story);
  walk(quests);
  return out;
}

describe('K-251227-192 vật nhặt trên map có hình riêng (không còn thùng chữ thập dùng chung)', () => {
  it('bước nhặt theo tên vật → khung riêng', () => {
    expect(pickupFrame('Tìm chìa cửa phụ', 'forest')).toBe('pickup_key');
    expect(pickupFrame('Lấy mảnh bảng chỉ đường sau phòng bẫy', 'forest')).toBe('pickup_sign');
    expect(pickupFrame('Thu bản ghi cố định trong máy', 'crystal_mine')).toBe('pickup_record');
    expect(pickupFrame('Tìm ba bản đo luồng sương', 'mist_swamp')).toBe('pickup_record');
    expect(pickupFrame('Lấy bản vẽ Ngày Vĩnh Cửu', 'gear_citadel')).toBe('pickup_blueprint');
    expect(pickupFrame('Thu hồi bánh xe', 'forest')).toBe('pickup_wheel');
    expect(pickupFrame('Tìm ba lá thư trong hòm kẹt dưới rễ', 'forest')).toBe('pickup_letter');
    expect(pickupFrame('Thu hồi ba kiện hàng đánh dấu', 'mist_swamp')).toBe('pickup_parcel');
    expect(pickupFrame('Nhặt ngọc năng lượng', 'sun_moon_castle')).toBe('pickup_gem');
    expect(pickupFrame('Thu vật liệu sửa cổng', 'forest')).toBe('pickup_material');
    expect(pickupFrame('Nhặt ba chi tiết sửa chữa', 'gear_citadel')).toBe('pickup_part');
  });
  it('vật tư → thùng theo chủ đề vùng; vùng lạ → thùng chung', () => {
    expect(pickupFrame('Nhặt 4 thùng vật tư', 'crystal_mine')).toBe('supply_crate_crystal_mine');
    expect(pickupFrame('Nhặt lại vật tư', 'sun_moon_castle')).toBe('supply_crate_sun_moon_castle');
    expect(pickupFrame(undefined, 'village')).toBe('supply_crate');
  });
  it('mọi câu "pickup" trong nội dung đều ra khung được nhận diện (không rơi vào thùng chung trừ vật tư)', () => {
    const labels = pickupLabels();
    expect(labels.length).toBeGreaterThan(20);
    for (const l of labels) {
      const f = pickupFrame(l, 'forest');
      if (/vật tư/.test(l.toLowerCase())) expect(f).toBe('supply_crate_forest');
      else expect(f, l).toMatch(/^pickup_/);
    }
  });
});
