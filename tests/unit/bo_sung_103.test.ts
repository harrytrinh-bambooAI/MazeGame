// TC-103-BO-SUNG (K-260101-444, K-260101-455: S-2-1, S-2-4): Phép Kích Phép tầng 3 (S-1-1) và các tầng / Lối khác (S-1-2). Đường tung chiêu thật: phím K → `world.step`.
import { describe, expect, it, vi } from 'vitest';
import { buildContent, RAW_CONTENT, type SkillDef } from '@/content';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { content, idle, mkWorld } from '@/sim/engines/testkit';
import { getSkill } from '@/sim/skills';
import { NO_INPUT } from '@/sim/types';
import { factories, harness } from '@/services/local/testkit';

const t4on = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const shield = [...content.skills.values()].find((s) => s.behavior === 'shield')!;
const shot = [...content.skills.values()].find((s) => s.behavior === 'power_shot' && typeof s.params['damageMul'] === 'number')!;
const sk = (key: SkillDef['key']): SkillDef => ({ ...shield, id: `t_${key}`, key, cooldownMs: 5000, manaCost: 0 });
const lane = (t: number, c = content) => laneOfLoadout(c, { id: 'phep_kich_phep', t, s: 0 })!;

/** Bé tự tung K `n` lần; trước mỗi lần mọi chiêu đã hồi, mana đầy. Trả về số chiêu nối bắn sau từng lần. */
function chained(l: ReturnType<typeof lane>, n = 6, keys: SkillDef['key'][] = ['K', 'L']) {
  const w = mkWorld({ lanes: [l] });
  const h = w.heroes[0]!;
  h.skills = Object.fromEntries(keys.map((k) => [k, sk(k)]));
  h.mana = h.maxMana = 1e6;
  w.drainEvents();
  return Array.from({ length: n }, () => {
    h.cooldownUntil = {};
    w.step({ ...NO_INPUT, skill: 'K' });
    const got: string[] = [];
    for (let i = 0; i < 120; i++) {
      got.push(...w.drainEvents().flatMap((e) => (e.type === 'skillCast' ? [e.key] : [])));
      idle(w);
    }
    expect(got[0], 'bé tự tung được K').toBe('K');
    return got.length - 1;
  });
}

describe('TC-103S-1-1 · Kích Phép tầng 3: 6 lần tung liền', () => {
  it('TC-103S-1-1: chỉ lần 2, 4, 6 kích chiêu nối (3 lần); chiêu nối không tự đếm tiếp', () => {
    expect(chained(lane(3))).toEqual([0, 1, 0, 1, 0, 1]);
    // Đủ ba chiêu: vẫn chỉ lần chẵn mới nối (mỗi lượt nối đi tiếp K → L → SPACE như trước), chiêu nối không đẩy bộ đếm.
    expect(chained(lane(3), 6, ['K', 'L', 'SPACE'])).toEqual([0, 2, 0, 2, 0, 2]);
  });

  it('TC-103S-1-1: sát thương chiêu nối vẫn ×2', () => {
    const release = vi.spyOn(getSkill('power_shot'), 'release');
    const w = mkWorld({ lanes: [lane(3)] });
    const h = w.heroes[0]!;
    h.skills = { K: sk('K'), L: { ...shot, key: 'L', cooldownMs: 0, manaCost: 0 } };
    h.mana = h.maxMana = 1e6;
    w.engines!.onCast(w, h, h.skills.K!);
    w.engines!.onCast(w, h, h.skills.K!);
    idle(w);
    expect(release.mock.calls[0]![1].params['damageMul']).toBe((shot.params['damageMul'] as number) * 2);
    release.mockRestore();
  });
});

describe('TC-103S-1-2 · tầng khác và Lối khác không đổi', () => {
  it.each([
    [0, [0, 0, 1, 0, 0, 1]],
    [1, [0, 1, 0, 1, 0, 1]],
    [2, [0, 1, 0, 1, 0, 1]],
    [4, [1, 1, 1, 1, 1, 1]],
  ])('TC-103S-1-2: tầng %i', (t, want) => {
    expect(chained(lane(t, t4on))).toEqual(want);
  });

  it('TC-103S-1-2: ngưỡng của 5 Lối còn lại giữ số trước thẻ 431', () => {
    const got = Object.fromEntries(content.engines.lanes.filter((l) => l.id !== 'phep_kich_phep').map((l) => [l.id, l.tiers.map((t) => [t.params['threshold'] ?? null, t.params['onCast'] ?? null, t.params['onKill'] ?? null])]));
    const stack = (...n: number[]) => n.map((x) => [x, null, null]);
    const none = Array(5).fill([null, null, null]);
    expect(got).toEqual({ khien_day_len: stack(4, 4, 3, 2, 6), set_nhay: none, dau_chong: stack(1, 1, 1, 1, 1), giao_xuyen_nay: none, ha_mot_no_nhieu: Array(5).fill([null, null, 1]) });
  });
});

/** Một máy, bé A và bé B, kho ghi bản sao chậm `ms`. */
async function twoKids(make: (typeof factories)[number]['make']) {
  const storage = await make();
  const a = await harness(storage);
  const svc = a.svc;
  const charB = (await svc.createCharacter({ name: 'Bạn', classId: 'mage', gender: 'male' })).id;
  await svc.openCharacter(charB);
  let seq = 0;
  const ok = async <R>(type: string, args: Record<string, unknown>) => {
    const r = await svc.dispatch({ type, charId: charB, requestId: `s2-${++seq}`, ...args });
    if (!r.ok) throw new Error(`${type}: ${r.error.message}`);
    return r.value as R;
  };
  const write = storage.writeBackup.bind(storage);
  const gate: { during: (() => Promise<unknown>)[]; ms: number } = { during: [], ms: 20 };
  // Mỗi lượt ghi bản sao chậm: việc của bé B chạy đúng lúc lượt đó đang treo.
  storage.writeBackup = async (x) => {
    await gate.during.shift()?.();
    await new Promise((r) => setTimeout(r, gate.ms));
    return write(x);
  };
  const row = async (id: string) => (await storage.listCharacters()).find((c) => c.id === id)!;
  const owns = async (id: string) => (await storage.exportData()).items.filter((i) => i.charId === charB && i.id === id && i.state === 'OWNED').length;
  /** Bé B nhận vàng rồi bán một món vừa nhận; trả về số vàng và mã món phải còn đúng sau lượt nhận bản lưu. */
  const play = async () => {
    const { itemIds } = await ok<{ itemIds: string[] }>('dev.grant', { gold: 7, items: [{ templateId: 'forest_sword', level: 1, rarity: 'common' }] });
    await ok('item.sell', { itemIds, confirm: true });
    return itemIds[0]!;
  };
  /** Bản máy chủ của bé A: vàng 999. */
  const pull = async () => {
    const snap = JSON.parse(await svc.exportCharacter(a.charId)) as { character: { gold: number } };
    return () => svc.importCharacter(JSON.stringify({ ...snap, character: { ...snap.character, gold: 999 } }), { unchangedFrom: snap });
  };
  return { storage, svc, charA: a.charId, charB, gate, play, pull, row, owns };
}

describe.each(factories)('TC-103S-2 · nhận bản lưu không nuốt việc của bé khác ($name)', ({ make }) => {
  it.each([
    ['TC-103S-2-1', false],
    ['TC-103S-2-4', true],
  ] as const)('%s: A là bản máy chủ, B giữ đủ lệnh vừa ghi, 12 lượt không mất lần nào (đang sao lưu dở: %s)', async (_, busy) => {
    const t = await twoKids(make);
    for (let round = 0; round < 12; round++) {
      const receive = await t.pull();
      const before = (await t.row(t.charB)).gold;
      let sold = '';
      let got = 0;
      const during = async () => {
        sold = await t.play();
        got = (await t.row(t.charB)).gold - before;
      };
      t.gate.ms = 5 + round * 3;
      // 2-4: một lượt sao lưu đang treo sẵn, lượt nhận xếp hàng sau nó → cửa sổ dài hơn; bé B ghi trong lượt đang treo.
      t.gate.during = [during];
      const running = busy ? t.svc.backupNow() : undefined;
      await receive();
      await running;
      expect(got, `lượt ${round}: bé B đã nhận vàng và bán`).toBeGreaterThan(7);
      expect([(await t.row(t.charA)).gold, (await t.row(t.charB)).gold, await t.owns(sold)], `lượt ${round}`).toEqual([999, before + got, 0]);
    }
  }, 60_000);
});
