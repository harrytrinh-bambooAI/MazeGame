// US-093-4a · AC-E2-5-1, 5-2, 5-3, 5-7 (dữ liệu 12 quest Thử Luyện; PD-570 tên boss, PD-582 EXP / vàng).
import { getContent } from '@/content';
import { expToNext } from '@/domain/character/progression';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'];
const MILESTONES = [10, 20, 30, 40];
const BOSS: Record<number, { name: string; region: string; icon: string }> = {
  10: { name: 'Hổ Vuốt Thép', region: 'forest', icon: '🐅⚔' },
  20: { name: 'Bọ Cạp Pha Lê', region: 'crystal_mine', icon: '🦂💎' },
  30: { name: 'Rắn Độc Sương', region: 'mist_swamp', icon: '🐍☠' },
  40: { name: 'Nhện Máy Bánh Răng', region: 'gear_citadel', icon: '🕷⚙' },
};
const quest = (c: string, m: number) => content.talentQuests.find((q) => q.id === `TL-${c}-${m}`)!;
const all = CLASSES.flatMap((c) => MILESTONES.map((m) => quest(c, m)));

describe('talentQuests.json · 4a', () => {
  it('AC-E2-5-1 · 12 quest có đúng 1 bước elite và nó là bước cuối (mọi bước khác nằm trong chuỗi after tới nó)', () => {
    expect(all).toHaveLength(12);
    for (const q of all) {
      expect(q, q.id).toBeTruthy();
      expect(q.stages.filter((s) => s.type === 'elite'), q.id).toHaveLength(1);
      const last = q.stages.length - 1;
      expect(q.stages[last]!.type, q.id).toBe('elite');
      const seen = new Set<number>();
      const walk = (i: number) => {
        if (seen.has(i)) return;
        seen.add(i);
        for (const a of q.stages[i]!.after ?? []) walk(a);
      };
      walk(last);
      expect(seen.size, `${q.id} chuỗi after`).toBe(q.stages.length);
    }
  });

  it('AC-E2-5-2 · mốc 30: mist_swamp, hết "Giữ cổng một mình", có ≥ 1 defeat trước elite', () => {
    for (const c of CLASSES) {
      const q = quest(c, 30);
      expect(q.region).toBe('mist_swamp');
      expect(JSON.stringify(q)).not.toContain('Giữ cổng một mình');
      const elite = q.stages.findIndex((s) => s.type === 'elite');
      expect(q.stages.slice(0, elite).filter((s) => s.type === 'defeat').length).toBeGreaterThanOrEqual(1);
      expect(q.stages[elite]!.bossName).toBeTruthy();
    }
  });

  it('AC-E2-5-3 · tên boss đúng PD-570 ở cả 3 nghề, ≤ 4 từ, không trùng quái / vùng, vùng đúng', () => {
    const names = new Set<string>();
    for (const c of CLASSES)
      for (const m of MILESTONES) {
        const q = quest(c, m);
        const e = q.stages.find((s) => s.type === 'elite')!;
        expect(e.bossName, q.id).toBe(BOSS[m]!.name);
        expect(e.bossIcon, q.id).toBe(BOSS[m]!.icon);
        expect(q.region, q.id).toBe(BOSS[m]!.region);
        expect(e.bossName!.split(/\s+/).length).toBeLessThanOrEqual(4);
        expect(q.steps.at(-1), q.id).toContain(BOSS[m]!.name);
        expect(q.steps.join('|'), q.id).not.toContain('Hạ tinh anh');
        names.add(e.bossName!);
      }
    const taken = [...content.enemies.values()].map((e) => e.name).concat([...content.regionById.values()].map((r) => r.name));
    for (const n of names) expect(taken, n).not.toContain(n);
  });

  it('AC-E2-5-7 · exp = thưởng hợp đồng Trung bình cùng cấp, vàng = 50 % exp (sai ≤ 10 %)', () => {
    const r = content.quests.reward;
    const med = content.quests.difficulties.find((d) => d.id === 'medium')!;
    const floor10 = (v: number) => Math.floor(v / 10) * 10;
    for (const q of all) {
      const exp = Math.round(r.expShare * floor10(r.expRate * expToNext(content.progression, q.minLevel) * med.rewardMul));
      expect(q.exp, q.id).toBeGreaterThan(0);
      expect(q.gold, q.id).toBeGreaterThan(0);
      expect(Math.abs(q.exp - exp) / exp, `${q.id} exp`).toBeLessThanOrEqual(0.1);
      expect(Math.abs(q.gold - q.exp * 0.5) / (q.exp * 0.5), `${q.id} gold`).toBeLessThanOrEqual(0.1);
    }
  });
});
