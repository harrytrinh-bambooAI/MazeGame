// K-251231-744 U2: HUD dựng lại (xoay máy, rời màn) phải quên icon `.svg` đã xin nạp, nếu không ô chiêu phụ trống tới khi tải lại trang.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('HUD dựng lại', () => {
  it('create() xoá svgAsked cùng chỗ xoá slotIcons', () => {
    const src = readFileSync(new URL('./HudScene.ts', import.meta.url), 'utf8');
    const create = src.slice(src.indexOf('  create() {'), src.indexOf('this.team = undefined;'));
    expect(create).toContain('this.slotIcons = new Map();');
    expect(create).toContain('this.svgAsked.clear();');
  });
});
