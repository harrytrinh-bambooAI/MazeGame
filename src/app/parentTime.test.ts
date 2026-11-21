import { describe, expect, it } from 'vitest';
import { addPlay, BreakReminder, dayKey, gateQuestion, lastDays, minutesOf } from './parentTime';

const T = new Date(2026, 10, 15, 10, 0).getTime();
const DAY = 86_400_000;

describe('nhật ký chơi theo ngày', () => {
  it('cộng vào đúng ngày, giữ 14 ngày', () => {
    let log = addPlay(undefined, T, 60_000);
    log = addPlay(log, T, 30_000);
    expect(log[dayKey(T)]).toBe(90_000);
    for (let i = 1; i <= 20; i++) log = addPlay(log, T - i * DAY, 1000);
    expect(Object.keys(log).length).toBe(14);
    expect(log[dayKey(T)]).toBe(90_000);
  });
  it('7 ngày gần nhất, ngày cuối là hôm nay, ngày trống = 0', () => {
    const log = addPlay(addPlay(undefined, T, 10 * 60_000), T - 2 * DAY, 20 * 60_000);
    const d = lastDays(log, T);
    expect(d.length).toBe(7);
    expect(d[6]!.day).toBe(dayKey(T));
    expect(minutesOf(d[6]!.ms)).toBe(10);
    expect(minutesOf(d[4]!.ms)).toBe(20);
    expect(d[0]!.ms).toBe(0);
  });
  it('không cộng số âm / 0', () => {
    expect(addPlay({}, T, 0)).toEqual({});
  });
});

describe('nhắc nghỉ (đồng hồ giả)', () => {
  const play = { playing: true, limitMin: 20 };
  it('tắt (0) thì không bao giờ nhắc', () => {
    const b = new BreakReminder();
    for (let i = 0; i < 1000; i++) expect(b.tick(10_000, { playing: true, limitMin: 0 })).toBe(false);
  });
  it('nhắc đúng một lần sau 20 phút chơi, rồi chờ ack', () => {
    const b = new BreakReminder();
    let fired = 0;
    for (let t = 0; t < 40 * 60_000; t += 10_000) if (b.tick(10_000, play)) fired++;
    expect(fired).toBe(1);
    expect(b.due).toBe(true);
    b.ack();
    expect(b.due).toBe(false);
    for (let t = 0; t < 19 * 60_000; t += 10_000) expect(b.tick(10_000, play)).toBe(false);
    let again = false;
    for (let t = 0; t < 2 * 60_000; t += 10_000) again ||= b.tick(10_000, play);
    expect(again).toBe(true);
  });
  it('nghỉ lâu (menu > 5 phút) thì đếm lại; nghỉ ngắn thì không', () => {
    const b = new BreakReminder();
    for (let t = 0; t < 15 * 60_000; t += 10_000) b.tick(10_000, play);
    for (let t = 0; t < 2 * 60_000; t += 10_000) b.tick(10_000, { playing: false, limitMin: 20 });
    expect(b.tick(5 * 60_000, play)).toBe(true); // 15 + 5 = 20
    const c = new BreakReminder();
    for (let t = 0; t < 15 * 60_000; t += 10_000) c.tick(10_000, play);
    for (let t = 0; t < 6 * 60_000; t += 10_000) c.tick(10_000, { playing: false, limitMin: 20 });
    expect(c.tick(5 * 60_000, play)).toBe(false);
  });
  it('ở làng = nghỉ, đếm lại', () => {
    const b = new BreakReminder();
    for (let t = 0; t < 19 * 60_000; t += 10_000) b.tick(10_000, play);
    b.tick(10_000, { playing: true, inVillage: true, limitMin: 20 });
    expect(b.tick(5 * 60_000, play)).toBe(false);
  });
});

describe('câu hỏi cổng', () => {
  it('đáp án khớp phép tính, đủ khó (≥ 12)', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 200; i++) {
      const q = gateQuestion(rand);
      const [a, op, b] = q.text.split(' ');
      expect(q.answer).toBe(op === '×' ? Number(a) * Number(b) : Number(a) + Number(b));
      expect(q.answer).toBeGreaterThanOrEqual(12);
    }
  });
});
