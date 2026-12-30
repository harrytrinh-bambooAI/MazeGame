// PROBE Jennie K-251230-432 (không commit): AC-E1-5-13 / 5-15 phần ngoài test của Hank.
import { getContent, type Content } from '@/content';
import { LootSchema } from '@/content/schemas';
import lootJson from '@/content/data/loot.json';
import { newRequestId } from '@/core/ids';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const base = getContent();
const mk = (patch: Partial<Content['loot']>): Content => ({ ...base, loot: { ...base.loot, ...patch } });
const off = mk({ lootLive: false });
const on = mk({ lootLive: true });
async function setup(content: Content) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' });
  await svc.openCharacter(c.id);
  return { svc, id: c.id };
}
type Res = { exp: number; gold: number; stacks: { key: string; qty: number }[] };
const claim = async (s: { svc: LocalGameService; id: string }, source: object) => {
  const r = await s.svc.dispatch<Res>({ type: 'reward.claim', charId: s.id, requestId: newRequestId(), source } as never);
  if (!r.ok) throw new Error(r.error.message);
  return r.value;
};
describe('PROBE 5-13/5-15', () => {
  it('5-13 EXP boss: cờ tắt = công thức 0.9.2 cứng; hệ số trong loot.json; bốn độ khó × vài cấp', async () => {
    const bosses = base.regions.filter((r) => r.levelRange && r.bossId);
    const so = await setup(off), sn = await setup(on);
    const b = base.loot.boss;
    let n = 0, bad = 0;
    for (const r of bosses) for (const d of ['easy', 'medium', 'hard', 'very_hard']) for (const lv of [r.levelRange![0], Math.round((r.levelRange![0] + r.levelRange![1]) / 2), r.levelRange![1]]) {
      const src = { kind: 'boss', key: `boss:${r.id}:${d}:${lv}`, bossId: r.bossId, regionId: r.id, level: lv, difficulty: d };
      const a = await claim(so, src), c = await claim(sn, src);
      const bd = base.quests.difficulties.find((x) => x.id === d);
      const old = Math.round((b.exp.base + b.exp.perLevel * (lv - 1)) * (bd?.rewardMul ?? 1));
      n++;
      if (a.exp !== old || c.exp !== Math.round(old * base.loot.live!.bossExpMultiplier)) { bad++; console.log('LECH', r.id, d, lv, old, a.exp, c.exp); }
    }
    console.log(`5-13: ${n} ca boss (vùng×4 độ khó×3 cấp): lệch ${bad}; hệ số loot.json=${base.loot.live!.bossExpMultiplier}`);
    expect(n).toBeGreaterThan(12); expect(bad).toBe(0);
  }, 180_000);
  it('5-13 nguồn khác không đổi EXP (quái, tinh anh, rương, kho báu)', async () => {
    const so = await setup(off), sn = await setup(on);
    const en = [...base.enemies.values()];
    const reg = base.regions.find((r) => r.levelRange)!;
    const srcs: object[] = [];
    for (let i = 0; i < 60; i++) { const e = en[i % en.length]!; srcs.push({ kind: 'enemy', key: `run:x:${i}`, enemyId: e.id, level: 1 + (i % 50), elite: i % 3 === 0 }); }
    srcs.push({ kind: 'chest', key: 'c1', regionId: reg.id, level: 10 }, { kind: 'chest', key: 'c2', regionId: reg.id, level: 10, tier: 'treasure' });
    let diff = 0;
    for (const s of srcs) { const a = await claim(so, s), b = await claim(sn, s); if (a.exp !== b.exp) diff++; }
    console.log(`5-13: ${srcs.length} nguồn quái/tinh anh/rương/kho báu, EXP cờ tắt ≠ bật: ${diff}`);
    expect(diff).toBe(0);
  }, 120_000);
  it('5-13/5-15 zod: thiếu khoá / hệ số ≤ 0 → tải loot.json thất bại', () => {
    const ok = LootSchema.safeParse(lootJson); console.log('loot.json hợp lệ:', ok.success);
    expect(ok.success).toBe(true);
    const mut = (f: (l: any) => void) => { const l = JSON.parse(JSON.stringify(lootJson)); f(l); return LootSchema.safeParse(l); };
    const cases: [string, boolean][] = [
      ['thiếu bossExpMultiplier', mut((l) => delete l.live.bossExpMultiplier).success],
      ['bossExpMultiplier = 0', mut((l) => (l.live.bossExpMultiplier = 0)).success],
      ['bossExpMultiplier = -1', mut((l) => (l.live.bossExpMultiplier = -1)).success],
      ['thiếu bossShardBonus', mut((l) => delete l.live.bossShardBonus).success],
      ['bossShardBonus = -1', mut((l) => (l.live.bossShardBonus = -1)).success],
      ['bossShardBonus = 1.5', mut((l) => (l.live.bossShardBonus = 1.5)).success],
    ];
    for (const [n, s] of cases) console.log(`zod ${n}: ${s ? 'CHẤP NHẬN (sai)' : 'từ chối (đúng)'}`);
    for (const [, s] of cases) expect(s).toBe(false);
  });
  it('5-15 mảnh +1 mọi vùng; huy hiệu + lõi không đổi; cờ tắt = 0.9.2', async () => {
    const bosses = base.regions.filter((r) => r.levelRange && r.bossId && base.materialsByRegion.get(r.id));
    const so = await setup(off), sn = await setup(on);
    const b = base.loot.boss;
    let lines = 0;
    for (const r of bosses) {
      const m = base.materialsByRegion.get(r.id)!;
      const extra = b.shardsPerRegion * Math.max(0, r.index - 1);
      let offOk = 0, onOk = 0, badge = 0, coreEq = 0, coreOff = 0, coreOn = 0; const N = 300;
      for (let i = 0; i < N; i++) {
        const src = { kind: 'boss', key: `boss:${r.id}:p${i}`, bossId: r.bossId, regionId: r.id, level: r.levelRange![0], difficulty: 'medium' };
        const a = await claim(so, src), c = await claim(sn, src);
        const q = (s: Res, id: string) => s.stacks.find((x) => x.key === `mat:${id}`)?.qty ?? 0;
        const sa = q(a, m.shard.id), sc = q(c, m.shard.id);
        if (sa >= b.shards[0] + extra && sa <= b.shards[1] + extra) offOk++;
        if (sc >= b.shards[0] + extra + 1 && sc <= b.shards[1] + extra + 1) onOk++;
        if (q(a, m.badge.id) === b.badges && q(c, m.badge.id) === b.badges) badge++;
        coreOff += q(a, m.core.id); coreOn += q(c, m.core.id); if (q(a, m.core.id) === q(c, m.core.id)) coreEq++;
      }
      console.log(`5-15 ${r.id} (index ${r.index}): tắt trong dải 0.9.2 ${offOk}/${N} · bật trong dải+1 ${onOk}/${N} · huy hiệu = ${b.badges}: ${badge}/${N} · lõi tắt ${coreOff} bật ${coreOn} (cùng lượt ${coreEq}/${N})`);
      expect(offOk).toBe(N); expect(onOk).toBe(N); expect(badge).toBe(N);
      lines++;
    }
    expect(lines).toBeGreaterThan(1);
  }, 240_000);
});
