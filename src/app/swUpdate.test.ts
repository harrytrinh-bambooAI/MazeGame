import { describe, expect, it } from 'vitest';
import { canShowUpdateChip, reduceUpdate, shouldCheckOnVisible } from './swUpdate';

describe('reduceUpdate', () => {
  it('kiểm → không có gì mới → latest', () => {
    expect(reduceUpdate(reduceUpdate('idle', 'checkStart'), 'noUpdate')).toBe('latest');
  });
  it('có bản chờ → available, và kiểm lại không xoá', () => {
    const a = reduceUpdate('checking', 'waiting');
    expect(a).toBe('available');
    for (const ev of ['checkStart', 'noUpdate', 'failed'] as const) expect(reduceUpdate(a, ev)).toBe('available');
  });
  it('lỗi mạng → error, kiểm lại được', () => {
    expect(reduceUpdate('checking', 'failed')).toBe('error');
    expect(reduceUpdate('error', 'checkStart')).toBe('checking');
  });
});

describe('shouldCheckOnVisible', () => {
  it('chỉ kiểm khi đã quá khoảng cách', () => {
    expect(shouldCheckOnVisible(1000, 900, 600)).toBe(false);
    expect(shouldCheckOnVisible(1500, 900, 600)).toBe(true);
  });
});

describe('canShowUpdateChip', () => {
  it('hiện ở màn chính / Hành trình / căn cứ khi có bản mới', () => {
    for (const s of ['title', 'journeys', 'base']) expect(canShowUpdateChip('available', s, false)).toBe(true);
  });
  it('không hiện giữa ván, tạm dừng, boss, cài đặt, splash hay khi chưa có bản mới', () => {
    for (const s of ['playing', 'paused', 'victory', 'bag', 'settings']) expect(canShowUpdateChip('available', s, false)).toBe(false);
    expect(canShowUpdateChip('available', 'title', true)).toBe(false);
    expect(canShowUpdateChip('latest', 'title', false)).toBe(false);
  });
});
