import { describe, expect, it } from 'vitest';
import { applyDeadzone, BTN_INDEX, DEADZONE, GAME_ACT, navDir, pressedEdges, readPad, type PadBtn } from './gamepadMap';

const pad = (axes: number[], pressed: PadBtn[] = []) => {
  const buttons = Array.from({ length: 18 }, () => ({ pressed: false, value: 0 }));
  for (const b of pressed) buttons[BTN_INDEX[b]] = { pressed: true, value: 1 };
  return { axes, buttons };
};

describe('ánh xạ nút PAD-01', () => {
  it('✕○□△ R1 L1 Options Share/Touchpad → việc', () => {
    expect(GAME_ACT).toMatchObject({ cross: 'attack', circle: 'K', square: 'L', triangle: 'SPACE', r1: 'interact', l1: 'lantern', options: 'pause', share: 'bag', touchpad: 'bag' });
  });
  it('chỉ số standard mapping', () => {
    expect([BTN_INDEX.cross, BTN_INDEX.circle, BTN_INDEX.square, BTN_INDEX.triangle]).toEqual([0, 1, 2, 3]);
    expect([BTN_INDEX.l1, BTN_INDEX.r1, BTN_INDEX.options, BTN_INDEX.touchpad]).toEqual([4, 5, 9, 17]);
  });
  it('đọc nút bấm + cạnh nhấn', () => {
    const a = readPad(pad([0, 0], ['cross']));
    const b = readPad(pad([0, 0], ['cross', 'circle']));
    expect([...a.down]).toEqual(['cross']);
    expect(pressedEdges(a.down, b.down)).toEqual(['circle']);
    expect(pressedEdges(b.down, b.down)).toEqual([]);
  });
});

describe('vùng chết cần analog', () => {
  it('trong vùng chết → 0; ngoài → co giãn, tối đa 1', () => {
    expect(applyDeadzone(DEADZONE - 0.01, 0)).toEqual({ x: 0, y: 0 });
    expect(applyDeadzone(0.1, 0.1)).toEqual({ x: 0, y: 0 });
    const full = applyDeadzone(1, 0);
    expect(full.x).toBeCloseTo(1);
    const mid = applyDeadzone(0.6, 0);
    expect(mid.x).toBeGreaterThan(0);
    expect(mid.x).toBeLessThan(0.6);
  });
  it('cần lệch nhẹ (drift) không làm nhân vật trôi', () => {
    const r = readPad(pad([0.08, -0.12]));
    expect(r.mx).toBe(0);
    expect(r.my).toBe(0);
  });
  it('D-pad thắng cần, chéo được chuẩn hoá', () => {
    const r = readPad(pad([-1, 0], ['right', 'down']));
    expect(r.mx).toBeCloseTo(Math.SQRT1_2);
    expect(r.my).toBeCloseTo(Math.SQRT1_2);
  });
});

describe('hướng menu', () => {
  it('trục trội, ngưỡng', () => {
    expect(navDir(0.3, 0.3)).toBeNull();
    expect(navDir(0.9, 0.2)).toBe('right');
    expect(navDir(-0.1, -0.8)).toBe('up');
  });
});

describe('IN-48: đủ nút cho mọi thao tác', () => {
  it('L2=Bình máu, R2=Bản đồ, R1=Tương tác, L1=Đèn, Share=Balo, Options=Tạm dừng; không nút nào trùng chỉ số', () => {
    expect(GAME_ACT.l2).toBe('potion');
    expect(GAME_ACT.r2).toBe('map');
    expect(GAME_ACT.r1).toBe('interact');
    expect(GAME_ACT.l1).toBe('lantern');
    expect(GAME_ACT.share).toBe('bag');
    expect(GAME_ACT.options).toBe('pause');
    expect(new Set(Object.values(BTN_INDEX)).size).toBe(Object.keys(BTN_INDEX).length);
  });
});

import { actLabel, hintText, padKindOf, padSym, setPadKind } from './controlHint';
describe('IN-49 hintText', () => {
  it('bàn phím giữ nguyên; tay cầm không còn chữ E/J, có R1/✕; cảm ứng bỏ "phím"', () => {
    setPadKind('ps');
    const s = 'Nhấn E để mở rương. Kỹ năng K. Đi bằng W A S D hoặc phím mũi tên. Nhấn J để đánh, GIỮ nút E (hoặc phím E).';
    expect(hintText(s, 'keyboard')).toBe(s);
    const p = hintText(s, 'pad');
    expect(p).toBe('Nhấn R1 để mở rương. Kỹ năng ○. Đi bằng cần trái hoặc D-pad. Nhấn ✕ để đánh, GIỮ R1.');
    expect(hintText('Nhấn E · gạt cần, phím M', 'touch')).toBe('Chạm nút Dùng · gạt cần, bản đồ nhỏ'); // K-260101-422: gọi đúng tên nút trên màn
    expect(hintText('Mở balo: Tab; Kỹ năng mới: phím K', 'pad')).toBe('Mở balo: Share; Kỹ năng mới: ○');
  });
});

describe('IN-51 nhãn theo loại tay cầm', () => {
  it('nhận loại từ gamepad.id', () => {
    expect(padKindOf('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)')).toBe('ps');
    expect(padKindOf('DualSense Wireless Controller')).toBe('ps');
    expect(padKindOf('Xbox 360 Controller (XInput STANDARD GAMEPAD)')).toBe('xbox');
    expect(padKindOf('Microsoft Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)')).toBe('xbox');
    expect(padKindOf('8BitDo Pro 2')).toBe('unknown');
    expect(padKindOf(null)).toBe('unknown');
  });
  it('PS: ✕○□△ L1 R1 L2 R2 · Xbox: A B X Y LB RB LT RT · chưa rõ: ghi cả hai', () => {
    expect((['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2'] as const).map((b) => padSym(b, 'ps'))).toEqual(['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2']);
    expect((['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2'] as const).map((b) => padSym(b, 'xbox'))).toEqual(['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT']);
    expect(padSym('r1', 'unknown')).toBe('R1/RB');
    expect(padSym('cross', 'unknown')).toBe('✕/A');
    expect(padSym('up', 'unknown')).toBe('↑');
  });
  it('lời hướng dẫn + nhãn nút trên màn đổi theo loại', () => {
    setPadKind('xbox');
    expect(hintText('Nhấn E để mở rương. Nhấn J để đánh. Bình máu H, bản đồ M.', 'pad')).toBe('Nhấn RB để mở rương. Nhấn A để đánh. Bình máu LT, bản đồ RT.');
    expect(actLabel('attack', 'pad')).toBe('A');
    expect(actLabel('interact', 'pad')).toBe('RB');
    setPadKind('unknown');
    expect(hintText('Nhấn E', 'pad')).toBe('Nhấn R1/RB');
    expect(actLabel('attack', 'keyboard')).toBe('J');
    expect(actLabel('interact', 'keyboard')).toBe('E');
    expect(actLabel('attack', 'touch')).toBe('');
    setPadKind('unknown');
  });
});
