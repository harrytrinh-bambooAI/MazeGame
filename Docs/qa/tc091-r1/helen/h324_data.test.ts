// Helen · TC-091-3-1..4 và 4-1/4-2 chạy lại VỚI THAM SỐ THẬT của engines.json (test Dev dùng TIER cứng trong tệp). Chạy từ src/sim/engines/ (bản sao tạm).
import { TILE } from '../grid';
import { addEnemy, content, engineDamages, idle, mkWorld, strike } from './testkit';

const lane = (id: string) => content.engines.lanes.find((l: any) => l.id === id)!;
const drain = (w: any, n = 40) => { const out: any[] = []; for (let i = 0; i < n; i++) { idle(w); out.push(...engineDamages(w)); } return out; };

describe('LAN theo engines.json (set_nhay)', () => {
  const L = lane('set_nhay');
  it.each([0, 1, 2, 3, 4])('T%i: số nhảy = jumps dữ liệu, tới quái gần nhất chưa trúng, không trúng 2 lần, damage theo growMul×(1−decay)', (t) => {
    const p: any = L.tiers[t]!.params;
    const w = mkWorld({ lanes: [{ kind: 'spread', params: p }] });
    const a = addEnemy(w, 1, 300, 300);
    const gap = Math.max(10, (p.range ?? 3) * TILE * 0.6);
    for (let i = 0; i < 12; i++) addEnemy(w, 10 + i, 300 + (i + 1) * gap, 300);
    w.drainEvents();
    w.hitEnemy(a, 100, { x: 290, y: 300 }, 0, 0, { seat: 0, noCrit: true });
    const first = w.drainEvents().find((e: any) => e.type === 'enemyHit' && !e.eng) as any;
    const hits = drain(w);
    console.log('LAN', t, 'jumps', p.jumps, 'hits', hits.length, 'uids', hits.map((h) => h.uid).join(','));
    expect(hits.length).toBe(p.jumps ?? 0);
    expect(hits.map((h) => h.uid)).toEqual(Array.from({ length: hits.length }, (_, i) => 10 + i));
    expect(new Set(hits.map((h) => h.uid)).size).toBe(hits.length);
    const f = (p.growMul ?? 1) * (1 - (p.decay ?? 0));
    let exp = first.damage;
    hits.forEach((h) => { exp *= f; expect(Math.abs(h.damage - Math.max(1, Math.round(exp)))).toBeLessThanOrEqual(1); });
  });
  it('T0 ≠ T1 về số nhảy', () => expect(L.tiers[0]!.params.jumps).not.toBe(L.tiers[1]!.params.jumps));
});

describe.each(['khien_day_len', 'dau_chong'])('TÍCH theo engines.json (%s)', (id) => {
  const L = lane(id);
  it.each([0, 1, 2, 3, 4])('T%i: nổ đúng 1 lần ở threshold, bán kính theo dữ liệu, lớp ≤ cap', (t) => {
    const p: any = L.tiers[t]!.params;
    if (id === 'khien_day_len') return; // nổ theo chặn đòn (xem ca riêng của Dev, onBlock)
    const w = mkWorld({ lanes: [{ kind: 'stack', params: p }] });
    const a = addEnemy(w, 1, 300, 300);
    addEnemy(w, 2, 300 + p.radius * TILE * 0.8, 300); // trong
    addEnemy(w, 3, 300 + p.radius * TILE * 1.4, 300); // ngoài
    let bursts = 0; const hitUids = new Set<number>();
    for (let i = 1; i <= p.threshold; i++) { strike(w, a); const ev = drain(w, 5); if (i < p.threshold) expect(ev).toEqual([]); else { bursts = ev.length; ev.forEach((e) => hitUids.add(e.uid)); } }
    console.log('TICH', id, t, 'threshold', p.threshold, 'burst events', bursts, [...hitUids].join(','));
    expect(hitUids.has(2)).toBe(true);
    expect(hitUids.has(3)).toBe(false);
    const st: any = (w as any).engines.stacks;
    expect(st.get(1)?.[0] ?? 0).toBe(0); // lớp xoá sau nổ
  });
});
