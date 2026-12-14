import { describe, expect, it } from 'vitest';
import { EMOTES, EMOTE_COOLDOWN_MS, EMOTE_SHOW_MS, EmoteBoard } from './emote';
import { teamCard } from './teamCard';

describe('EmoteBoard', () => {
  it('8 biểu tượng, hồi chiêu 2 s, hiện 2 s (§3k)', () => {
    expect(EMOTES.length).toBe(8);
    expect(EMOTE_COOLDOWN_MS).toBe(2000);
    expect(EMOTE_SHOW_MS).toBe(2000);
  });
  it('gửi: chặn trong hồi chiêu, hiện trên đầu mình', () => {
    const b = new EmoteBoard([4, 2, 7], 1);
    expect(b.send(0, 100)).toBe(true);
    expect(b.at(1, 100)?.e).toBe(0);
    expect(b.send(1, 2099)).toBe(false);
    expect(b.cooldownLeft(1100)).toBe(1000);
    expect(b.send(1, 2100)).toBe(true);
    expect(b.send(99, 9000)).toBe(false);
  });
  it('nhận: đổi chỗ phòng chờ → chỗ sim, bỏ người ngoài đội, bỏ dồn < 1,5 s, hết hạn sau 2 s', () => {
    const b = new EmoteBoard([4, 2, 7], 0);
    expect(b.receive(7, 3, 0)).toBe(true);
    expect(b.at(2, 0)?.e).toBe(3);
    expect(b.receive(5, 3, 0)).toBe(false);
    expect(b.receive(4, 3, 0)).toBe(false); // chính mình
    expect(b.receive(7, 4, 1000)).toBe(false);
    expect(b.dropped).toBe(1);
    expect(b.receive(7, 4, 1500)).toBe(true);
    expect(b.active(3000).map((s) => s.seat)).toEqual([2]);
    expect(b.at(2, 3500)).toBeNull();
  });
});

describe('teamCard', () => {
  it('sảnh: hồ sơ không có số liệu → 0; ẩn tên → không có n', () => {
    const c = teamCard([{ cls: 'mage', g: 'f', lv: 3 }, null]);
    expect(c.heroes[0]).toMatchObject({ cls: 'mage', g: 'f', lv: 3, revives: 0 });
    expect('n' in c.heroes[0]!).toBe(false);
    expect(c.heroes[1]!.cls).toBe('guardian');
    expect(c.totals.keys).toBe(0);
  });
});
