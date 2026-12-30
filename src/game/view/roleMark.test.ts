// E2-9 AC-E2-9-11 (SPEC-093-D2 D7 `role-mark`): dấu vai của MÌNH trong ván nhiệm vụ đội — chỉ đọc trạng thái sim.
import { mkCoop, quest } from '@/sim/quests/coopKit';
import { roleMarkOf, ROLE_MARKS } from './roleMark';

const ROLE = (mark: string) => ({ templateId: 'st_role', target: 1, mark }) as const;

describe('roleMarkOf', () => {
  it('2 bé: vai thứ i giao ghế i mod 2; chỉ bé được giao thấy dấu (icon + nhãn)', () => {
    const w = mkCoop(2, ROLE('hold_door'));
    expect(roleMarkOf(w, 0)).toEqual({ role: 'hold_door', icon: '🛡', label: 'Giữ Cửa' });
    expect(roleMarkOf(w, 1)).toBeNull();
    const l = mkCoop(2, ROLE('light'));
    expect(roleMarkOf(l, 1)).toMatchObject({ role: 'light', icon: '💡', label: 'Thắp Đèn' });
    expect(roleMarkOf(l, 0)).toBeNull();
  });

  it('3 bé: Canh Gác (vai 4) quay về ghế 0', () => {
    expect(roleMarkOf(mkCoop(3, ROLE('guard')), 0)).toMatchObject({ role: 'guard', icon: '⭐' });
    expect(roleMarkOf(mkCoop(3, ROLE('guide')), 2)).toMatchObject({ role: 'guide', icon: '🧭' });
  });

  it('cờ coopQuests tắt, một bé, bước together, bước đã xong hoặc đã hạ dạng một người → không dấu', () => {
    expect(roleMarkOf(mkCoop(2, ROLE('hold_door'), { coopQuests: false }), 0)).toBeNull();
    expect(roleMarkOf(mkCoop(1, ROLE('hold_door')), 0)).toBeNull();
    expect(roleMarkOf(mkCoop(2, { templateId: 'st_together', target: 2 }), 0)).toBeNull();
    const w = mkCoop(2, ROLE('hold_door'));
    quest(w).vals = { solo: 1 };
    expect(roleMarkOf(w, 0)).toBeNull();
    const d = mkCoop(2, ROLE('hold_door'));
    quest(d).progress = quest(d).target;
    quest(d).step = 'Hoàn thành!';
    expect(roleMarkOf(d, 0)).toBeNull();
  });

  it('đủ 4 vai, icon khác nhau', () => {
    expect(Object.keys(ROLE_MARKS)).toEqual(['hold_door', 'light', 'guide', 'guard']);
    expect(new Set(Object.values(ROLE_MARKS).map((m) => m.icon)).size).toBe(4);
  });
});
