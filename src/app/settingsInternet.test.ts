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

describe('padMode (IN-47)', () => {
  it('mặc định bật; save cũ / sai kiểu → bật; tắt giữ nguyên', () => {
    expect(DEFAULT_SETTINGS.padMode).toBe(true);
    expect(parseSettings({ musicVolume: 0.2 }).padMode).toBe(true);
    expect(parseSettings({ padMode: 'x' }).padMode).toBe(true);
    expect(parseSettings({ padMode: false }).padMode).toBe(false);
  });
});
