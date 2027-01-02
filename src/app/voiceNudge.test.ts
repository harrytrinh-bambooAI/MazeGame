import { describe, expect, it } from 'vitest';
import data from '../content/data/voiceNudge.json';
import { nudgeLine, VoiceNudge, type NudgeSnap } from './voiceNudge';

const D = data as never;
const snap = (o: Partial<NudgeSnap> = {}): NudgeSnap => ({ kind: 'key', goalKey: 'L|key', sig: 'a', ...o });
/** Chạy `ms` mili-giây theo nhịp 5 s, trả về các câu đọc (kèm mốc giây). */
const run = (n: VoiceNudge, ms: number, ctx: () => { on: boolean; snap: NudgeSnap | null }, t0 = 0) => {
  const out: [number, string][] = [];
  for (let t = 5000; t <= ms; t += 5000) {
    const r = n.tick(5000, ctx());
    if (r) out.push([(t0 + t) / 1000, r]);
  }
  return out;
};

describe('VoiceNudge', () => {
  it('đứng yên 60 s mới đọc; trước đó không', () => {
    const n = new VoiceNudge(D);
    expect(run(n, 55_000, () => ({ on: true, snap: snap() }))).toEqual([]);
    expect(run(n, 5_000, () => ({ on: true, snap: snap() }))).toHaveLength(1);
  });
  it('câu đọc = mục tiêu. hướng dẫn của đúng loại', () => {
    const n = new VoiceNudge(D);
    const r = run(n, 60_000, () => ({ on: true, snap: snap({ kind: 'door', goalKey: 'L|door' }) }));
    expect(r[0]![1]).toBe(nudgeLine((data as { kinds: Record<string, { goal: string; tip: string }> }).kinds.door!));
  });
  it('tiến triển (sig đổi) → đếm lại 60 s', () => {
    const n = new VoiceNudge(D);
    run(n, 50_000, () => ({ on: true, snap: snap() }));
    expect(n.idleMs).toBe(50_000);
    n.tick(5000, { on: true, snap: snap({ sig: 'b' }) });
    expect(n.idleMs).toBe(5000);
    expect(run(n, 50_000, () => ({ on: true, snap: snap({ sig: 'b' }) }))).toEqual([]);
    expect(run(n, 5_000, () => ({ on: true, snap: snap({ sig: 'b' }) }))).toHaveLength(1);
  });
  it('lặp mỗi ≥ 90 s, tối đa 3 lần cho cùng mục tiêu', () => {
    const n = new VoiceNudge(D);
    const r = run(n, 1_000_000, () => ({ on: true, snap: snap() }));
    expect(r.map((x) => x[0])).toEqual([60, 150, 240]);
  });
  it('đổi mục tiêu → đếm lại cả thời gian lẫn số lần', () => {
    const n = new VoiceNudge(D);
    run(n, 1_000_000, () => ({ on: true, snap: snap() }));
    expect(n.spoken).toBe(3);
    const r = run(n, 60_000, () => ({ on: true, snap: snap({ kind: 'door', goalKey: 'L|door' }) }));
    expect(r).toHaveLength(1);
    expect(n.spoken).toBe(1);
  });
  it('bị chặn / tắt công tắc → đóng băng, không đọc; hết chặn thì đếm tiếp', () => {
    const n = new VoiceNudge(D);
    run(n, 40_000, () => ({ on: true, snap: snap() }));
    expect(run(n, 300_000, () => ({ on: false, snap: snap() }))).toEqual([]);
    expect(n.idleMs).toBe(40_000);
    expect(run(n, 20_000, () => ({ on: true, snap: snap() }))).toHaveLength(1);
  });
  it('không có mục tiêu (ngoài màn chơi) → reset, không đọc', () => {
    const n = new VoiceNudge(D);
    run(n, 40_000, () => ({ on: true, snap: snap() }));
    expect(run(n, 100_000, () => ({ on: true, snap: null }))).toEqual([]);
    expect(n.idleMs).toBe(0);
  });
  it('K-321: câu nhắc ở Làng chỉ theo lối sáng, không ghi cứng một cổng', () => {
    const tip = (data as { kinds: Record<string, { tip: string }> }).kinds.village!.tip;
    expect(tip).toBe('Đi theo lối sáng nhất tới cổng, hoặc chạm biểu tượng ở giữa nhé!');
    expect((data as { kinds: Record<string, { tip: string }> }).kinds.village_plaza!.tip).toBe('Chạm biểu tượng ở giữa để chọn cổng nhé!'); // AC-103L-4-6
  });
  it('mọi câu ≤ 14 từ hướng dẫn, mọi questKind trỏ tới loại có thật', () => {
    const d = data as { kinds: Record<string, { tip: string }>; questKind: Record<string, string> };
    for (const [k, e] of Object.entries(d.kinds)) expect(e.tip.split(/\s+/).length, k).toBeLessThanOrEqual(14);
    for (const v of Object.values(d.questKind)) expect(d.kinds[v]).toBeTruthy();
  });
});
