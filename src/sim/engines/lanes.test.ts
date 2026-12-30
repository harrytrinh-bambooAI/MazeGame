// B-K-251229-317 · nối dữ liệu Lối (engines.json, cờ tal:* / mastery:*) vào WorldOptions.engines.lanes[chỗ]; đếm enemyHit eng:true → ⭐.
import { buildContent, RAW_CONTENT } from '@/content';
import { masteryAfterRun, masteryFlag } from '@/domain/character/mastery';
import { talentFlag } from '@/domain/character/talents';
import { withStars } from './index';
import { applyMinor, engineLoadoutOf, engineOptionsFor, laneOfLoadout } from './lanes';
import { addEnemy, engineDamages, idle, mkWorld, strike } from './testkit';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const t4off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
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
    // Cờ tầng cũ t1, t2 đọc thành nút 1 (loi1.1 nảy thêm +1) và nút 2 (loi1.2 tầm +0,5, nút LỚN, K-535 B1): cộng vào tham số T2.
    const nodes = [{ param: 'jumps', delta: 1, cap: 1 }, { param: 'range', delta: 0.5, cap: 0.5 }];
    expect(o.lanes![0]).toEqual({ kind: 'spread', params: nodes.reduce((p, e) => applyMinor(p, e), withStars(l.tiers[2]!.params, l.mastery.perStar, 3)) });
    expect(o.lanes![0]!.params.jumps).toBe(l.tiers[2]!.params.jumps! + l.mastery.perStar.jumps! * 3 + 1);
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

describe('t4Live=false: Lối dùng tối đa T3 (B-K-251229-332)', () => {
  const l = lane('set_nhay');
  const t4flags = flags(...[1, 2, 3, 4].map((t) => talentFlag('mage', `set_nhay.t${t}`)));
  it('engineLoadoutOf / engineOptionsFor: save cũ có cờ T4 vẫn chỉ chạy tham số T3', () => {
    // Cây vòng tròn (L5): T4 khoá tới 0.9.7 nên tầng thật không quá T3 dù cờ cũ có t4 và t4Live bật.
    expect(engineLoadoutOf(live, 'mage', t4flags)!.t).toBe(3);
    const e = engineLoadoutOf(t4off, 'mage', t4flags)!;
    // cờ t1..t3 = cả chuỗi 3 nút Lối Sét: jumps +1, range +0,5 và +1,0 (K-535 B1)
    const chain = [{ param: 'jumps', delta: 1, cap: 1 }, { param: 'range', delta: 0.5, cap: 0.5 }, { param: 'range', delta: 1, cap: 1 }];
    const want = chain.reduce((p, x) => applyMinor(p, x), l.tiers[3]!.params);
    expect([e.t, e.params]).toEqual([3, want]);
    expect(engineOptionsFor(t4off, [{ classId: 'mage', flags: t4flags }])!.lanes![0]!.params).toEqual(want);
  });
  it('host laneOfLoadout kẹp tầng ≤ 3 khi khách gửi t=4; t4Live bật thì giữ T4', () => {
    expect(laneOfLoadout(live, { id: 'set_nhay', t: 4, s: 0 })!.params).toEqual(l.tiers[4]!.params);
    expect(laneOfLoadout(t4off, { id: 'set_nhay', t: 4, s: 0 })!.params).toEqual(l.tiers[3]!.params);
    expect(laneOfLoadout(t4off, { id: 'set_nhay', t: 2, s: 0 })!.params).toEqual(l.tiers[2]!.params);
  });
});
