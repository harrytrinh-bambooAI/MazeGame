// K-251231-729 · AC-097G-3-9 (US v1.05, PD-689): chiêu do CHUỖI thả lên boss là sát thương chiêu (không `engine: true`, ngoài trần, không nạp thanh vỡ giáp); đúng mana / hồi chiêu; độ sâu ≤ 4.
import { buildContent, RAW_CONTENT, type SkillDef } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '../resolveLevel';
import { getSkill } from '../skills';
import { World } from '../world';
import { ENGINE_CAP } from './index';
import { engineOptionsFor, laneOfLoadout } from './lanes';
import { addEnemy, idle } from './testkit';

const content = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const armor = engineOptionsFor(content, [{ classId: 'guardian', flags: {} }])!.armor!;
const slam = [...content.skills.values()].find((s) => s.behavior === 'slam')!;
const shield = [...content.skills.values()].find((s) => s.behavior === 'shield')!;
const M = 10_000;

const HA = 'ha_mot_no_nhieu'; // hạ 1 quái → thả chiêu vào boss
const PKP = 'phep_kich_phep'; // tự tung đủ `threshold` lần → thả chiêu kế
const CASES = [HA, PKP].flatMap((id) => [0, 3].map((t) => [id, t] as const));

/** Boss thật (rừng cấp 10) máu 10 000, Giáp bật, Lối CHUỖI thật ở tầng `t`; bé đứng sau lưng boss. */
function setup(id: string, t: number) {
  const lane = laneOfLoadout(content, { id, t, s: 0 })!;
  const level = resolveLevel(content, 'boss:forest', 10, undefined, 1).level;
  const w = new World(level, content, { seed: 'k729', engines: { lanes: [lane], armor }, heroStats: referenceHeroStats(content, 'guardian', 10, undefined, undefined, true) });
  const b = w.boss!;
  b.set('idle', 0);
  b.hp = b.maxHp = M;
  w.enemies.length = 0;
  w.tick = 600;
  const h = w.heroes[0]!;
  h.pos = { x: b.pos.x - b.facing.x * 60, y: b.pos.y - b.facing.y * 60 };
  h.mana = h.maxMana = 1000;
  h.manaRegenBase = 0;
  const mul = lane.params.bossBurstMul ?? lane.params.burstMul ?? 1; // setup có Giáp và boss đã thức
  // Chiêu đích đủ to để vượt trần 400 (≈ 1 000 trước giáp) sau `burstMul` của tầng.
  const big: SkillDef = { ...slam, id: 't_big', manaCost: 40, cooldownMs: 8000, params: { radius: 300, damageMul: 1000 / (h.atk * mul) } };
  const src: SkillDef = { ...shield, id: 't_src', key: 'K', manaCost: 0, cooldownMs: 0 };
  h.skills = id === HA ? { K: { ...big, key: 'K' } } : { K: src, L: { ...big, key: 'L' } };
  const slot = id === HA ? ('K' as const) : ('L' as const);
  /** Kích chuỗi một lần: hạ quái phụ cạnh boss, hoặc tự tung đủ `threshold` lần. */
  const kick = (srcReady = false) => {
    if (id === HA) {
      const e = addEnemy(w, 801, b.pos.x + 60, b.pos.y, 1);
      w.hitEnemy(e, 999, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat: 0 });
    } else {
      if (!srcReady) h.cooldownUntil.K = w.time + 1e9; // như tryCast đã đặt cho ô nguồn
      for (let i = 0; i < (lane.params.threshold ?? 1); i++) w.engines!.onCast(w, h, h.skills.K!);
    }
    idle(w, 3);
  };
  return { w, b, h, lane, mul, slot, big: h.skills[slot]!, kick };
}
const casts = (w: World) => w.drainEvents().filter((e) => e.type === 'skillCast') as { key: string }[];

describe('CHUỖI lên boss là sát thương chiêu (AC-097G-3-9, PD-689)', () => {
  it.each(CASES)('%s T%i: boss mất đủ số của chiêu × burstMul (> trần), không engine, không trần, không thanh, không vỡ giáp; trừ mana + hồi chiêu', (id, t) => {
    const ref = setup(id, t);
    idle(ref.w, 3);
    const refHp = ref.b.hp;
    getSkill(ref.big.behavior).release(ref.w, { ...ref.big, params: { ...ref.big.params, damageMul: Number(ref.big.params.damageMul) * ref.mul } }, ref.h);
    const want = refHp - ref.b.hp;
    expect(want).toBeGreaterThan(Math.floor(M * armor.capPctBoss));

    const { w, b, h, slot, big, kick } = setup(id, t);
    h.setFacing(-b.facing.x, -b.facing.y); // quay lưng: (a) chuỗi phải tự nhắm boss
    if (id === PKP) h.setFacing(b.facing.x, b.facing.y);
    const engine = vi.spyOn(w.engines!, 'damage');
    const engineDamage = vi.spyOn(b, 'engineDamage');
    w.drainEvents();
    const mana = h.mana;
    const t0 = w.time;
    kick();
    const ev = w.drainEvents();
    expect(ev.filter((e) => e.type === 'skillCast').map((e) => (e as { key: string }).key)).toEqual([slot]);
    expect(M - b.hp).toBe(want);
    expect(engine).not.toHaveBeenCalled();
    expect(engineDamage).not.toHaveBeenCalled();
    expect(w.engines!.armor!.barOf(b.uid)).toBe(0);
    expect(w.engines!.armor!.size()).toBe(0); // cửa sổ trần cũng không bị đụng
    expect(ev.filter((e) => e.type === 'armorBreak')).toHaveLength(0);
    expect(mana - h.mana).toBeCloseTo(h.skillCost(big), 0); // hồi mana vài nhịp < 0,5
    expect(h.cooldownUntil[slot]).toBeGreaterThanOrEqual(t0 + h.skillCooldown(big));
    if (id === HA) {
      const d = Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y);
      expect(h.facing.x * (b.pos.x - h.pos.x) + h.facing.y * (b.pos.y - h.pos.y)).toBeCloseTo(d, 0);
    }
  });

  it.each(CASES)('%s T%i: thiếu mana → không thả, không trừ gì, boss không mất máu', (id, t) => {
    const { w, b, h, slot, big, kick } = setup(id, t);
    h.mana = h.skillCost(big) - 1;
    w.drainEvents();
    kick();
    expect(casts(w)).toEqual([]);
    expect(h.mana).toBeCloseTo(h.skillCost(big) - 1, 0);
    expect(h.cooldownUntil[slot] ?? 0).toBe(0);
    expect(b.hp).toBe(M);
  });

  it.each(CASES)('%s T%i: chiêu đích đang hồi → không thả, không đặt lại hồi, mana giữ nguyên', (id, t) => {
    const { w, b, h, slot, kick } = setup(id, t);
    const until = w.time + 60_000;
    h.cooldownUntil[slot] = until;
    w.drainEvents();
    kick();
    expect(casts(w)).toEqual([]);
    expect(h.cooldownUntil[slot]).toBe(until);
    expect(h.mana).toBe(1000); // đầy sẵn: hồi mana không cộng thêm
    expect(b.hp).toBe(M);
  });

  it.each(CASES)('%s T%i: hồi 0 + mana đủ, một lần kích, 60 giây → độ sâu không quá maxDepth = 4', (id, t) => {
    const { w, b, h, slot, big, kick } = setup(id, t);
    b.hp = b.maxHp = 1e9;
    h.hp = h.maxHp = 1e9;
    h.mana = h.maxMana = 1e9;
    h.skills[slot] = { ...big, cooldownMs: 0 };
    const q = vi.spyOn(w.engines!, 'enqueue');
    kick(true); // mọi ô hết hồi: vòng K ↔ L chỉ dừng nhờ độ sâu
    idle(w, 3600);
    const depths = q.mock.calls.map(([act]) => act).filter((a) => a.kind === 'chain').map((a) => a.depth);
    // Hàng đợi từ chối độ sâu > 4: mọi độ sâu đã chạy ≤ 4; Lối tự tung đi đủ 0..4 rồi dừng, Lối hạ quái chỉ một lượt.
    expect(ENGINE_CAP.maxDepth).toBe(4);
    expect(depths).toEqual(id === HA ? [0] : [0, 1, 2, 3, 4, 5]);
    expect(w.engines!.stats.dropped).toBe(id === HA ? 0 : 1);
    expect(w.engines!.queues[0] ?? []).toEqual([]);
    expect(casts(w)).toHaveLength(id === HA ? 1 : ENGINE_CAP.maxDepth + 1);
  });
});

describe('bossBurstMul (PD-699, AC-103T-1-1)', () => {
  it.each(['phep_kich_phep.t3', 'phep_kich_phep.t4'])('%s có bossBurstMul 1,4, burstMul giữ 2', (tierId) => {
    const lane = laneOfLoadout(content, { id: PKP, t: Number(tierId.slice(-1)), s: 0 })!;
    expect(lane.params).toMatchObject({ burstMul: 2, bossBurstMul: 1.4 });
  });

  it.each([
    ['boss thức + Giáp', true, false, 1.4],
    ['boss còn ngủ', true, true, 2],
    ['không Giáp (t4Live tắt)', false, false, 2],
  ] as const)('%s → hệ số chiêu chuỗi đúng', (_n, withArmor, dormant, want) => {
    const { w, b, h, kick } = setup(PKP, 3);
    if (!withArmor) (w.engines as unknown as { armor?: unknown }).armor = undefined;
    if (dormant) Object.defineProperty(b, 'state', { get: () => 'dormant', set: () => {} });
    const dm = Number(h.skills.L!.params.damageMul);
    const spy = vi.spyOn(getSkill(h.skills.L!.behavior), 'release').mockImplementation(() => {});
    kick();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(Number(spy.mock.calls[0]![1].params.damageMul) / dm).toBeCloseTo(want);
    spy.mockRestore();
  });
});
