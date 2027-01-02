// K-260101-354 · TC-103-NHIEM-VU-DOI v1.03: 5 ca «Phải viết (vitest)» của ba nhiệm vụ đội sau (M4-103 v1.05 mục 4.2).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { expToNext } from '@/domain/character/progression';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { storyFlag } from '@/domain/story/story';
import { flush } from '@/party/coopTestKit';
import { now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { act, completes, finish as finishW, mkZone, objs, put, roleOf, stage, step, use, zone } from '@/sim/quests/coopZoneKit';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, finish, levelOf, LV, team } from './coop354Kit';

const THREE = ['coop_swamp', 'coop_citadel', 'coop_castle'] as const;
/** US-103-NHIEM-VU-DOI-3-VUNG v1.01 mục 2: [loại, vai, số, nhãn]. */
const US: Record<string, [string, string | null, number, string][]> = {
  coop_swamp: [['role', 'light', 3, 'Thắp 3 đèn trụ'], ['role', 'guard', 1, 'Giữ chốt cầu'], ['spawner', null, 1, 'Tắt một nguồn nhiễu']],
  coop_citadel: [['anchor', null, 2, 'Dùng hai điểm neo giữ đường'], ['role', 'hold_door', 1, 'Giữ then cửa'], ['role', 'guide', 3, 'Vượt ba phòng xoay']],
  coop_castle: [['rotate', null, 3, 'Điều chỉnh gương ngày/đêm'], ['role', 'light', 3, 'Mở ba trụ đèn thấp'], ['role', 'hold_door', 1, 'Giữ then cổng'], ['together', null, 2, 'Cùng gạt đĩa Mặt Trời, Mặt Trăng']],
};
/** US mục 3: câu mở đầu (chỉ khi chơi một mình) và câu kết. */
const LINES: Record<string, [string, string][]> = {
  coop_swamp: [['Bà Sậy', 'Mang từng bước thôi. Cầu còn chưa có chỗ đặt.'], ['Bơ', 'Kế hoạch trước, đồ đạc sau.'], ['Bà Sậy', 'Cầu liền rồi. Mình qua từng bước nhé.']],
  coop_citadel: [['Sữa', 'Cái ghế bình tĩnh hơn mình.'], ['Kem', 'Vì nó đang ở điểm neo.'], ['Bơ', 'Mình học cái ghế ở điểm đó thôi nhé.'], ['Cô Bông', 'Đã tới nơi, lại có đường về.']],
  coop_castle: [['Tí Tách', 'Tớ sáng thế này đủ chưa?'], ['Bơ', 'Đủ thấy đường rồi.'], ['Kem', 'Lần này, không ai phải làm một mình.']],
};

describe('TC-103N-2-7-1 · 3 bé × 3 nhiệm vụ: ghế 1, 3 vai đầu, ghế 2 vai sau, không màn chọn vai', () => {
  for (const id of THREE)
    it(id, async () => {
      const [first, second] = US[id]!.filter((s) => s[0] === 'role').map((s) => s[1]!);
      vi.useFakeTimers();
      const r = await team(3, id);
      const w = r.world();
      // Vai có ngay khi vào ván, theo ghế, không cần bé bấm gì.
      expect([0, 1, 2].map((s) => roleOf(w, s))).toEqual([first, second, first]);
      expect(r.sessions.every((s) => s.room.phase === 'started')).toBe(true);
      vi.useRealTimers();
    });
});

describe('TC-103N-2-8-1 · 4, 5, 6 bé × 3 nhiệm vụ', () => {
  for (const id of THREE)
    for (const n of [4, 5, 6])
      it(`${id} ${n} bé: vai xen kẽ, đủ số vật như US mục 2, xong được`, () => {
        const w = mkZone(id, n);
        const [first, second] = US[id]!.filter((s) => s[0] === 'role').map((s) => s[1]!);
        expect(w.heroes.map((_, i) => roleOf(w, i))).toEqual(w.heroes.map((_, i) => (i % 2 ? second : first)));
        expect(w.quests.map((q) => objs(w, q.id).length)).toEqual(US[id]!.map((s) => s[2]));
        expect(finishW(w)).toBe(true);
        step(w);
        expect(completes(w)).toBe(1);
      });
  for (const [a, b] of [[0, 2], [1, 3], [4, 5], [2, 5]] as const)
    it(`coop_castle 6 bé: đĩa Gương chỉ cần hai bé bất kỳ (ghế ${a + 1} và ${b + 1}), 4 bé kia đứng yên`, () => {
      const w = mkZone('coop_castle', 6);
      // xong ba bước trước, dừng ngay trước hai đĩa
      for (let i = 0; i < 60 && w.quests.slice(0, 3).some((q) => q.progress < q.target); i++) act(w);
      expect(w.quests.slice(0, 3).map((q) => q.progress)).toEqual([3, 3, 1]);
      expect(w.quests[3]!.progress).toBe(0);
      const [sun, moon] = objs(w, 's4');
      for (let i = 0; i < 6; i++) put(w, i, { tx: 1, ty: 1 });
      use(w, a, sun!);
      expect(w.quests[3]!.progress).toBeLessThan(2);
      use(w, b, moon!);
      expect(stage(w, 's4').progress).toBe(2);
    });
});

/** Thưởng «hợp đồng Trung bình» của vùng, tính độc lập với mã trao thưởng. */
function contract(regionId: string, heroLevel: number) {
  const [lo, hi] = content.regionById.get(regionId)!.levelRange!;
  const L = Math.max(lo, Math.min(hi, heroLevel));
  const r = content.quests.reward;
  const f = (v: number) => Math.floor(v / 10) * 10;
  const full = L >= content.progression.maxLevel ? 0 : Math.round(r.expShare * f(r.expRate * expToNext(content.progression, L)));
  return { gold: Math.round(r.goldShare * f(r.gold.a + r.gold.b * L + r.gold.c * L * L)), exp: heroLevel > hi ? Math.min(1, full) : full };
}
async function kid(level: number) {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Sữa', classId: 'mage', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(char.id);
  await service.dispatch({ type: 'cheat.apply', charId: char.id, requestId: `lv${level}`, ops: [{ op: 'level', value: level }] });
  await app.refreshCharacters();
  const me = () => service.view(char.id)!.character;
  expect(me().level).toBe(level);
  return { app, id: char.id, me };
}

describe('TC-103N-4-1-1 · 3 nhiệm vụ × 1, 2, 3, 6 bé: thưởng đúng một lần theo cấp bé', () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
    vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  for (const id of THREE)
    for (const n of [1, 2, 3, 6])
      it(`${id} ${n} bé`, async () => {
        if (n === 1) {
          const w = new World(resolveLevel(content, levelOf(id), LV[id]!, undefined, 1).level, content, { seed: 's', party: [{ stats: referenceHeroStats(content, 'guardian', LV[id]!) }], coopQuests: true });
          expect(finishW(w)).toBe(true);
          w.step([NO_INPUT]);
          expect(completes(w)).toBe(1);
        } else {
          const r = await team(n, id);
          expect(finish(r.world())).toBe(true);
          await r.secs(1);
          r.ctx[0]!.host!.end('win');
          await flush();
          await r.secs(1);
          expect(r.got).toEqual(Array.from({ length: n }, () => [id]));
        }
        const region = zone(id).region;
        const [lo, hi] = content.regionById.get(region)!.levelRange!;
        for (const L of [1, Math.round((lo + hi) / 2), Math.min(content.progression.maxLevel, hi + 10)]) {
          const k = await kid(L);
          const want = contract(region, L);
          const first = await k.app.storyComplete(id, undefined, true, k.id);
          expect({ L, gold: first!.baseGold, exp: first!.exp }).toEqual({ L, ...want });
          const after = [k.me().level, k.me().exp];
          expect((await k.app.storyComplete(id, undefined, true, k.id))!.duplicate).toBe(true);
          expect([k.me().level, k.me().exp]).toEqual(after);
          expect(k.me().flags[storyFlag(id)]).toBe(true);
        }
      });
});

describe('TC-103N-4-4-1 · rời hẳn trước khi xong / vào sau khi xong', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  for (const id of THREE) {
    it(`${id}: bé rời hẳn trước khi xong không nhận; lượt sau nhận đủ`, async () => {
      const r = await team(3, id);
      await r.leave(2);
      await r.secs(6);
      expect(finish(r.world())).toBe(true);
      await r.secs(1);
      r.ctx[0]!.host!.end('win');
      await flush();
      await r.secs(1);
      expect(r.got).toEqual([[id], [id], []]);
      expect(r.sessions[2]!.takeMissed()).toEqual([]);
      const next = await team(3, id);
      expect(finish(next.world())).toBe(true);
      await next.secs(1);
      expect(next.got).toEqual([[id], [id], [id]]);
    });

    it(`${id}: bé vào sau khi đã xong không nhận`, async () => {
      const r = await team(2, id);
      expect(finish(r.world())).toBe(true);
      await r.secs(2);
      const late = await r.joinMid();
      await r.secs(2);
      r.ctx[0]!.host!.end('win');
      await flush();
      await r.secs(1);
      expect(r.got[late]).toEqual([]);
      expect(r.got.slice(0, 2)).toEqual([[id], [id]]);
      expect(r.sessions[late]!.takeMissed()).toEqual([]);
    });
  }
});

describe('TC-103N-4-6-1 · quét chữ và thoại của ba nhiệm vụ', () => {
  for (const id of THREE)
    it(id, () => {
      const q = zone(id);
      expect(q.stages.map((s) => [s.type, s.type === 'role' ? s.mark : null, s.target, s.label])).toEqual(US[id]);
      expect(q.steps).toEqual(US[id]!.map((s) => s[3]));
      const d = content.story.dialogues[id]!;
      expect([...d.intro, ...d.outro].map((l) => [l.who, l.text])).toEqual(LINES[id]);
      const text = JSON.stringify([q.title, q.line, q.steps, q.stages.map((s) => s.label), d]);
      expect(text).not.toMatch(/TODO|TBD|lorem|\?\?\?|xxx|\{[a-z]+\}|N[1-8]\b|chữ tạm/i);
      expect(q.line).toBeTruthy();
    });
});

// Phần «VM 3, 6 bé» của TC-103N-2-11-1 (phần hai máy là bài e2e).
describe('TC-103N-2-11-1 · 3 và 6 bé: mọi máy thấy cùng tiến độ trong ≤ 2 s', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  for (const id of THREE)
    for (const n of [3, 6])
      it(`${id} ${n} bé`, async () => {
        const r = await team(n, id);
        const w = r.world();
        expect(act(w)).toBe(true);
        const key = (x: World) => JSON.stringify([[...x.questDone].sort(), x.quests.map((q) => q.progress)]);
        await r.secs(2);
        for (let i = 0; i < n; i++) expect(key(r.worldOf(i)), `máy ${i}`).toBe(key(w));
      });
});
