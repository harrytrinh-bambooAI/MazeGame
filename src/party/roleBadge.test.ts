// K-260101-265 · US-103H (huy hiệu vai kết trận): ai nhận huy hiệu nào. Thuần, dựng World thật.
import { buildStoryPlans, newQuestState, seatHasRole } from '@/sim/quests';
import { content, mkCoop, seats } from '@/sim/quests/coopKit';
import type { TeamCardData } from '@/party/teamCard';
import { teamCard } from '@/party/teamCard';
import type { World } from '@/sim/world';
import { ROLE_MARKS, roleBadges, teamRoles } from './roleBadge';

const HERO = { cls: 'guardian' as const, g: 'm' as const, lv: 5 };
/** Thẻ Đội như `PartyContext.teamCard()`: một hàng mỗi ghế, `party[i]` = -1 khi bé đã rời hẳn. */
const team = (n: number, gone: number[] = [], no?: number[]): TeamCardData => {
  const t = teamCard(Array.from({ length: n }, () => ({ ...HERO })));
  return { ...t, heroes: t.heroes.map((h) => ({ ...h, no: no?.[h.seat] ?? h.seat })), party: Array.from({ length: n }, (_, i) => (gone.includes(i) ? -1 : i)) };
};
/** Ván đội với các bước của đúng một nhiệm vụ đội trong dữ liệu. */
function coopWorld(id: string, n: number): World {
  const w = mkCoop(Math.min(n, 3), { templateId: 'st_role', target: 1, mark: 'hold_door' });
  while (w.heroes.length < n) (w.heroes as unknown[]).push(w.heroes[0]);
  w.quests.length = 0;
  for (const p of buildStoryPlans(content, id)) w.quests.push(newQuestState({ ...p, storyId: id }));
  return w;
}
const roleOf = (list: ReturnType<typeof roleBadges>) => list.map((b) => b.role);

describe('AC-103H-1-2 · huy hiệu = vai đầu tiên theo thứ tự bước được giao cho ghế', () => {
  const quests = content.coopQuests.filter((q) => q.stages.some((s) => s.type === 'role'));

  it('có ít nhất một nhiệm vụ đội có vai', () => expect(quests.length).toBeGreaterThan(0));

  it.each(quests.map((q) => q.id))('%s, cỡ 2..6: khớp seatHasRole, mỗi bé đúng 1 huy hiệu', (id) => {
    for (let n = 2; n <= 6; n++) {
      const roles = teamRoles(coopWorld(id, n))!;
      const got = roleBadges(roles, team(n), 0);
      expect(got.map((b) => b.seat)).toEqual(Array.from({ length: n }, (_, i) => i));
      for (const b of got) expect(b.role).toBe(roles.find((r) => seatHasRole(r, roles, n, b.seat)));
    }
  });

  it('AC-103H-1-3: 3 bé, 2 vai → 3 ô, hai bé cùng vai cùng hình', () => {
    expect(roleOf(roleBadges(['hold_door', 'light'], team(3), 0))).toEqual(['hold_door', 'light', 'hold_door']);
  });

  it('4 vai: mỗi vai một chữ và một khung hình riêng', () => {
    expect(Object.values(ROLE_MARKS)).toEqual([
      { frame: 'role_hold_door', label: 'Giữ Cửa' },
      { frame: 'role_light', label: 'Thắp Đèn' },
      { frame: 'role_guide', label: 'Dẫn Đường' },
      { frame: 'role_guard', label: 'Canh Gác' },
    ]);
  });
});

describe('ai có ô', () => {
  const ROLES = ['hold_door', 'light'];

  it('AC-103H-1-5: một bé (chưa ai vào) → không hàng', () => {
    expect(teamRoles(mkCoop(1, { templateId: 'st_role', target: 1, mark: 'hold_door' }))).toBeNull();
    expect(roleBadges(null, team(1), 0)).toEqual([]);
  });

  it('cờ coopQuests tắt hoặc ván không có bước vai → không hàng', () => {
    expect(teamRoles(mkCoop(2, { templateId: 'st_role', target: 1, mark: 'light' }, { coopQuests: false }))).toBeNull();
    expect(teamRoles(mkCoop(2, { templateId: 'st_together', target: 2 }))).toBeNull();
  });

  it('AC-103H-1-6: chưa bấm vật nào vẫn có vai', () => {
    const w = mkCoop(2, { templateId: 'st_role', target: 1, mark: 'light' });
    expect(teamRoles(w)).toEqual(['light']);
  });

  it('AC-103H-2-1: bạn vắng ≥ 5 s, bước hạ dạng một người và làm xong → bé còn lại vẫn có huy hiệu', () => {
    const w = mkCoop(2, { templateId: 'st_role', target: 1, mark: 'light' });
    w.removeSeat(1);
    w.quests[0]!.vals = { solo: 1 };
    w.quests[0]!.progress = 1;
    expect(teamRoles(w)).toEqual(['light']);
    expect(roleBadges(teamRoles(w), team(2), 0).map((b) => b.seat)).toEqual([0, 1]);
  });

  it('AC-103H-2-3: bé rời hẳn → không ô của bé đó, bé còn lại không đổi vai', () => {
    const got = roleBadges(ROLES, team(3, [1]), 2);
    expect(got.map((b) => [b.seat, b.role])).toEqual([[0, 'hold_door'], [2, 'hold_door']]);
  });

  it('AC-103H-2-4 / 2-5: vào giữa ván lấy vai của ghế mình; bé đầu giữ vai đầu; ghế dùng lại tính theo ghế', () => {
    const w = mkCoop(1, { templateId: 'st_role', target: 1, mark: 'hold_door' });
    w.addSeat(seats(2)[1]!);
    expect(roleBadges(teamRoles(w), team(2), 1).map((b) => b.role)).toEqual(['hold_door', 'hold_door']);
    const before = roleBadges(ROLES, team(2), 0);
    expect(before.map((b) => b.role)).toEqual(['hold_door', 'light']);
    expect(roleBadges(ROLES, team(3), 0).slice(0, 2)).toEqual(before);
  });

  it('AC-103H-2-4 · ghế dùng lại: rời hẳn thì mất ô, bé mới vào đúng ghế có ô theo vai của ghế, bạn kia không đổi', () => {
    const w = mkCoop(2, { templateId: 'st_role', target: 1, mark: 'hold_door' });
    w.retireSeat(1);
    expect(roleBadges(ROLES, team(2, [1]), 0).map((b) => [b.seat, b.role])).toEqual([[0, 'hold_door']]);
    w.replaceSeat(1, seats(2)[1]!);
    expect(w.heroes).toHaveLength(2);
    expect(roleBadges(ROLES, team(2), 1).map((b) => [b.seat, b.role, b.me])).toEqual([[0, 'hold_door', false], [1, 'light', true]]);
  });

  it('AC-103H-1-7: thứ tự theo số ghế; ô không mang điểm, hạng hay số liệu ván', () => {
    const got = roleBadges(ROLES, team(3, [], [2, 0, 1]), 0);
    expect(got.map((b) => b.no)).toEqual([0, 1, 2]);
    expect(got.map((b) => b.me)).toEqual([false, false, true]);
    for (const b of got) expect(Object.keys(b).sort()).toEqual(['cls', 'g', 'label', 'me', 'no', 'role', 'seat']);
    expect(Object.values(ROLE_MARKS).map((m) => m.label).join(' ')).not.toMatch(/\d|nhất|thua|MVP|điểm/i);
  });

  it('AC-103H-3-1 / FC-103H-3-3: chỉ đọc — world và Thẻ Đội không đổi, ô không có tên bé', () => {
    const w = mkCoop(2, { templateId: 'st_role', target: 1, mark: 'light' });
    const t = team(2);
    t.heroes[0]!.n = 'Bơ';
    const snap = JSON.stringify([w.netFull(), t]);
    const got = roleBadges(teamRoles(w), t, 0);
    expect(JSON.stringify([w.netFull(), t])).toBe(snap);
    expect(JSON.stringify(got)).not.toContain('Bơ');
  });
});
