import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from './settings';

describe('settings internetPlay (REL-04)', () => {
  it('mặc định bật', () => expect(DEFAULT_SETTINGS.internetPlay).toBe(true));
  it('save cũ không có trường → bật, các trường khác giữ', () => {
    const s = parseSettings({ musicVolume: 0.2, readAloud: true });
    expect(s.internetPlay).toBe(true);
    expect(s.musicVolume).toBe(0.2);
    expect(s.readAloud).toBe(true);
  });
  it('tắt được và giữ khi nạp lại; sai kiểu → mặc định', () => {
    expect(parseSettings({ internetPlay: false }).internetPlay).toBe(false);
    expect(parseSettings({ internetPlay: 'no' }).internetPlay).toBe(true);
    expect(parseSettings(null).internetPlay).toBe(true);
    expect(parseSettings([1]).internetPlay).toBe(true);
  });
});
