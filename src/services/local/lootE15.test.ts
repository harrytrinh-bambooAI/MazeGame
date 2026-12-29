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
});
