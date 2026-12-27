import { cameraZoomFactor, canvasCssHeight, hudScaleFor, isPhoneCanvas, logicalWidth, pickZoom, PIXEL_CAP, VIEW_H } from './viewport';

describe('khung logic động (D2) + HUD gọn (D3) + trần điểm ảnh (D9)', () => {
  it('16:9 giữ 1280; 19,5:9 rộng ra, không viền đen; 4:3 giữ 1280 (viền trên/dưới)', () => {
    expect(logicalWidth(1280, 720)).toBe(1280);
    expect(logicalWidth(1920, 1080)).toBe(1280);
    const w = logicalWidth(844, 390);
    expect(w).toBeGreaterThan(1500);
    expect(canvasCssHeight(844, 390, w)).toBeCloseTo(390, 0); // lấp đầy chiều cao
    expect((844 * VIEW_H) / w).toBeCloseTo(390, 0); // và lấp đầy chiều rộng
    expect(Math.abs(logicalWidth(667, 375) - 1280)).toBeLessThanOrEqual(1); // iPhone SE ≈ 16:9
    expect(logicalWidth(2400, 1000)).toBe(1680); // siêu rộng: trần 21:9
    expect(logicalWidth(960, 432)).toBe(1600); // 20:9 lấp đầy
    expect(logicalWidth(904, 360)).toBe(1680); // màn ngoài Fold ~2,5:1 → viền mỏng
    expect(canvasCssHeight(904, 360)).toBe(360);
    expect(logicalWidth(1024, 768)).toBe(960); // iPad 4:3 lấp đầy (D6)
  });

  it('HUD ×1,4 trên mọi màn (D11: iPad/web như điện thoại); điện thoại ngang: chữ 15px logic ≥ ~11px CSS', () => {
    expect(hudScaleFor(720)).toBe(1.4);
    expect(hudScaleFor(576)).toBe(1.4);
    for (const h of [375, 390, 430]) {
      const k = hudScaleFor(h);
      expect(k).toBeGreaterThanOrEqual(1.4);
      expect(15 * k * (h / VIEW_H)).toBeGreaterThanOrEqual(10.9);
    }
  });

  it('zoom: máy tính dpr 2 giữ 2; điện thoại dpr 3 khớp điểm ảnh thật và dưới trần', () => {
    expect(pickZoom(1, 844, 390, 3)).toBe(1);
    expect(pickZoom(2, 1280, 720, 2)).toBe(2);
    expect(pickZoom(2, 1920, 1080, 2)).toBe(2);
    expect(pickZoom(2, 1920, 1080, 1)).toBe(1.5); // IN-53: Full HD dpr 1 vẽ đúng 1920×1080 điểm ảnh thật
    const z = pickZoom(2, 844, 390, 3);
    expect(z).toBeLessThan(2);
    expect(z).toBeGreaterThanOrEqual(1.5);
    expect(logicalWidth(844, 390) * VIEW_H * z * z).toBeLessThanOrEqual(PIXEL_CAP * 1.01);
    expect(pickZoom(2, 390, 844, 3)).toBe(z); // đang dọc: lấy theo chiều ngang
  });
});

describe('cameraZoomFactor (đợt 1A)', () => {
  it('điện thoại 1,3× / phòng boss 1,45×; iPad/web cùng hệ số (D11)', () => {
    const z = { phone: 1.3, boss: 1.45 };
    expect(isPhoneCanvas(375)).toBe(true);
    expect(cameraZoomFactor(375, false, z)).toBe(1.3);
    expect(cameraZoomFactor(430, true, z)).toBe(1.45);
    expect(cameraZoomFactor(720, true, z)).toBe(1.45);
    expect(cameraZoomFactor(720, false, z)).toBe(1.3);
  });
});
