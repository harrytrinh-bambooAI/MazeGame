// B-K-251229-317 · nối dữ liệu Lối (engines.json, cờ tal:* / mastery:*) vào WorldOptions.engines.lanes[chỗ]; đếm enemyHit eng:true → ⭐.
import { buildContent, RAW_CONTENT } from '@/content';
import { masteryAfterRun, masteryFlag } from '@/domain/character/mastery';
import { talentFlag } from '@/domain/character/talents';
import { withStars } from './index';
import { engineOptionsFor } from './lanes';
import { addEnemy, engineDamages, idle, mkWorld, strike } from './testkit';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const lane = (id: string) => live.engines.lanes.find((l) => l.id === id)!;
const flags = (...f: string[]) => Object.fromEntries(f.map((x) => [x, true as const]));

describe('nối Lối vào sim (B-317)', () => {
  it('cờ TALENT_LIVE tắt → engines = null (World.engines = null)', () => {
    expect(engineOptionsFor(off, [{ classId: 'guardian', flags: {} }])).toBeNull();
    expect(mkWorld(engineOptionsFor(off, [{ classId: 'guardian', flags: {} }]) ?? undefined).engines).toBeNull();
  });

  it('bật, chưa mua gì: chỗ 0 = T0 của Lối nghề, ⭐ 0 giữ nguyên tham số', () => {
    const o = engineOptionsFor(live, [{ classId: 'guardian', flags: {} }])!;
    expect(o.lanes).toEqual([{ kind: 'stack', params: lane('khien_day_len').tiers[0]!.params }]);
  });

  it('tầng cao nhất đã mua + ⭐ cộng qua withStars', () => {
    const l = lane('set_nhay');
    const f = flags(talentFlag('mage', 'set_nhay.t1'), talentFlag('mage', 'set_nhay.t2'), masteryFlag('mage', 'set_nhay', 2), masteryFlag('mage', 'set_nhay', 3));
    const o = engineOptionsFor(live, [{ classId: 'mage', flags: f }])!;
    expect(o.lanes![0]).toEqual({ kind: 'spread', params: withStars(l.tiers[2]!.params, l.mastery.perStar, 3) });
    expect(o.lanes![0]!.params.jumps).toBe(l.tiers[2]!.params.jumps! + l.mastery.perStar.jumps! * 3);
  });

  it('hai bé khác nghề: mỗi chỗ một Lối', () => {
    const o = engineOptionsFor(live, [{ classId: 'guardian', flags: {} }, { classId: 'mage', flags: {} }])!;
    expect(o.lanes!.map((x) => x?.kind)).toEqual(['stack', 'spread']);
  });

  it('World nhận Lối: LAN của Sét Nhảy phát enemyHit eng:true; ⭐ đổi đếm → sao có trần capPerRun', () => {
    const o = engineOptionsFor(live, [{ classId: 'mage', flags: {} }])!;
    const w = mkWorld(o);
    expect(w.engines).not.toBeNull();
    const a = addEnemy(w, 1, 300, 300);
    addEnemy(w, 2, 330, 300);
    w.drainEvents();
    strike(w, a);
    let count = 0;
    for (let i = 0; i < 30; i++) {
      idle(w);
      count += engineDamages(w).filter((e) => e.seat === 0).length;
    }
    expect(count).toBeGreaterThan(0);
    const l = lane('set_nhay');
    expect(masteryAfterRun(live, 'set_nhay', 1e6, 0)).toBe(Math.min(5, l.mastery.capPerRun));
    expect(masteryAfterRun(live, 'set_nhay', 0, 2)).toBe(2);
  });
});
