import { describe, expect, it } from 'vitest';
import { SAVE_VERSION } from '@/domain/records';
import { migrateData } from './saveBundle';

// K-251230-477 · H-49 mặc định 1: save 0.9.2 có Lối mở đủ T1–T3 được hoàn 1 điểm mỗi Lối, một lần (cờ `talrefund:*`).
const t = (c: string, ...ids: string[]) => Object.fromEntries(ids.map((i) => [`tal:${c}:${i}`, true as const]));
const run = (flags: Record<string, true>, from: number) => (migrateData({ characters: [{ id: 'c1', flags }] }, from)['characters']![0] as { flags: Record<string, true> }).flags;
const refunds = (f: Record<string, true>) => Object.keys(f).filter((k) => k.startsWith('talrefund:'));

describe('migrate save v2 → v3: hoàn điểm Trấn Phái', () => {
  it('SAVE_VERSION là 4 (S96-07)', () => expect(SAVE_VERSION).toBe(4));
  it('save cũ có 2 Lối đủ T1–T3 → +2 (một cờ mỗi Lối)', () => {
    const f = run({ ...t('guardian', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3', 'giao_xuyen_nay.t1', 'giao_xuyen_nay.t2', 'giao_xuyen_nay.t3') }, 2);
    expect(refunds(f).sort()).toEqual(['talrefund:guardian:giao_xuyen_nay', 'talrefund:guardian:khien_day_len']);
  });
  it('Lối chưa đủ T1–T3 (hoặc chỉ có nút nhỏ) → +0', () => {
    expect(refunds(run({ ...t('guardian', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.m2a') }, 2))).toEqual([]);
  });
  it('migrate lần 2 (chạy lại trên dữ liệu đã hoàn) → vẫn 2 cờ, không thêm', () => {
    const once = run({ ...t('mage', 'set_nhay.t1', 'set_nhay.t2', 'set_nhay.t3') }, 2);
    expect(refunds(once)).toHaveLength(1);
    expect(refunds(run(once, 2))).toHaveLength(1);
  });
  it('save mới (đã v3) → không chạy bước, +0', () => {
    expect(refunds(run({ ...t('guardian', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3') }, 3))).toEqual([]);
    expect(refunds(run({}, 2))).toEqual([]);
  });
});

describe('migrate save v3 → v4 (S96-07): nghề Sát Thủ, bước rỗng', () => {
  it('không mất khoá nào, không đổi giá trị', () => {
    const data = {
      characters: [{ id: 'c1', classId: 'guardian', level: 12, flags: { 'tal:guardian:khien_day_len.t1': true as const } }, { id: 'c2', classId: 'mage', level: 3, flags: {} }],
      items: [{ id: 'i1', charId: 'c1' }],
    };
    const before = JSON.stringify(data);
    const out = migrateData(structuredClone(data), 3);
    expect(JSON.stringify(out)).toBe(before);
  });
  it('bản lưu 0.9.5 (v3) lên v4 và nhân vật Sát Thủ v4 đọc được bằng zod', async () => {
    const { CharacterRecord } = await import('@/domain/records');
    expect(CharacterRecord.shape.classId.safeParse('assassin').success).toBe(true);
  });
});
