// TC-091-9-1 (Tiara R1; R2 Helen thêm đếm sự kiện engRun = kích hoạt đã xử, B-K-251229-330): bộ đếm kích hoạt theo (bé, Lối). `src/sim/engines/count.test.ts` không có trong repo → tự đo: so số kích hoạt ĐÃ XỬ (tickProcessed) với số enemyHit eng mà MazeScene đếm cho ⭐.
import { addEnemy, idle, mkWorld, strike } from '@/sim/engines/testkit';

describe('TC-091-9-1 đếm kích hoạt', () => {
  it('2 bé (LAN, TÍCH): số đòn cỗ máy / số kích hoạt đã xử theo chỗ; hàng đợi dư lúc kết thúc không được đếm', () => {
    const w = mkWorld({ lanes: [{ kind: 'spread', params: { jumps: 5, growMul: 1.3, decay: 0.05, range: 8 } }, { kind: 'spread', params: { jumps: 2, growMul: 1.2, decay: 0.05, range: 8 } }] }, 2);
    const list = [1, 2, 3, 4, 5, 6].map((u) => addEnemy(w, u, 300 + u * 30, 300));
    const hits = [0, 0];
    const runs = [0, 0];
    const processed = [0, 0];
    for (let i = 0; i < 200; i++) {
      if (i % 10 === 0) { strike(w, list[0]!, 0); strike(w, list[1]!, 1); }
      idle(w);
      for (const ev of w.drainEvents()) { if (ev.type === 'enemyHit' && ev.eng && typeof ev.seat === 'number') hits[ev.seat]!++; if (ev.type === 'engRun') runs[ev.seat]!++; }
      for (let s = 0; s < 2; s++) processed[s]! += w.engines!.tickProcessed[s] ?? 0;
    }
    const left = w.engines!.queues.map((q) => q.length);
    console.log('COUNT engRun=', JSON.stringify(runs), 'hits(enemyHit eng)=', JSON.stringify(hits), 'processed(kích hoạt đã xử)=', JSON.stringify(processed), 'dư hàng đợi=', JSON.stringify(left), 'stats=', JSON.stringify(w.engines!.stats));
    expect(runs).toEqual(processed); // R2: engRun theo ghế = kích hoạt đã xử, không gồm hàng đợi dư
    expect(hits[0]).toBeGreaterThan(0);
    expect(hits[1]).toBeGreaterThan(0);
    const keys = Object.keys(w).filter((k) => /count|mastery|act/i.test(k));
    console.log('World có trường đếm theo (bé,Lối)?', JSON.stringify(keys));
  });

  const measure = (lane: object, strikes: number, stopAfter: number, n = 6) => {
    const w = mkWorld({ lanes: [lane as never] }, 1);
    const list = Array.from({ length: n }, (_, i) => addEnemy(w, i + 1, 300 + (i + 1) * 12, 300));
    let hits = 0;
    let runs = 0;
    let processed = 0;
    for (let i = 0; i < stopAfter; i++) {
      if (i < strikes) strike(w, list[i % n]!, 0);
      idle(w);
      for (const ev of w.drainEvents()) { if (ev.type === 'enemyHit' && ev.eng) hits++; if (ev.type === 'engRun') runs++; }
      processed += w.engines!.tickProcessed[0] ?? 0;
    }
    return { runs, hits, processed, left: w.engines!.queues[0]?.length ?? 0, stats: w.engines!.stats };
  };
  it('TÍCH (nổ lan nhiều quái): hits vs kích hoạt đã xử', () => {
    const r = measure({ kind: 'stack', params: { threshold: 2, cap: 4, radius: 6, burstMul: 0.6 } }, 30, 60, 8);
    console.log('COUNT-STACK', JSON.stringify(r));
    expect(r.runs).toBe(r.processed);
  });
  it('LAN dồn lớn, dừng giữa chừng (hàng đợi dư)', () => {
    const r = measure({ kind: 'spread', params: { jumps: 40, growMul: 1.3, decay: 0.05, range: 20 } }, 20, 3, 8);
    console.log('COUNT-LEFT', JSON.stringify(r));
    expect(r.runs).toBe(r.processed);
  });
});
