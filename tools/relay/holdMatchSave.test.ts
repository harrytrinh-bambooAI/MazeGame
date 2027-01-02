// K-260101-258 · ba AC «Giữ Cổng» chưa có bài riêng: 2-7 (không nhiệm vụ nào tiến bước), 5-6 (bình đã uống là đã dùng), 6-3 (thưởng như nhau).
// Ván thật trong sim + lệnh thật của dịch vụ lưu, gửi đúng như màn chơi gửi (MazeScene: mỗi quái bị hạ một lệnh `enemy`, thắng thì một lệnh `hold`).
import { newRequestId } from '@/core/ids';
import { HOLD_LAYOUT as L } from '@/sim/holdMap';
import { at, content, mk, run } from '@/sim/holdTestKit';
import { holdOf } from '@/sim/mechanisms/hold';
import type { SimEvent } from '@/sim/types';
import { STEP_MS, type World } from '@/sim/world';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from '../../src/services/local/LocalGameService';

async function kid(level: number) {
  const storage = new MemoryStorage();
  const svc = new LocalGameService(storage, content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  await svc.dispatch({ type: 'cheat.apply', charId: c.id, requestId: newRequestId(), ops: [{ op: 'level', value: level }] });
  const cmd = async <T>(type: string, rest: object): Promise<T> => {
    const r = await svc.dispatch<T>({ type, charId: c.id, requestId: newRequestId(), ...rest } as never);
    if (!r.ok) throw new Error(r.error.message);
    return r.value;
  };
  /** Bản lưu sau khi tải lại trang. */
  const saved = async () => {
    const s = new LocalGameService(storage, content, { allowDev: true });
    await s.init();
    await s.openCharacter(c.id);
    return s.view(c.id)!;
  };
  return { cmd, saved, ch: () => svc.view(c.id)!.character };
}
type Kid = Awaited<ReturnType<typeof kid>>;

/** Chơi trọn một ván: thắng = hạ hết 3 đợt + boss nhỏ; thua = hạ đợt 1 rồi cổng hết máu. Trả mọi sự kiện. */
function play(w: World, end: 'won' | 'lost'): SimEvent[] {
  const h = holdOf(w);
  const events: SimEvent[] = [];
  const tick = (ms: number) => events.push(...run(w, ms));
  w.heroes.forEach((x) => ((x.pos = at(L.zones.shield[0]!.tx, L.zones.shield[0]!.ty)), (x.iframesUntil = 1e12)));
  for (let wave = 0; wave < (end === 'won' ? 4 : 1); wave++) {
    h.go(w);
    tick(STEP_MS);
    for (let i = 0; h.ph === 'wave' || h.ph === 'boss'; i++) {
      for (const e of w.enemies) if (e.alive) w.hitEnemy(e, 1e9, e.pos, 0, 0);
      h.hp = 100;
      tick(500);
      expect(i).toBeLessThan(200);
    }
  }
  if (end === 'lost') {
    h.go(w);
    tick(STEP_MS);
    h.hp = 0;
    tick(2 * STEP_MS);
  }
  expect(h.ph).toBe(end);
  return events;
}

/** Các lệnh thưởng màn chơi gửi cho một ván. */
async function settle(k: Kid, events: SimEvent[], seed: string, end: 'won' | 'lost') {
  const kills = events.filter((e) => e.type === 'enemyDefeated');
  for (const e of kills)
    await k.cmd('reward.claim', { source: { kind: 'enemy', key: `run:${seed}:${e.spawnId}`, enemyId: e.enemyId, level: e.level, elite: e.elite, ...(e.rewardPct !== undefined ? { rewardPct: e.rewardPct } : {}), ...(e.noLoot ? { noLoot: true } : {}) } });
  const paid = end === 'won' ? await k.cmd<{ gold: number; exp: number; items: unknown[]; stacks: unknown[] }>('reward.claim', { source: { kind: 'hold', mode: 'gate', key: `run:hold-${seed}-1:win` } }) : null;
  return { kills: kills.length, paid };
}

describe('AC-102-2-7, 5-6, 6-3 · ván «Giữ Cổng» và bản lưu', () => {
  it('2-7: một ván thắng và một ván thua không đẩy nhiệm vụ, hợp đồng hay nhiệm vụ đội nào', async () => {
    const k = await kid(20);
    const before = structuredClone(k.ch());
    for (const end of ['won', 'lost'] as const) {
      const w = mk(1, { seed: end });
      // Màn giữ không mang nhiệm vụ nào nên không có gì để đếm trong ván.
      expect([w.level.quests ?? [], w.quests]).toEqual([[], []]);
      const events = play(w, end);
      expect(events.filter((e) => e.type === 'questProgress' || e.type === 'questComplete')).toEqual([]);
      const { kills } = await settle(k, events, end, end);
      expect(kills).toBeGreaterThan(0);
    }
    // Sau hai ván: ngoài vàng thưởng, danh hiệu, dấu chống nhận trùng và giờ lưu, nhân vật y nguyên.
    const rest = ({ flags, gold: _g, updatedAt: _u, ...c }: ReturnType<Kid['ch']> & { updatedAt?: unknown }) => ({ ...c, flags: Object.keys(flags).filter((f) => f !== 'title:nguoi_giu_cong').sort() });
    expect(rest(k.ch())).toEqual(rest(before));
  });

  it('5-6: uống 2 trong 3 bình, thua, 🔁 rồi thắng: vẫn còn đúng 1 bình', async () => {
    const k = await kid(5);
    await k.cmd('character.starterKit', {}); // bộ khởi đầu: 3 bình máu
    const potions = async () => (await k.saved()).stacks.get('use:hp_potion')?.qty ?? 0;
    expect(await potions()).toBe(3);
    for (let i = 0; i < 2; i++) await k.cmd('inventory.useConsumable', { consumableId: 'hp_potion' });
    const w = mk(1, { seed: 'thua' });
    await settle(k, play(w, 'lost'), 'thua', 'lost');
    expect(await potions()).toBe(1);
    holdOf(w).retry(w);
    expect(holdOf(w).ph).toBe('prep');
    const { paid } = await settle(k, play(w, 'won'), 'lai', 'won');
    expect(paid!.stacks).toEqual([]);
    expect(await potions()).toBe(1);
  });

  it('6-3: cùng cấp 20, đội 1, 2, 3 bé (đánh, đứng yên, đang ngã): mỗi bé nhận bằng nhau 1050 vàng', async () => {
    const got: number[][] = [];
    for (const n of [1, 2, 3]) {
      const w = mk(n, { seed: `doi${n}` });
      // Bé ghế 0 đánh hết; bé ghế 1 đứng yên; bé ghế 2 đang ngã lúc thắng.
      if (n === 3) w.heroes[2]!.hp = 0;
      const events = play(w, 'won');
      const team: number[] = [];
      for (let seat = 0; seat < n; seat++) {
        const { paid } = await settle(await kid(20), events, `doi${n}`, 'won');
        expect([paid!.exp, paid!.items, paid!.stacks]).toEqual([0, [], []]);
        team.push(paid!.gold);
      }
      got.push(team);
    }
    expect(got).toEqual([[1050], [1050, 1050], [1050, 1050, 1050]]);
  });
});
