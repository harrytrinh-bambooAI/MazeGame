// K-260101-307: các đường thưởng chơi chung còn hở (soát K-301), đi đúng đường của bé: tải lại → màn tiêu đề → sảnh.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import type { LanSession } from '@/net/session';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import type { SimEvent } from '@/sim/types';
import { MemoryStorage } from '@/storage/memoryStorage';
import { flush, rig, tryAll } from '@/party/coopTestKit';
import { PartyContext } from '@/party/context';
import { partyInfoFromSession } from '@/party/link';
import { partyRunKey, RewardLog } from '@/party/rewardLog';

type Rig = Awaited<ReturnType<typeof rig>>;
const RUN = partyRunKey('gen:forest:abc12345|s=coop_forest', 'hai-den');
const KEYS = ['run:hai-den:boss', 'run:hai-den:c1', 'run:hai-den:m1', `ff:${RUN}`];
const TYPES = ['bossDefeated', 'chestOpened', 'enemyDefeated'];

/** Máy của bé: nhân vật `id` (và `sib`, anh chị em chung máy), game đang ở màn tiêu đề. */
async function device() {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const make = async (name: string) => (await service.createCharacter({ name, classId: 'mage', gender: 'female' }, { starterKit: true })).id;
  const id = await make('Sữa');
  const sib = await make('Kem');
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  const granted = async (c = id) => {
    await service.openCharacter(c);
    return [...service.view(c)!.grants.keys()].filter((k) => /^(run|ff|story):/.test(k)).sort();
  };
  const gold = async (c = id) => ((await service.openCharacter(c)), service.view(c)!.character.gold);
  return { app, service, id, sib, granted, gold };
}

function rewards(r: Rig, h = 0) {
  const w = r.world(h);
  const at = { x: w.heroes[0]!.pos.x, y: w.heroes[0]!.pos.y };
  const credit = w.creditSeats(at);
  for (const e of [
    { type: 'enemyDefeated', uid: 999, enemyId: 'leaf_beetle', spawnId: 'm1', level: 5, elite: false, ...at, credit },
    { type: 'chestOpened', spawnId: 'c1', treasure: false, ...at },
    { type: 'bossDefeated', bossId: 'moss_bear', spawnId: 'boss', level: 5, ...at, credit },
  ] as SimEvent[])
    w.emit(e);
}
const paid = (r: Rig, i: number) => r.seen[i]!.flatMap((e) => (e !== 'END' && TYPES.includes(e.type) ? [e.type] : [])).sort();
const win = async (r: Rig, h = 0) => {
  r.ctx[h]!.host!.end('win');
  await flush();
};
/** Bé ghế `i` đứt ngay trước thưởng, đội thắng và đóng ván. */
async function lose(r: Rig, i = 1) {
  r.cut(i);
  rewards(r);
  await r.tick(10);
  await r.drop(i);
  await win(r);
}
/** Relay thật (IN-57): chủ phòng hết hạn giữ chỗ ở sảnh → rời, quyền sang máy `to`. */
async function hostGone(r: Rig, to: number) {
  const ws = (r.sessions[to]!.conn as unknown as { ws: { net: { rooms: Map<string, unknown>; drop(a: unknown, seat: number, c: boolean): void } } }).ws;
  ws.net.drop([...ws.net.rooms.values()][0], 0, true);
  await flush();
}
const isHost = (s: LanSession) => s.room.me === s.room.host;

describe('K-307', () => {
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

  describe('C-1: sảnh mở từ màn tiêu đề', () => {
    it('nhận đủ, đúng một lần kể cả nối hai lần', async () => {
      const k = await device();
      const r = await rig([undefined, k.id]);
      await lose(r);
      await k.app.collectLate(await r.reload(1));
      expect(await k.granted()).toEqual([...KEYS].sort());
      const gold = await k.gold();
      await k.app.collectLate(await r.reload(1));
      expect(await k.gold()).toBe(gold);
      expect(k.app.store.get().charId).toBeNull(); // trao thưởng không tự chọn nhân vật thay bé
    });

    it('sảnh đang chọn nhân vật khác (hay app đang ở Làng với bạn ấy): thưởng về đúng nhân vật đã chơi', async () => {
      const k = await device();
      await k.app.enterVillage(k.sib);
      const who = [undefined, k.id] as (string | undefined)[];
      const r = await rig(who);
      await lose(r);
      who[1] = k.sib;
      await k.app.collectLate(await r.reload(1));
      expect(await k.granted()).toEqual([...KEYS].sort());
      expect(await k.granted(k.sib)).toEqual([]);
      expect(k.app.store.get().charId).toBe(k.sib);
    });
  });

  describe('C-2: tải lại giữa ván rồi đổi nhân vật', () => {
    it('nhân vật đổi vào không nhận sổ và nhiệm vụ của ván; sau đó không ai nhận bù lần nữa', async () => {
      const k = await device();
      const who = [undefined, k.id] as (string | undefined)[];
      const r = await rig(who);
      rewards(r);
      for (const seat of [0, 1, 2]) tryAll(r.world(0), seat);
      await r.tick(20);
      expect(paid(r, 1)).toEqual(TYPES);
      who[1] = k.sib;
      await r.reload(1);
      await k.app.playParty(r.ctx[1]!, k.sib);
      await r.tick(10);
      expect(paid(r, 1)).toEqual([]);
      expect(r.got[1]).toEqual([]);
      await win(r);
      expect(paid(r, 1)).toEqual([]);
      // tải lại nữa, cả hai nhân vật: không trao lại sổ (bạn ấy đã nhận một phần trực tiếp trên ghế này).
      for (const c of [k.sib, k.id]) {
        who[1] = c;
        await k.app.collectLate(await r.reload(1));
      }
      expect(await k.granted(k.sib)).toEqual([]);
      expect(await k.granted()).toEqual([]);
    });

    it('bé vào GIỮA ván cũng là chủ thưởng: đổi nhân vật không nhận lại (K-312 S-1)', async () => {
      const k = await device();
      const who = [undefined, undefined, k.id] as (string | undefined)[];
      const r = await rig(who, undefined, true);
      await k.app.playParty(r.ctx[2]!, k.id);
      rewards(r);
      await r.tick(20);
      expect(paid(r, 2)).toEqual(TYPES);
      who[2] = k.sib;
      await r.reload(2);
      await k.app.playParty(r.ctx[2]!, k.sib);
      await r.tick(10);
      expect(paid(r, 2)).toEqual([]);
      await win(r);
      expect(paid(r, 2)).toEqual([]);
    });

    it('vẫn nhân vật cũ tải lại giữa ván: nhận bù như trước', async () => {
      const k = await device();
      const r = await rig([undefined, k.id]);
      r.cut(1);
      rewards(r);
      await r.tick(10);
      await r.drop(1);
      await r.reload(1);
      await k.app.playParty(r.ctx[1]!, k.id);
      expect(paid(r, 1)).toEqual(TYPES);
    });

    it('ván mới trong cùng phòng tính cho nhân vật đang chơi ván đó', async () => {
      const k = await device();
      const r = await rig([undefined, k.id]);
      const s = r.sessions[1]!;
      s.who = k.id; // tên cũ còn lại trên phiên, bé đã đổi nhân vật ở Làng rồi vào ván
      await k.app.playParty(r.ctx[1]!, k.sib);
      await lose(r);
      await k.app.collectLate(await r.reload(1));
      expect(await k.granted(k.sib)).toEqual([...KEYS].sort());
      expect(await k.granted()).toEqual([]);
    });
  });

  describe('V-1: Giữ Cổng / Giữ Đèn rồi tải lại trang', () => {
    it.each(['hold:gate:forest:x1', 'hold:lamp:forest:x1'])('%s: vàng và danh hiệu, đúng một lần', async (level) => {
      const k = await device();
      const r = await rig([undefined, k.id], level);
      const gold = await k.gold();
      r.cut(1);
      await r.drop(1);
      await win(r);
      await k.app.collectLate(await r.reload(1));
      const once = await k.gold();
      expect(once).toBeGreaterThan(gold);
      expect((await k.granted()).filter((x) => x.startsWith('run:hold-hai-den-'))).toHaveLength(1);
      await k.app.collectLate(await r.reload(1));
      expect(await k.gold()).toBe(once);
    });

    it('màn chơi đã trả thưởng giữ (số vòng ở máy khách có thể khác): không trả lần hai', async () => {
      const k = await device();
      await k.app.enterVillage(k.id);
      await k.app.claim({ kind: 'hold', mode: 'gate', key: 'run:hold-zz-1:win' });
      const gold = await k.gold();
      const rw = [{ n: 3, e: { type: 'runFacts', regionId: 'forest', level: 5, chestsTotal: 0, chestsOpened: 0, questsTotal: 0, questsDone: 0, down: [], elite: {}, round: 2 } }];
      await k.app.partyResult({ why: 'win', level: 'hold:gate:forest:x1', seed: 'zz', seat: 1, rw });
      expect(await k.gold()).toBe(gold);
    });
  });

  describe('V-2, V-3: đội trưởng mất hẳn sau khi thắng', () => {
    it('bé thiếu thưởng lên làm chủ: bạn giữ sổ gửi cho', async () => {
      const k = await device();
      const r = await rig([undefined, k.id]);
      await lose(r);
      await r.drop(0);
      r.sessions[0]!.conn.stop();
      const s = await r.reload(1);
      await hostGone(r, 1);
      expect(isHost(s)).toBe(true);
      await k.app.collectLate(s);
      expect(await k.granted()).toEqual([...KEYS].sort());
    });

    it('bạn giữ sổ lên làm chủ: gửi cho bé đang ở sảnh', async () => {
      const k = await device();
      const r = await rig([undefined, undefined, k.id]);
      await lose(r, 2);
      await r.drop(0);
      r.sessions[0]!.conn.stop();
      const s = await r.reload(2);
      await hostGone(r, 1);
      expect(isHost(r.sessions[1]!)).toBe(true);
      await k.app.collectLate(s);
      expect(await k.granted()).toEqual([...KEYS].sort());
    });

    it('bé thiếu thưởng lên làm chủ: nhận cả thưởng nhiệm vụ đội (K-312 S-2)', async () => {
      const k = await device();
      const r = await rig([undefined, k.id]);
      r.cut(1);
      rewards(r);
      for (const seat of [0, 1, 2]) tryAll(r.world(0), seat);
      await r.tick(10);
      await r.drop(1);
      await win(r);
      await r.drop(0);
      r.sessions[0]!.conn.stop();
      const s = await r.reload(1);
      await hostGone(r, 1);
      expect(isHost(s)).toBe(true);
      await k.app.collectLate(s);
      await flush();
      expect(await k.granted()).toContain('story:coop_forest');
    });

    it.each([1, 2])('chỉ rớt mạng (màn chơi còn), máy %i lên làm chủ: bé vẫn nhận thưởng và tin thắng', async (to) => {
      const r = await rig();
      await lose(r);
      await r.drop(0);
      r.sessions[0]!.conn.stop();
      await r.back();
      await hostGone(r, to);
      await vi.advanceTimersByTimeAsync(30_000);
      await flush();
      expect(paid(r, 1)).toEqual(TYPES);
      expect(r.seen[1]!.filter((e) => e === 'END')).toHaveLength(1);
    });

    it('chủ phòng không nhận sổ của ván khác', async () => {
      const k = await device();
      const r = await rig([undefined, k.id]);
      await lose(r);
      await r.drop(0);
      r.sessions[0]!.conn.stop();
      const s = await r.reload(1);
      await hostGone(r, 1);
      s.takeResult();
      const c = r.sessions[2]!;
      c.sendApp({ k: 'end', why: 'win', g: 'van-khac', rw: [{ n: 3, e: { type: 'chestOpened', spawnId: 'x' } }] }, s.room.me);
      await flush();
      expect(s.takeResult()).toBeNull();
    });
  });

  it('V-4: đội thắng khi màn chơi đang tải: màn dựng xong vẫn nhận thưởng rồi tin thắng', async () => {
    const r = await rig();
    r.cut(1);
    rewards(r);
    await r.tick(10);
    await r.drop(1);
    // trang tải lại: có PartyContext nhưng màn chơi chưa đăng ký nghe
    const s = await r.reload(1);
    const c = new PartyContext(s, partyInfoFromSession(s)!, [], { now: () => 1 });
    await win(r);
    const got: string[] = [];
    c.onEnd((w) => got.push('END ' + w));
    c.onReward((e) => got.push(e.type));
    await flush();
    expect(got.filter((x) => x !== 'END win').sort()).toEqual(TYPES);
    expect(got.at(-1)).toBe('END win');
  });

  it('cỡ tin xấu nhất với 6 bé vẫn dưới 16 KB', () => {
    const names = content.quests.templates.map((t) => t.id);
    const L = new RewardLog();
    const all = [0, 1, 2, 3, 4, 5];
    const ev: SimEvent[] = [];
    for (let i = 0; i < 60; i++) ev.push({ type: 'enemyDefeated', uid: 1000 + i, enemyId: 'enchanted_training_dummy', spawnId: `spawner_long_name_${i}:r${i}`, level: 100, elite: true, x: 12345.67, y: 12345.67, credit: all, rewardPct: 0.25, noLoot: true } as never);
    for (let i = 0; i < 40; i++) ev.push({ type: 'questComplete', questId: `quest_${i}`, templateId: names[i % names.length]!, difficulty: 'very_hard', name: 'Tìm chìa khoá của Người Gác Đèn ở Lâu Đài Nhật Nguyệt', credit: all } as never);
    L.note(ev, 6);
    const elite = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`hunt_target_${i}`, 'very_hard']));
    const rw = L.final(6, { regionId: 'sun_moon_castle', level: 100, chestsTotal: 30, chestsOpened: 30, questsTotal: 10, questsDone: 10, elite, round: 999 });
    const q = Array.from({ length: 8 }, (_, i) => `MQ${i}`.padEnd(64, 'x'));
    const bytes = (o: unknown) => new TextEncoder().encode(JSON.stringify(o)).length;
    expect(bytes({ t: 'm', to: 5, d: { k: 'end', why: 'quit', g: 'x'.repeat(200), q, rw } })).toBeLessThan(16 * 1024);
    expect(bytes({ t: 'm', to: 5, d: { k: 'snap', n: 99999, full: true, d: { tick: 999999, t: 9999999.99 }, rw: L.dump() } })).toBeLessThan(16 * 1024);
  });
});
