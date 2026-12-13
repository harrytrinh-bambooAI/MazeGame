// Review F1 #1/#2 (J-01): cử chỉ trên bản đồ nhỏ — chạm ngắn mở bản đồ lớn; đã kéo thì không bao giờ mở;
// chỉ thành cần ảo khi điểm đặt ngón nằm trong khung cần ảo và chưa có ngón khác giữ cần.
import { describe, expect, it } from 'vitest';
import { MAP_DRAG_PX, mapEnd, mapMove, newMapGesture } from './mapGesture';

describe('mapGesture', () => {
  it('chạm ngắn không kéo → mở bản đồ', () => {
    const g = newMapGesture();
    expect(mapMove(g, 3, 2, false, true)).toBe('none');
    expect(mapEnd(g, true)).toBe('map');
  });
  it('kéo quá ngưỡng trong khung cần ảo → cần ảo, nhấc ngón = thả cần, không mở bản đồ', () => {
    const g = newMapGesture();
    expect(mapMove(g, MAP_DRAG_PX + 1, 0, false, true)).toBe('joystick');
    expect(mapMove(g, 40, 0, false, true)).toBe('move');
    expect(mapEnd(g, true)).toBe('release');
  });
  it('#1 ngón khác đang giữ cần ảo, ngón 2 kéo trên bản đồ rồi nhấc → không mở bản đồ', () => {
    const g = newMapGesture();
    expect(mapMove(g, 30, 0, true, true)).toBe('none');
    expect(mapEnd(g, true)).toBe('none');
  });
  it('#2 tablet: bản đồ ngoài khung cần ảo → kéo không thành cần ảo (bé không chạy vọt), cũng không mở bản đồ', () => {
    const g = newMapGesture();
    expect(mapMove(g, 30, 0, false, false)).toBe('none');
    expect(mapMove(g, 60, 0, false, false)).toBe('none');
    expect(mapEnd(g, true)).toBe('none');
  });
  it('huỷ (pointercancel) không mở bản đồ', () => {
    expect(mapEnd(newMapGesture(), false)).toBe('none');
  });
});
