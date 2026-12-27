// US-SOC-4 phần domain: máy trạng thái cửa sổ giao dịch (AC-SOC-4-6..10, 13..14, 17..21).
import { newWindow, windowCancel, windowConfirm, windowDrop, windowGold, windowPut, windowSettle, windowTake, type TradeWindow, type WindowResult } from './window';

const ok = (r: WindowResult): TradeWindow => {
  if (!r.ok) throw new Error(r.code);
  return r.w;
};

describe('cửa sổ giao dịch · pha chỉnh', () => {
  it('AC-4-6: tối đa 20 món mỗi bên, món thứ 21 bị từ chối, mỗi món chỉ đặt một lần', () => {
    let w = newWindow();
    for (let k = 0; k < 20; k++) w = ok(windowPut(w, 0, `i${k}`, null));
    expect(w.sides[0].items).toHaveLength(20);
    expect(windowPut(w, 0, 'i20', null)).toEqual({ ok: false, code: 'FULL' });
    expect(windowPut(w, 0, 'i3', null)).toEqual({ ok: false, code: 'DUPLICATE' });
    expect(ok(windowPut(w, 1, 'i0', null)).sides[1].items).toEqual(['i0']); // bên kia có 20 ô riêng
  });

  it('AC-4-7..9: đồ mặc / khóa ⭐ / nhiệm vụ / pet / đang giữ bị từ chối theo mã lý do, không đổi cửa sổ', () => {
    const w = newWindow();
    for (const why of ['EQUIPPED', 'LOCKED', 'QUEST_ITEM', 'FORBIDDEN', 'HELD', 'NOT_OWNED']) expect(windowPut(w, 0, 'x', why)).toEqual({ ok: false, code: why });
    expect(w.sides[0].items).toEqual([]);
  });

  it('AC-4-10: vàng số nguyên 0..999 999, không âm, không vượt vàng khả dụng', () => {
    const w = newWindow();
    expect(ok(windowGold(w, 0, 500, 500)).sides[0].gold).toBe(500);
    expect(windowGold(w, 0, 501, 500)).toEqual({ ok: false, code: 'NO_GOLD' });
    expect(windowGold(w, 0, -1, 500)).toEqual({ ok: false, code: 'BAD_GOLD' });
    expect(windowGold(w, 0, 1.5, 500)).toEqual({ ok: false, code: 'BAD_GOLD' });
    expect(windowGold(w, 0, 1_000_000, 5_000_000)).toEqual({ ok: false, code: 'BAD_GOLD' });
    expect(windowGold(w, 0, 10, -5)).toEqual({ ok: false, code: 'NO_GOLD' }); // khả dụng âm coi như 0
    expect(ok(windowGold(w, 0, 999_999, 999_999)).sides[0].gold).toBe(999_999);
  });

  it('bỏ món đã đặt; bỏ món chưa đặt bị từ chối', () => {
    const w = ok(windowPut(newWindow(), 0, 'a', null));
    expect(ok(windowTake(w, 0, 'a')).sides[0].items).toEqual([]);
    expect(windowTake(w, 0, 'b')).toEqual({ ok: false, code: 'NOT_PUT' });
  });
});

describe('cửa sổ giao dịch · khóa và đếm', () => {
  const both = () => ok(windowGold(ok(windowPut(newWindow(), 0, 'a', null)), 1, 100, 100));

  it('AC-4-13/14: ✔ khóa bên đó (không thêm/bớt/đổi vàng); chỉ một bên ✔ thì KHÔNG đếm, bên kia vẫn sửa được', () => {
    const w = ok(windowConfirm(both(), 0));
    expect(w.sides[0].locked).toBe(true);
    expect(w.counting).toBe(false);
    expect(windowPut(w, 0, 'b', null)).toEqual({ ok: false, code: 'LOCKED_SIDE' });
    expect(windowTake(w, 0, 'a')).toEqual({ ok: false, code: 'LOCKED_SIDE' });
    expect(windowGold(w, 0, 5, 100)).toEqual({ ok: false, code: 'LOCKED_SIDE' });
    expect(windowSettle(w)).toBeNull();
  });

  it('AC-4-15/16: cả hai ✔ → đếm; hết giờ (windowSettle) trả phần mỗi bên đúng một lần mô tả', () => {
    const w = ok(windowConfirm(ok(windowConfirm(both(), 0)), 1));
    expect(w.counting).toBe(true);
    const s = windowSettle(w)!;
    expect(s[0]).toMatchObject({ items: ['a'], gold: 0 });
    expect(s[1]).toMatchObject({ items: [], gold: 100 });
  });

  it('AC-4-17: ✖ Hủy trong lúc đếm → dừng đếm, mở khóa CẢ HAI, phải ✔ lại từ đầu', () => {
    const w = ok(windowCancel(ok(windowConfirm(ok(windowConfirm(both(), 0)), 1)), 1));
    expect(w.counting).toBe(false);
    expect(w.sides.map((s) => s.locked)).toEqual([false, false]);
    expect(windowSettle(w)).toBeNull();
    expect(w.sides[0].items).toEqual(['a']); // đồ giữ nguyên trong cửa sổ
  });

  it('✖ khi chưa đếm: chỉ mở khóa bên bấm', () => {
    const w = ok(windowCancel(ok(windowConfirm(both(), 0)), 0));
    expect(w.sides.map((s) => s.locked)).toEqual([false, false]);
    const w2 = ok(windowCancel(ok(windowConfirm(both(), 0)), 1));
    expect(w2.sides.map((s) => s.locked)).toEqual([true, false]);
  });

  it('AC-4-18/19: bên chưa ✔ đổi đồ/vàng → ✔ của bên kia bị xóa, đếm dừng; sau Hủy cũng vậy', () => {
    const a = ok(windowConfirm(both(), 0));
    expect(ok(windowGold(a, 1, 50, 100)).sides[0].locked).toBe(false);
    expect(ok(windowPut(a, 1, 'z', null)).sides[0].locked).toBe(false);
    const c = ok(windowCancel(ok(windowConfirm(ok(windowConfirm(both(), 0)), 1)), 0));
    const c2 = ok(windowConfirm(c, 0)); // A ✔ lại
    const c3 = ok(windowGold(c2, 1, 60, 100)); // B sửa
    expect(c3.sides[0].locked).toBe(false);
    expect(c3.counting).toBe(false);
  });

  it('AC-4-20: hai ✔ liên tiếp (hoặc ✔ lặp) chỉ bắt đầu đếm MỘT lần, kết quả như nhau theo thứ tự nhận', () => {
    const w = both();
    const x = ok(windowConfirm(ok(windowConfirm(ok(windowConfirm(w, 0)), 1)), 0));
    const y = ok(windowConfirm(ok(windowConfirm(w, 1)), 0));
    expect(x.counting && y.counting).toBe(true);
    expect(x).toEqual(y);
  });

  it('giao dịch rỗng cả hai bên không ✔ được', () => {
    expect(windowConfirm(newWindow(), 0)).toEqual({ ok: false, code: 'EMPTY' });
  });
});

describe('cửa sổ giao dịch · rớt mạng', () => {
  it('AC-4-21..23: rớt mạng ở pha chỉnh / khóa / đếm → hủy cả giao dịch, không còn gì để settle, mọi thao tác sau bị từ chối', () => {
    const states = [newWindow(), ok(windowConfirm(ok(windowPut(newWindow(), 0, 'a', null)), 0)), ok(windowConfirm(ok(windowConfirm(ok(windowGold(ok(windowPut(newWindow(), 0, 'a', null)), 1, 9, 9)), 0)), 1))];
    for (const w of states) {
      const d = windowDrop();
      expect(d.closed).toBe('drop');
      expect(windowSettle(d)).toBeNull();
      expect(windowPut(d, 0, 'a', null)).toEqual({ ok: false, code: 'CLOSED' });
      expect(windowConfirm(d, 0)).toEqual({ ok: false, code: 'CLOSED' });
      expect(windowCancel(d, 0)).toEqual({ ok: false, code: 'CLOSED' });
      expect(w).not.toBe(d);
    }
  });
});
