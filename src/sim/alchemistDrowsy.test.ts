// AC-097-2-3 / 7-3 (US-097-DUOC-SI v1.12): 💤 đi theo trạng thái chậm THẬT. Quái chậm vì đứng trong VÙNG ngủ gật (Bong Bóng Ngủ Gật dạng b, Vạc Bong Bóng Lớn 3 dạng) cũng hiện; ra khỏi vùng thì tắt. Chủ phòng và máy khách.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { buildWorld, type Scenario } from '@/sim/golden/scenarios';
import { getSkill } from '@/sim/skills';
import { emptyFrame, mergeSnap, NetMirror } from '@/sim/netSnapshot';

const content = getContent();
const SC: Scenario = { id: 'zzz', level: 'gen:forest:net1', cls: 'guardian', seed: 'n1', mode: 'bot', ticks: 10, heroLevel: 10, mazeLevel: 10 };
const wire = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const all = [...content.classKit.skills, ...content.classKit.weaponSkills, ...content.talents.trees.flatMap((t) => t.branches.flatMap((b) => b.nodes.flatMap((n) => (n.skill ? [n.skill] : []))))] as SkillDef[];
const skill = (id: string) => all.find((s) => s.id === id)!;
const enemyRecs = (d: unknown) => (d as { e?: Record<string, Record<string, unknown>> }).e ?? {};

function setup(id: string) {
  const host = buildWorld(SC, 3);
  const mirror = buildWorld(SC, 3);
  mirror.viewSeat = 1;
  const nm = new NetMirror(mirror);
  let frame = mergeSnap(emptyFrame(), wire(host.netFull()) as never);
  host.netSnapshot();
  host.netTap = true;
  const sk = skill(id);
  getSkill(sk.behavior).release(host, sk, host.heroes[0]!);
  const z = host.slowZones[host.slowZones.length - 1]!;
  const e = host.enemies[0]!;
  const put = (dx: number) => (e.pos = { x: z.x + dx, y: z.y });
  const sync = () => {
    const d = host.netSnapshot();
    frame = mergeSnap(frame, wire(d) as never);
    nm.apply(frame, null, 0, frame.t);
    return enemyRecs(d)[e.uid];
  };
  return { host, mirror, z, e, put, sync, guest: () => mirror.drowsyUntil(mirror.enemies[0]!) };
}

describe('💤 theo vùng ngủ gật', () => {
  for (const id of ['kit_alchemist_doc_10_cauldron', 'kit_alchemist_doc_40', 'kit_alchemist_doc_40_cauldron', 'kit_alchemist_doc_40_bubbler']) {
    it(`${id}: trong vùng hiện, ra khỏi vùng / vùng tắt thì tắt (chủ phòng + khách)`, () => {
      const t = setup(id);
      t.put(0);
      expect(t.host.drowsyUntil(t.e)).toBe(t.z.until);
      expect(t.e.slowUntil).toBe(0); // chỉ để vẽ: không đổi tốc độ (vùng đã làm chậm qua slowAt)
      t.sync();
      expect(t.guest()).toBeCloseTo(t.z.until, 1);
      t.put(t.z.r + 8);
      expect(t.host.drowsyUntil(t.e)).toBe(0);
      expect(t.sync()?.['su']).toBe(0);
      expect(t.guest()).toBe(0);
      t.put(0);
      t.sync();
      t.host.time = t.z.until;
      expect(t.host.drowsyUntil(t.e)).toBe(0);
      t.sync();
      expect(t.guest()).toBe(0);
    });
  }

  it('vùng chậm nghề cũ, Màn Đêm Sát Thủ, Vạc Độc / Phước Hồng, Vạc nổ (không chậm): không 💤', () => {
    for (const id of ['kit_mage_bang_20_scepter', 'kit_ranger_thucvat_20_gun', 'kit_assassin_am_40_claw', 'tal_alchemist_loi1_f0', 'tal_alchemist_loi1_f1', 'kit_alchemist_doc_20_cauldron']) {
      const t = setup(id);
      t.put(0);
      expect(t.host.drowsyUntil(t.e), id).toBe(0);
      expect(t.sync()?.['su'], id).toBeUndefined();
      expect(t.guest(), id).toBe(0);
    }
  });

  // K-251231-744 U3
  it('quái đã chết trong vùng ngủ gật: không còn 💤, ảnh mạng không gửi hạn', () => {
    const t = setup('kit_alchemist_doc_10_cauldron');
    t.put(0);
    t.sync();
    t.e.hp = 0;
    t.e.state = 'dead';
    expect(t.e.alive).toBe(false);
    expect(t.host.drowsyUntil(t.e)).toBe(0);
    expect(t.sync()?.['su']).toBe(0); // gỡ một lần cho máy khách
    expect(t.sync()?.['su']).toBeUndefined();
    const full = wire(t.host.netFull());
    expect('su' in (enemyRecs(full)[t.e.uid] ?? {})).toBe(false);
  });

  it('boss trong vùng: ảnh boss không mang 💤', () => {
    const host = buildWorld({ ...SC, level: 'boss:forest' }, 3);
    const sk = skill('kit_alchemist_doc_10_cauldron');
    getSkill(sk.behavior).release(host, sk, host.heroes[0]!);
    const b = host.boss!;
    const z = host.slowZones[0]!;
    b.pos = { x: z.x, y: z.y };
    const full = wire(host.netFull()) as unknown as { b?: Record<string, unknown>; e?: Record<string, Record<string, unknown>> };
    expect(JSON.stringify(full.b ?? {})).not.toContain('"su"');
    for (const r of Object.values(full.e ?? {})) expect('su' in r).toBe(false);
  });
});
