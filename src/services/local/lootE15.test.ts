// K-251230-414 · E1-5 US-093-8: vàng ×1,5, trần trang sách / màn qua reward.claim (DEVREADY-093-D1 §5).
import { getContent, type Content } from '@/content';
import shopJson from '@/content/data/shop.json';
import { newRequestId } from '@/core/ids';
import { hashSeed } from '@/core/rng';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const base = getContent();
const mk = (patch: Partial<Content['loot']>, livePatch?: object): Content => ({ ...base, loot: { ...base.loot, ...patch, ...(livePatch ? { live: { ...base.loot.live!, ...livePatch } } : {}) } });
const off = mk({ lootLive: false });
const on = mk({ lootLive: true });
const PAGE = 'page:skill';

describe('E1-5 · reward.claim (vàng, trần sách / màn, khoá shop, enemies.json)', () => {
  async function setup(content: Content) {
    const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
    await svc.init();
    const c = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' });
    await svc.openCharacter(c.id);
    return { svc, id: c.id };
  }
  const enemies = [...base.enemies.values()].filter((e) => e.role !== 'elite');
  const claim = (charId: string, key: string, enemyId: string, level: number) => ({ type: 'reward.claim', charId, requestId: newRequestId(), source: { kind: 'enemy', key, enemyId, level } });

  it('AC-E1-5-8 kỳ vọng vàng mới / cũ ∈ [1,45; 1,55], ≤ 1,6; shop không đổi', async () => {
    const sum = async (content: Content) => {
      const { svc, id } = await setup(content);
      let g = 0;
      for (let i = 0; i < 8000; i++) {
        const e = enemies[i % enemies.length]!;
        const r = await svc.dispatch<{ gold: number }>(claim(id, `run:g:${i}`, e.id, 1 + (i % 50)));
        if (!r.ok) throw new Error(r.error.message);
        g += r.value.gold;
      }
      return g;
    };
    const a = await sum(off), b = await sum(on);
    console.log(`AC-8 vàng 8000 quái: cũ ${a} · mới ${b} · tỉ lệ ${(b / a).toFixed(3)}`);
    expect(b / a).toBeGreaterThanOrEqual(1.45); expect(b / a).toBeLessThanOrEqual(1.55);
    expect(hashSeed(JSON.stringify(shopJson)).join('.')).toBe('4242012.3048400828.3098933136.126243227');
  }, 180_000);

  it('AC-E1-5-5 ≤ 2 trang quái / màn trong 1 000 màn (xác suất ép 1 để đo trần)', async () => {
    const { svc, id } = await setup(mk({ lootLive: true }, { page: { enemy: 1, elite: 1, bossFirst: 1, bossRepeat: 0, maxPerRun: 2 } }));
    let worst = 0, total = 0;
    for (let run = 0; run < 1000; run++) {
      let pages = 0;
      for (let k = 0; k < 4; k++) {
        const e = enemies[(run + k) % enemies.length]!;
        const r = await svc.dispatch<{ stacks: { key: string; qty: number }[] }>(claim(id, `run:r${run}:${k}`, e.id, 5));
        if (!r.ok) throw new Error(r.error.message);
        pages += r.value.stacks.filter((s) => s.key === PAGE).reduce((a, s) => a + s.qty, 0);
      }
      worst = Math.max(worst, pages);
      total += pages;
    }
    console.log(`AC-5: tối đa ${worst} trang / màn, tổng ${total} (4 quái × 1000 màn, xác suất 1)`);
    expect(worst).toBe(2);
  }, 120_000);

  it('AC-E1-5-13 EXP boss ×1,5 (cờ bật) / giống 0.9.2 (cờ tắt); AC-E1-5-15 mảnh +1, huy hiệu không đổi', async () => {
    const bosses = base.regions.filter((r) => r.levelRange && r.bossId);
    const diffs = ['medium', 'hard', 'very_hard'];
    const one = async (content: Content, key: string, r: (typeof bosses)[number], lv: number, difficulty: string) => {
      const { svc, id } = await setup(content);
      const res = await svc.dispatch<{ exp: number; stacks: { key: string; qty: number }[] }>({ type: 'reward.claim', charId: id, requestId: newRequestId(), source: { kind: 'boss', key, bossId: r.bossId, regionId: r.id, level: lv, difficulty } });
      if (!res.ok) throw new Error(res.error.message);
      return res.value;
    };
    const mult = base.loot.live!.bossExpMultiplier;
    expect(mult).toBe(1.5);
    let n = 0;
    for (const r of bosses.slice(0, 3)) for (const d of diffs) for (const lv of [r.levelRange![0], r.levelRange![1]]) {
      const a = await one(off, `boss:${r.id}:${d}:${lv}`, r, lv, d), b = await one(on, `boss:${r.id}:${d}:${lv}`, r, lv, d);
      console.log(`AC-13 ${r.id} ${d} L${lv}: EXP cũ ${a.exp} · mới ${b.exp}`);
      expect(b.exp).toBe(Math.round(a.exp * mult));
      n++;
    }
    expect(n).toBeGreaterThan(6);
    // AC-15: 1 000 lần, cờ tắt / bật cùng khoá rng nên mảnh chênh đúng +1, huy hiệu giữ nguyên.
    const r0 = bosses[0]!;
    const mats = base.materialsByRegion.get(r0.id)!;
    const qty = (s: { key: string; qty: number }[], k: string) => s.find((x) => x.key === k)?.qty ?? 0;
    const sOff = await setup(off), sOn = await setup(on);
    const bt = base.loot.boss, extra = bt.shardsPerRegion * Math.max(0, r0.index - 1);
    const [lo, hi] = [bt.shards[0] + extra, bt.shards[1] + extra];
    let inOff = 0, inOn = 0, badgeOk = 0, sumOff = 0, sumOn = 0;
    for (let i = 0; i < 1000; i++) {
      const src = { kind: 'boss', key: `boss:${r0.id}:${i}`, bossId: r0.bossId, regionId: r0.id, level: r0.levelRange![0], difficulty: 'medium' };
      const x = await sOff.svc.dispatch<{ stacks: { key: string; qty: number }[] }>({ type: 'reward.claim', charId: sOff.id, requestId: newRequestId(), source: src });
      const y = await sOn.svc.dispatch<{ stacks: { key: string; qty: number }[] }>({ type: 'reward.claim', charId: sOn.id, requestId: newRequestId(), source: src });
      if (!x.ok || !y.ok) throw new Error('claim lỗi');
      const sk = `mat:${mats.shard.id}`, bk = `mat:${mats.badge.id}`;
      const so = qty(x.value.stacks, sk), sn = qty(y.value.stacks, sk);
      sumOff += so; sumOn += sn;
      if (so >= lo && so <= hi) inOff++;
      if (sn >= lo + 1 && sn <= hi + 1) inOn++;
      if (qty(x.value.stacks, bk) === bt.badges && qty(y.value.stacks, bk) === bt.badges) badgeOk++;
    }
    console.log(`AC-15 ${r0.id}: mảnh cũ TB ${sumOff / 1000} ∈[${lo},${hi}] · mới TB ${sumOn / 1000} ∈[${lo + 1},${hi + 1}] · huy hiệu ${badgeOk}/1000`);
    expect(inOff).toBe(1000);
    expect(inOn).toBe(1000);
    expect(badgeOk).toBe(1000);
    expect(Math.abs(sumOn - sumOff - 1000)).toBeLessThan(150); // chênh TB ≈ +1 (hạt rng khác nhau giữa hai dịch vụ)
  }, 180_000);
});
