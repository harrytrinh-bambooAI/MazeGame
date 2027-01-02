// TECH-103-HE 3.5 (thẻ E2): chiêu nghề cũ mang thêm hệ và ảnh của ván 6 bé bật hệ vẫn dưới trần 16 KB của relay.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { kitSkillsOf } from '@/domain/character/classKit';
import { MAX_WIRE_BYTES, wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const LV = content.regionById.get('sun_moon_castle')!.levelRange![1];
const LEVEL = 'gen:sun_moon_castle:sz0'; // màn đông quái nhất (như bài K-915)
const CLASSES = ['guardian', 'mage', 'ranger', 'guardian', 'mage', 'ranger'] as const;
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const sumOf = (cls: string) => {
  // Ca xấu nhất: ba chiêu mốc DÀI nhất của nghề (đều mang hệ sau E1) nằm ở ba nút.
  const top = [...kitSkillsOf(content, cls as 'mage')].sort((a, b) => JSON.stringify(b).length - JSON.stringify(a).length).slice(0, 3);
  const skills = Object.fromEntries(
    (['K', 'L', 'SPACE'] as const).map((k, i) => {
      const x = top[i]!;
      return [k, { id: x.id, classId: x.classId, name: x.name.slice(0, 60), key: k, unlock: x.unlock, manaCost: x.manaCost, cooldownMs: x.cooldownMs, castMs: x.castMs, behavior: x.behavior, params: x.params, desc: x.desc.slice(0, 240), ...(x.element ? { element: x.element } : {}) }];
    }),
  );
  return SeatSummary.parse({ stats: referenceHeroStats(content, cls as 'mage', LV), weapon: cls === 'mage' ? 'wand' : cls === 'ranger' ? 'bow' : 'sword', shield: false, pet: null, skills, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
};

describe('E2: cỡ tin khi bật hệ', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('`hello` của mỗi nghề cũ: chiêu có hệ, cả tin lọt trần', async () => {
    const out: Record<string, [number, number]> = {};
    for (const cls of ['guardian', 'mage', 'ranger']) {
      const sum = sumOf(cls);
      const elements = Object.values(sum.skills).filter((s) => s?.element).length;
      expect(elements).toBeGreaterThan(0);
      const net = new FakeNetwork();
      const sent: string[] = [];
      const ss = [0, 1].map(() => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: cls as 'mage', g: 'm', n: 'Bơ', lv: LV }, summary: sum, pingMs: 1000, coop: true, he: true, cap: 6, cls2: true, cls3: true, cls4: true, modes: ['gate', 'lamp'] }));
      const orig = ss[1]!.sendApp.bind(ss[1]);
      ss[1]!.sendApp = (d, to) => (d.k === 'hello' && sent.push(JSON.stringify({ t: 'm', d, to, v: 7 })), orig(d, to));
      ss[0]!.create();
      await flush();
      ss[1]!.join(ss[0]!.room.code!);
      await flush();
      expect(sent.length).toBeGreaterThan(0);
      const bytes = Math.max(...sent.map(wireBytes));
      out[cls] = [bytes, elements];
      expect(bytes).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    }
    console.log('HELLO byte [nghề: byte, số chiêu có hệ]', JSON.stringify(out));
  });

  it.each([false, true])('6 bé, mọi quái đã đổi, 60 đòn trúng mang hệ, phản ứng %s (true: 40 quái cùng nổ): mọi tin dưới trần, khách bật hệ', async (reactions) => {
    const sums = CLASSES.map(sumOf);
    const net = new FakeNetwork();
    const now = { t: 1000 };
    const clock = { now: () => now.t };
    const ss = sums.map((s, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: `Bé ${i}`, lv: LV }, summary: s, pingMs: 1000, graceMs: 20_000, cap: 6, he: true }));
    ss[0]!.create();
    await flush();
    for (const s of ss.slice(1)) {
      s.join(ss[0]!.room.code!);
      await flush();
      s.setReady(true);
      await flush();
    }
    const seats = sums.map(baseOf);
    expect(ss[0]!.start({ level: LEVEL, lv: LV, seed: 's', seats })).toBe(true);
    await flush();
    const sizes: number[] = [];
    const orig = ss[0]!.sendApp.bind(ss[0]);
    ss[0]!.sendApp = (d, to) => (sizes.push(wireBytes(JSON.stringify({ t: 'm', d, to, v: 7 }))), orig(d, to));
    const level = resolveLevel(content, LEVEL, LV, undefined, 6).level;
    const ctx = ss.slice(0, 2).map((s) => new PartyContext(s, partyInfoFromSession(s)!, sums, clock));
    const opts = { seed: 's', creepLive: true, classKit: true, foeRespawn: true, party6: true, partyCap: 6 };
    const host = new World(level, content, { ...opts, elements: true, reactions, party: sums.map(seatFromSummary) });
    const guest = new World(level, content, { ...opts, party: seats.map(seatFromBase) });
    expect(host.heroes).toHaveLength(6);
    ctx[0]!.host!.attach(host);
    ctx[1]!.client!.attach(guest);
    const run = async (ms: number) => {
      for (let t = 0; t < ms; t += 50) {
        now.t += 50;
        for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
        await flush();
        ctx[1]!.client!.frame(50);
      }
    };
    await run(500);
    expect(guest.elements).toBe(true);
    const emit = (e: object) => (host as unknown as { emit(e: object): void }).emit(e);
    host.enemies.forEach((e, i) => {
      e.pos.x += 7;
      e.aggro = true;
      e.hp -= 3;
      if (i < 60) emit({ type: 'enemyHit', uid: e.uid, damage: 120, x: e.pos.x, y: e.pos.y, killed: false, seat: i % 6, el: 'hoa' });
    });
    // 1.0.3 #17 (TECH 3.5): ca xấu nhất — 40 quái cùng nổ trong một ảnh, mỗi phản ứng một sự kiện và hai đòn phản ứng.
    if (reactions) {
      expect(host.enemies.length).toBeGreaterThanOrEqual(40);
      // P2: sự kiện có `ext` (R6), 40 quái cùng dính độc lây (R5), 6 bé cùng có bùa Dược Sĩ và bùa tốc (R4).
      host.heroes.forEach((h) => {
        h.addAlchBuff('5:alchemist_speed_buff_long_name', 'damage', 0.2, host.time + 12000, host.time);
        h.addAlchBuff('react', 'speed', 0.2, host.time + 12000, host.time);
      });
      host.enemies.slice(0, 40).forEach((e, i) => {
        host.reactionPoison(e, 12000, i % 6);
        emit({ type: 'react', id: 'R5', uid: e.uid, x: e.pos.x, y: e.pos.y, seat: i % 6, by: (i + 1) % 6, ext: true });
        for (let k = 0; k < 2; k++) emit({ type: 'enemyHit', uid: e.uid, damage: 60, x: e.pos.x, y: e.pos.y, killed: false, seat: i % 6, rx: true });
      });
    }
    await run(8500);
    ctx[1]!.client!.requestFull();
    await run(1000);
    // Ảnh quá `MAX_SNAP_BYTES` được `splitSnap` chia thành nhiều tin (K-915): trần dưới đây là trần MỖI TIN; `chia` = số ảnh đã phải chia.
    console.log('6 BÉ: phản ứng', reactions, 'chia', (ctx[0]!.host as unknown as { stats: { oversize: number } }).stats.oversize, 'tin lớn nhất (byte)', Math.max(...sizes), 'số tin', sizes.length, 'quái', host.enemies.length);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    expect(guest.elements).toBe(true);
  });
});
