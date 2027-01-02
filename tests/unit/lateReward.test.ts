// K-260101-291: tải lại trang khi ván đội đã đóng — vào lại phòng ở sảnh vẫn nhận đủ phần của mình, đúng một lần.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { chainFlag } from '@/domain/quest/chain';
import { storyFlag } from '@/domain/story/story';
import type { LanSession } from '@/net/session';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import type { SimEvent } from '@/sim/types';
import { MemoryStorage } from '@/storage/memoryStorage';
import { flush, rig } from '@/party/coopTestKit';
import { partyRunKey, type LateResult } from '@/party/rewardLog';

type Rig = Awaited<ReturnType<typeof rig>>;
const RUN = partyRunKey('gen:forest:abc12345|s=coop_forest', 'hai-den');
const KEYS = ['run:hai-den:boss', 'run:hai-den:c1', 'run:hai-den:m1', 'run:hai-den:quest:q1', `ff:${RUN}`];

async function kid() {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Sữa', classId: 'mage', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(char.id);
  const me = () => service.view(char.id)!.character;
  const granted = () => KEYS.filter((k) => service.view(char.id)!.grants.has(k));
  return { app, service, id: char.id, me, granted, wallet: () => ({ exp: me().exp, level: me().level, fireflies: me().fireflies ?? 0, flags: Object.keys(me().flags).sort() }) };
}
type Kid = Awaited<ReturnType<typeof kid>>;

/** Đội hạ quái, mở rương, thanh tẩy trùm, xong hợp đồng. */
function rewards(r: Rig, h = 0) {
  const w = r.world(h);
  const at = { x: w.heroes[0]!.pos.x, y: w.heroes[0]!.pos.y };
  const credit = w.creditSeats(at);
  const evs: SimEvent[] = [
    { type: 'enemyDefeated', uid: 999, enemyId: 'leaf_beetle', spawnId: 'm1', level: 5, elite: false, ...at, credit },
    { type: 'chestOpened', spawnId: 'c1', treasure: false, ...at },
    { type: 'bossDefeated', bossId: 'moss_bear', spawnId: 'boss', level: 5, ...at, credit },
    { type: 'questComplete', questId: 'q1', templateId: content.quests.templates[0]!.id, difficulty: 'medium', name: 'Hợp đồng', credit },
  ];
  for (const e of evs) w.emit(e);
}
const win = async (r: Rig, h = 0) => {
  r.ctx[h]!.host!.end('win');
  await flush();
};
/** Bé 1 đứt ngay trước thưởng, đội thắng và đóng ván. */
async function lose(r: Rig) {
  r.cut(1);
  rewards(r);
  await r.tick(10);
  await r.drop(1);
  await win(r);
}
/** Như sảnh khi phiên đổi. */
async function lobby(k: Kid, s: LanSession) {
  expect(s.room.phase).toBe('lobby');
  await k.app.collectLate(s);
}

describe('K-291: tải lại trang sau khi ván đội đã đóng', () => {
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

  it('nhận đủ: quái, rương, trùm, hợp đồng, cổng vùng, đom đóm', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    const before = k.wallet();
    await lose(r);
    await lobby(k, await r.reload(1));
    expect(k.granted()).toEqual(KEYS);
    expect(k.me().exp + k.me().level).toBeGreaterThan(before.exp + before.level);
    expect(k.me().fireflies).toBeGreaterThanOrEqual(2);
    expect(k.me().unlockedRegions).toContain(content.regions.find((x) => x.index === content.regionById.get('forest')!.index + 1)!.id);
  });

  it('nối lại hai lần: đúng một lần', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    await lose(r);
    await lobby(k, await r.reload(1));
    const once = k.wallet();
    await lobby(k, await r.reload(1));
    expect(k.wallet()).toEqual(once);
  });

  it('màn chơi đã đi hết ván thắng rồi mới tải lại: không trả thêm', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    await lose(r);
    await k.service.dispatch({ type: 'character.fireflies', charId: k.id, requestId: 'x', amount: 3, runKey: RUN });
    const before = k.wallet();
    await lobby(k, await r.reload(1));
    expect(k.wallet()).toEqual(before);
  });

  it('chủ phòng đổi giữa ván rồi mới thắng: chủ mới trao đủ, một lần', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    r.cut(1);
    rewards(r);
    await r.tick(10);
    await r.drop(1);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    await r.tick(5);
    expect(r.ctx[2]!.isHost).toBe(true);
    await win(r, 2);
    await lobby(k, await r.reload(1));
    expect(k.granted()).toEqual(KEYS);
  });

  it('đội trưởng rời phòng sau khi ván đóng: đội trưởng mới gửi bù, một lần', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    await lose(r);
    r.sessions[0]!.leave();
    await flush();
    expect(r.sessions[2]!.room.host).toBe(r.sessions[2]!.room.me);
    await lobby(k, await r.reload(1));
    expect(k.granted()).toEqual(KEYS);
    const once = k.wallet();
    await lobby(k, await r.reload(1));
    expect(k.wallet()).toEqual(once);
  });

  it('anh chị em chung máy (nhân vật khác) không nhận hộ; đúng bé vẫn còn', async () => {
    const k = await kid();
    const r = await rig([undefined, 'be-khac']);
    const before = k.wallet();
    await lose(r);
    const s = await r.reload(1);
    await lobby(k, s);
    expect(k.wallet()).toEqual(before);
    expect(s.takeResult('be-khac')?.rw.length).toBeGreaterThan(0);
  });

  it('bé thay chỗ / vào giữa ván (không ngồi từ lúc dựng màn) không nhận bù', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    const before = k.wallet();
    // Chỗ đã lưu của bé vào sau không có dấu `s` (cùng luật N3).
    const old = r.sessions[1] as unknown as { base: { game: string; n: number }; persist(): void };
    old.base = { game: old.base.game, n: old.base.n };
    old.persist();
    await lose(r);
    await lobby(k, await r.reload(1));
    expect(k.wallet()).toEqual(before);
    expect(k.granted()).toEqual([]);
  });

  it('ván nghỉ (không thắng): nhận phần đã làm, không đom đóm, không mở cổng', async () => {
    const k = await kid();
    const r = await rig([undefined, k.id]);
    r.cut(1);
    rewards(r);
    await r.tick(10);
    await r.drop(1);
    r.ctx[0]!.host!.end('quit');
    await flush();
    await lobby(k, await r.reload(1));
    expect(k.granted()).toEqual(KEYS.slice(0, 4));
    expect(k.me().fireflies ?? 0).toBe(0);
    expect(k.me().unlockedRegions).not.toContain(content.regions.find((x) => x.index === content.regionById.get('forest')!.index + 1)!.id);
  });

  it('bước Lời Nhắn: trả thưởng chuỗi lúc thắng, không trả thêm như hợp đồng thường, không nhảy bước', async () => {
    const k = await kid();
    await k.app.claim({ kind: 'story', key: storyFlag('MQ01-01'), storyId: 'MQ01-01' });
    const late: LateResult = {
      why: 'win',
      level: 'gen:forest:zz|q=find_key.medium',
      seed: 'thu',
      seat: 1,
      rw: [
        { n: 3, e: { type: 'questComplete', questId: 'q1', templateId: 'find_key', difficulty: 'medium', name: 'Chìa', credit: [0, 1, 2] } },
        { n: 3, e: { type: 'runFacts', regionId: 'forest', level: 5, chestsTotal: 0, chestsOpened: 0, questsTotal: 1, questsDone: 1, down: [1], elite: {} } },
      ],
    };
    await k.app.partyResult(late);
    await k.app.partyResult(late);
    expect(k.me().flags[chainFlag('L1', 1)]).toBe(true);
    expect(k.me().flags[chainFlag('L1', 2)]).toBeUndefined();
    expect(k.service.view(k.id)!.grants.has('run:thu:quest:q1')).toBe(false);
    expect(k.me().fireflies).toBe(2); // đã gục một lần: mất đom đóm «không ai ngã»
  });
});
