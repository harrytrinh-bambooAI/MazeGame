// B-K-251229-319 · US-091-15: sự kiện `eng` gộp trong `snap` (AC-091-15-2), loadout (AC-1), sát thương không partyScale (AC-7).
import { readdirSync, readFileSync } from 'node:fs';
import { buildContent, RAW_CONTENT } from '@/content';
import { masteryFlag } from '@/domain/character/mastery';
import { talentFlag } from '@/domain/character/talents';
import { engineLoadoutOf, engineOptionsFor } from '@/sim/engines/lanes';
import { addEnemy, idle, mkWorld, strike } from '@/sim/engines/testkit';
import { TILE } from '@/sim/grid';
import { AppMsg, EngLoadout } from '@/net/protocol';
import { foldEngEvents } from './eng';

const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const flags = (...f: string[]) => Object.fromEntries(f.map((x) => [x, true as const]));
const hit = (seat: number, x: number, y: number) => ({ type: 'enemyHit', uid: 1, damage: 5, x, y, killed: false, seat, eng: true });
const bytes = (v: unknown) => new TextEncoder().encode(JSON.stringify(v)).length;

describe('US-091-15 · loadout từ nhân vật (AC-1)', () => {
  it('Lối + tầng + ⭐ + số đã tính, khớp EngLoadout; cờ tắt → null; engineOptionsFor không đổi số', () => {
    const f = flags(talentFlag('mage', 'set_nhay.t1'), talentFlag('mage', 'set_nhay.t2'), masteryFlag('mage', 'set_nhay', 1), masteryFlag('mage', 'set_nhay', 2));
    const l = engineLoadoutOf(live, 'mage', f)!;
    expect(l).toMatchObject({ id: 'set_nhay', t: 2, s: 2, kind: 'spread' });
    expect(EngLoadout.safeParse(l).success).toBe(true);
    expect(engineLoadoutOf(off, 'mage', f)).toBeNull();
    expect(engineOptionsFor(live, [{ classId: 'mage', flags: f }])!.lanes![0]).toEqual({ kind: l.kind, params: l.params });
  });
});

describe('US-091-15 · sự kiện `eng` gộp (AC-2)', () => {
  it('mỗi bé tối đa 1 sự kiện, ≤ 8 toạ độ, kèm tổng số; sự kiện khác giữ nguyên', () => {
    const evs: Record<string, unknown>[] = [{ type: 'heroAttack', seat: 0 }, ...Array.from({ length: 30 }, (_, i) => hit(1, 100 + i * TILE, 200)), hit(0, 300, 300), hit(0, 300, 300), { type: 'enemyHit', uid: 2, damage: 3, x: 1, y: 1, killed: false, seat: 2 }];
    const out = foldEngEvents(evs, (s) => (s === 1 ? 'spread' : 'stack'));
    const eng = out.filter((e) => e['type'] === 'eng');
    expect(eng.map((e) => e['s']).sort()).toEqual([0, 1]);
    const e1 = eng.find((e) => e['s'] === 1)!;
    expect(e1).toMatchObject({ type: 'eng', s: 1, k: 'spread', n: 30 });
    expect((e1['p'] as number[]).length).toBeLessThanOrEqual(16);
    expect(eng.find((e) => e['s'] === 0)).toMatchObject({ k: 'stack', n: 2, p: [4, 4] }); // hai đòn cùng ô → một toạ độ
    expect(out.filter((e) => e['type'] === 'enemyHit').length).toBe(1); // đòn thường (không eng) giữ nguyên
    expect(out.some((e) => e['type'] === 'enemyHit' && e['eng'])).toBe(false); // đòn eng đã gộp, không đi riêng
    expect(out.filter((e) => e['type'] === 'heroAttack').length).toBe(1);
  });

  it('không có đòn eng → trả đúng mảng cũ (không đổi một bit)', () => {
    const evs = [{ type: 'heroAttack', seat: 0 }, { type: 'enemyHit', uid: 2, damage: 3, x: 1, y: 1, killed: false, seat: 2 }];
    expect(foldEngEvents(evs, () => 'x')).toEqual(evs);
  });

  it('chuỗi nổ lớn 3 bé × 600 tick: ≤ 1 sự kiện / bé / ảnh, ≤ 8 toạ độ, ≲ 100 B đỉnh, vẫn nằm trong `ev` của snap', () => {
    const o = engineOptionsFor(live, [{ classId: 'mage', flags: {} }, { classId: 'mage', flags: {} }, { classId: 'guardian', flags: {} }])!;
    const w = mkWorld(o, 3, 'eng-bw');
    w.netTap = true;
    for (let i = 0; i < 20; i++) addEnemy(w, i + 1, 300 + (i % 5) * 40, 300 + Math.floor(i / 5) * 40);
    let peak = 0;
    let engSnaps = 0;
    for (let t = 1; t <= 600; t++) {
      if (t % 30 === 1) for (let s = 0; s < 3; s++) strike(w, w.enemies[(t + s) % w.enemies.length]!, s);
      idle(w);
      if (t % 3 !== 0) continue;
      const ev = foldEngEvents(w.takeNetEvents(), (s) => w.engines!.lanes[s]?.kind ?? '');
      const eng = ev.filter((e) => e['type'] === 'eng');
      const seats = eng.map((e) => e['s']);
      expect(new Set(seats).size).toBe(seats.length); // ≤ 1 / bé
      if (eng.length) engSnaps++;
      for (const e of eng) {
        expect((e['p'] as number[]).length).toBeLessThanOrEqual(16);
        peak = Math.max(peak, bytes(e));
      }
      expect(AppMsg.safeParse({ k: 'snap', n: t, d: {}, ev }).success).toBe(true); // đi kèm snap, không loại tin mới
    }
    expect(engSnaps).toBeGreaterThan(0);
    expect(peak).toBeLessThanOrEqual(100);
  });
});

describe('US-091-15 · sát thương cỗ máy không dùng partyScale (AC-7)', () => {
  it('cùng đòn gốc: 1 bé và 3 bé ra cùng sát thương cỗ máy; mã nguồn cỗ máy không nhắc partyScale', () => {
    const dmg = (seats: number) => {
      const w = mkWorld(engineOptionsFor(live, Array.from({ length: seats }, () => ({ classId: 'mage' as const, flags: {} })))!, seats, 'eng-ps');
      const a = addEnemy(w, 1, 300, 300);
      addEnemy(w, 2, 330, 300);
      w.drainEvents();
      strike(w, a, 0, 100);
      const out: number[] = [];
      for (let i = 0; i < 30; i++) {
        idle(w);
        for (const e of w.drainEvents()) if (e.type === 'enemyHit' && e.eng) out.push(e.damage);
      }
      return out;
    };
    expect(dmg(1).length).toBeGreaterThan(0);
    expect(dmg(3)).toEqual(dmg(1));
    const dir = new URL('../sim/engines/', import.meta.url);
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts') && n !== 'testkit.ts')) expect(readFileSync(new URL(f, dir), 'utf8'), f).not.toMatch(/partyScale|\.scale\b/);
  });
});

