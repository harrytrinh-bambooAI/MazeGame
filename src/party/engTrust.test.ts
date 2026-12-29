// B-K-251229-321: host KHÔNG tin `kind`/`params` khách gửi trong SeatSummary.eng — tự tính từ (id, t, s) bằng dữ liệu của chính host.
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { engineLoadoutOf } from '@/sim/engines/lanes';
import { SeatSummary } from '@/net/protocol';
import { enginesForParty } from './summary';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const good = engineLoadoutOf(live, 'ranger', {})!;
const sum = (eng: SeatSummary['eng']) => ({ eng }) as SeatSummary;
const room = { me: 0, members: [] as never[] };
const lanesOf = (eng: SeatSummary["eng"]) => (enginesForParty(live, [sum(eng)], [0], room)?.lanes ?? [])[0] ?? null;

describe('B-321 host tự tính lane từ (id, t, s)', () => {
  it('khách gửi range 1e6 + kind lạ → host dùng số của mình', () => {
    const l = lanesOf({ id: good.id, t: good.t, s: good.s, kind: 'evil', params: { ...good.params, range: 1e6 } as Record<string, number> });
    expect(l).toEqual({ kind: good.kind, params: good.params });
  });
  it('id Lối lạ → lane null', () => {
    expect(lanesOf({ id: 'khong_co', t: 0, s: 0, kind: good.kind, params: good.params as Record<string, number> })).toBeNull();
  });
  it('tầng ngoài 0..4 → null (schema cũng chặn)', () => {
    expect(lanesOf({ id: good.id, t: 9, s: 0, kind: good.kind, params: {} })).toBeNull();
    expect(lanesOf({ id: good.id, t: -1, s: 0, kind: good.kind, params: {} })).toBeNull();
  });
  it('⭐ chặn trần theo dữ liệu (s=99 = s trần)', () => {
    const cap = engineLoadoutOf(live, 'ranger', { [`mastery:ranger:${good.id}:5`]: true })!;
    const hi = lanesOf({ id: good.id, t: cap.t, s: 99, kind: good.kind, params: {} })!;
    expect(hi!.params).toEqual(cap.params);
    expect(cap.s).toBe(5);
  });
});
