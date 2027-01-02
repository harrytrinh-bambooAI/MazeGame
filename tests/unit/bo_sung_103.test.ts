// TC-103-BO-SUNG (K-260101-444): Phép Kích Phép tầng 3 (S-1-1) và các tầng / Lối khác (S-1-2). Đường tung chiêu thật: phím K → `world.step`.
import { describe, expect, it, vi } from 'vitest';
import { buildContent, RAW_CONTENT, type SkillDef } from '@/content';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { content, idle, mkWorld } from '@/sim/engines/testkit';
import { getSkill } from '@/sim/skills';
import { NO_INPUT } from '@/sim/types';

const t4on = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const shield = [...content.skills.values()].find((s) => s.behavior === 'shield')!;
const shot = [...content.skills.values()].find((s) => s.behavior === 'power_shot' && typeof s.params['damageMul'] === 'number')!;
const sk = (key: SkillDef['key']): SkillDef => ({ ...shield, id: `t_${key}`, key, cooldownMs: 5000, manaCost: 0 });
const lane = (t: number, c = content) => laneOfLoadout(c, { id: 'phep_kich_phep', t, s: 0 })!;

/** Bé tự tung K `n` lần; trước mỗi lần mọi chiêu đã hồi, mana đầy. Trả về số chiêu nối bắn sau từng lần. */
function chained(l: ReturnType<typeof lane>, n = 6, keys: SkillDef['key'][] = ['K', 'L']) {
  const w = mkWorld({ lanes: [l] });
  const h = w.heroes[0]!;
  h.skills = Object.fromEntries(keys.map((k) => [k, sk(k)]));
  h.mana = h.maxMana = 1e6;
  w.drainEvents();
  return Array.from({ length: n }, () => {
    h.cooldownUntil = {};
    w.step({ ...NO_INPUT, skill: 'K' });
    const got: string[] = [];
    for (let i = 0; i < 120; i++) {
      got.push(...w.drainEvents().flatMap((e) => (e.type === 'skillCast' ? [e.key] : [])));
      idle(w);
    }
    expect(got[0], 'bé tự tung được K').toBe('K');
    return got.length - 1;
  });
}

describe('TC-103S-1-1 · Kích Phép tầng 3: 6 lần tung liền', () => {
  it('TC-103S-1-1: chỉ lần 2, 4, 6 kích chiêu nối (3 lần); chiêu nối không tự đếm tiếp', () => {
    expect(chained(lane(3))).toEqual([0, 1, 0, 1, 0, 1]);
    // Đủ ba chiêu: vẫn chỉ lần chẵn mới nối (mỗi lượt nối đi tiếp K → L → SPACE như trước), chiêu nối không đẩy bộ đếm.
    expect(chained(lane(3), 6, ['K', 'L', 'SPACE'])).toEqual([0, 2, 0, 2, 0, 2]);
  });

  it('TC-103S-1-1: sát thương chiêu nối vẫn ×2', () => {
    const release = vi.spyOn(getSkill('power_shot'), 'release');
    const w = mkWorld({ lanes: [lane(3)] });
    const h = w.heroes[0]!;
    h.skills = { K: sk('K'), L: { ...shot, key: 'L', cooldownMs: 0, manaCost: 0 } };
    h.mana = h.maxMana = 1e6;
    w.engines!.onCast(w, h, h.skills.K!);
    w.engines!.onCast(w, h, h.skills.K!);
    idle(w);
    expect(release.mock.calls[0]![1].params['damageMul']).toBe((shot.params['damageMul'] as number) * 2);
    release.mockRestore();
  });
});

describe('TC-103S-1-2 · tầng khác và Lối khác không đổi', () => {
  it.each([
    [0, [0, 0, 1, 0, 0, 1]],
    [1, [0, 1, 0, 1, 0, 1]],
    [2, [0, 1, 0, 1, 0, 1]],
    [4, [1, 1, 1, 1, 1, 1]],
  ])('TC-103S-1-2: tầng %i', (t, want) => {
    expect(chained(lane(t, t4on))).toEqual(want);
  });

  it('TC-103S-1-2: ngưỡng của 5 Lối còn lại giữ số trước thẻ 431', () => {
    const got = Object.fromEntries(content.engines.lanes.filter((l) => l.id !== 'phep_kich_phep').map((l) => [l.id, l.tiers.map((t) => [t.params['threshold'] ?? null, t.params['onCast'] ?? null, t.params['onKill'] ?? null])]));
    const stack = (...n: number[]) => n.map((x) => [x, null, null]);
    const none = Array(5).fill([null, null, null]);
    expect(got).toEqual({ khien_day_len: stack(4, 4, 3, 2, 6), set_nhay: none, dau_chong: stack(1, 1, 1, 1, 1), giao_xuyen_nay: none, ha_mot_no_nhieu: Array(5).fill([null, null, 1]) });
  });
});
