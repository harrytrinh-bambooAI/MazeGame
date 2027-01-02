// E2-9 AC-E2-9-11 (SPEC-093-D2 D7 `role-mark`): dấu vai của MÌNH trong ván nhiệm vụ đội — chỉ đọc trạng thái sim.
import { newQuestState } from '@/sim/quests';
import { mkCoop, quest } from '@/sim/quests/coopKit';
import { ROLE_MARKS } from '@/party/roleBadge';
import { roleMarkOf } from './roleMark';

const ROLE = (mark: string) => ({ templateId: 'st_role', target: 1, mark }) as const;

describe('roleMarkOf', () => {
  it('1 bước/vai (k = 1): mọi bé đều có vai, thấy dấu (hình + nhãn)', () => {
    const w = mkCoop(2, ROLE('hold_door'));
    expect(roleMarkOf(w, 0)).toEqual({ role: 'hold_door', frame: 'role_hold_door', label: 'Giữ Cửa' });
    expect(roleMarkOf(w, 1)).toEqual({ role: 'hold_door', frame: 'role_hold_door', label: 'Giữ Cửa' });
    expect(roleMarkOf(mkCoop(3, ROLE('light')), 2)).toMatchObject({ role: 'light', frame: 'role_light', label: 'Thắp Đèn' });
  });

  it('3 bé / 2 vai (k = 2, Q6): Giữ Cửa → ghế 0 và 2, Thắp Đèn → ghế 1', () => {
    const w = mkCoop(3, ROLE('hold_door'));
    quest(w).storyId = 's';
    const q2 = newQuestState({ id: 'q2', difficulty: 'medium', name: 'Đội', goal: 'Cùng giữ', hint: '', target: 1, templateId: 'st_role', mark: 'light', storyId: 's' });
    w.quests.push(q2);
    w.level.spawns.push({ id: 'b2', kind: 'beacon', tx: 7, ty: 4, questId: 'q2', data: { label: 'Cùng giữ', mark: 'role', role: 'light' } });
    expect(w.coopRoles(quest(w))).toEqual(['hold_door', 'light']);
    expect(roleMarkOf(w, 0)?.role).toBe('hold_door');
    expect(roleMarkOf(w, 1)?.role).toBe('light');
    expect(roleMarkOf(w, 2)?.role).toBe('hold_door');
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

  it('đủ 4 vai, hình khác nhau', () => {
    expect(Object.keys(ROLE_MARKS)).toEqual(['hold_door', 'light', 'guide', 'guard']);
    expect(new Set(Object.values(ROLE_MARKS).map((m) => m.frame)).size).toBe(4);
  });
});
