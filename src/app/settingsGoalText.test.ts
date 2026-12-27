import { describe, expect, it } from 'vitest';
import { parseSettings } from './settings';

// IN-39: "Chữ đầy đủ ở mục tiêu" là mặc định cho mọi máy, kể cả bản lưu cũ đang tắt.
describe('fullGoalText mặc định (IN-39)', () => {
  it('máy mới → bật', () => expect(parseSettings(undefined).fullGoalText).toBe(true));
  it('bản lưu cũ đang tắt → bật lại một lần', () => expect(parseSettings({ fullGoalText: false }).fullGoalText).toBe(true));
  it('đã chuyển đổi rồi mà bé tắt → giữ tắt', () => {
    const once = parseSettings({ fullGoalText: false });
    expect(parseSettings({ ...once, fullGoalText: false }).fullGoalText).toBe(false);
  });
});
