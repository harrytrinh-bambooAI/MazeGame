// K-260101-431 · Lối Phép tầng 3: cứ 2 lần bé tự tung chiêu mới kích; chơi chung chủ và khách đếm khớp.
import { emptyFrame, mergeSnap, NetMirror, promoteMirror, type NetFrame } from '../netSnapshot';
import { laneOfLoadout } from './lanes';
import { content, mkWorld } from './testkit';

const lane = (t: number) => laneOfLoadout(content, { id: 'phep_kich_phep', t, s: 0 })!;
const opts = () => ({ lanes: [lane(3), lane(3)] });
const cast = (w: ReturnType<typeof mkWorld>, seat = 0) => {
  const h = w.heroes[seat]!;
  h.skills = { K: [...content.skills.values()].find((s) => s.behavior === 'shield')! };
  w.engines!.onCast(w, h, h.skills.K!);
};
const pair = () => {
  const w = mkWorld(opts(), 2);
  w.netSnapshot();
  const m = new NetMirror(mkWorld(undefined, 2));
  let f: NetFrame = emptyFrame();
  const sync = (full = false) => {
    f = mergeSnap(f, JSON.parse(JSON.stringify(full ? w.netFull() : w.netSnapshot())) as Record<string, unknown>);
    m.apply(f, null, 0, f.t);
    return f;
  };
  return { w, m, sync };
};

describe('Lối Phép tầng 3 (K-260101-431)', () => {
  it('số: tầng 3 cần 2 lần, giữ ×2 và ×1,4 trước boss; tầng 4 (đang tắt) như cũ', () => {
    expect(lane(3).params).toEqual({ onCast: 1, onKill: 0, threshold: 2, burstMul: 2, bossBurstMul: 1.4 });
    expect(content.engines.lanes.find((l) => l.id === 'phep_kich_phep')!.tiers[4]!.params).toEqual({ onCast: 1, onKill: 0, burstMul: 2, bossBurstMul: 1.4 }); // dữ liệu thô: cờ t4Live tắt thì laneOfLoadout kẹp về tầng 3
  });

  it('lần 1 chưa kích, lần 2 kích', () => {
    const w = mkWorld(opts(), 2);
    cast(w);
    expect(w.engines!.queues[0] ?? []).toHaveLength(0);
    cast(w);
    expect(w.engines!.queues[0]).toHaveLength(1);
  });

  it('khách đọc đúng số đếm của chủ, kể cả khi về 0 và khi nhận ảnh đầy đủ', () => {
    const { w, m, sync } = pair();
    sync();
    cast(w, 1);
    sync();
    expect([m.w.castCounts[0] ?? 0, m.w.castCounts[1]]).toEqual([0, 1]);
    sync(); // không đổi gì: giữ nguyên
    expect(m.w.castCounts[1]).toBe(1);
    cast(w, 1);
    sync();
    expect(m.w.castCounts[1]).toBe(0);
    cast(w, 1);
    sync(true);
    expect(m.w.castCounts[1]).toBe(1);
  });

  it('chủ rớt mạng, khách lên làm chủ: đếm tiếp, không đếm lại từ đầu', () => {
    const { w, m, sync } = pair();
    sync();
    cast(w, 1);
    const f = sync(true);
    const next = promoteMirror(m, f, [undefined, undefined], 'r', opts());
    expect(next.engines!.layers[1]).toBe(1);
    cast(next, 1);
    expect(next.engines!.queues[1]).toHaveLength(1);
  });
});
