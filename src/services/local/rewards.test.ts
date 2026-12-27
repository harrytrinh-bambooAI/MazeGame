import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

async function setup() {
  const svc = new LocalGameService(new MemoryStorage(), getContent(), { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  return { svc, charId: c.id };
}

const claim = (charId: string, source: object) => ({ type: 'reward.claim', charId, requestId: newRequestId(), source });

describe('reward.claim', () => {
  it('LOOT-01 · hạ quái tự nhận EXP và vàng', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<{ exp: number; gold: number }>(
      claim(charId, { kind: 'enemy', key: 'm1:e1', enemyId: 'moss_wolf', level: 1 }),
    );
    expect(r.ok && r.value.exp).toBe(22);
    expect(svc.view(charId)!.character.gold).toBe(r.ok ? r.value.gold : -1);
  });

  it('LOOT-02 · cùng nguồn chỉ cấp một lần dù khác requestId (tải lại game)', async () => {
    const { svc, charId } = await setup();
    await svc.dispatch(claim(charId, { kind: 'chest', key: 'm1:c1', regionId: 'forest', level: 3 }));
    const gold = svc.view(charId)!.character.gold;
    const again = await svc.dispatch<{ duplicate: boolean }>(
      claim(charId, { kind: 'chest', key: 'm1:c1', regionId: 'forest', level: 3 }),
    );
    expect(again.ok && again.value.duplicate).toBe(true);
    expect(svc.view(charId)!.character.gold).toBe(gold);
  });

  it('MAP-01 · cấp quái bị kẹp vào khoảng của vùng', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<{ exp: number }>(claim(charId, { kind: 'enemy', key: 'x', enemyId: 'moss_wolf', level: 99 }));
    expect(r.ok && r.value.exp).toBe(22 + 9 * 9); // cấp 10 là trần Rừng
  });

  it('từ chối quái không tồn tại', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch(claim(charId, { kind: 'enemy', key: 'y', enemyId: 'dragon', level: 1 }));
    expect(r.ok).toBe(false);
  });
});

describe('reward.claim — boss (Input 16.5)', () => {
  it('mỗi chiến thắng: ≥ 2 mảnh + 1 huy hiệu bảo đảm; lõi theo coreChance, độc lập', async () => {
    const { svc, charId } = await setup();
    let cores = 0;
    const N = 1_500;
    for (let i = 0; i < N; i++) {
      const r = await svc.dispatch<{ stacks: { key: string; qty: number }[]; items: unknown[] }>(
        claim(charId, { kind: 'boss', key: `run${i}:boss`, bossId: 'moss_bear', regionId: 'forest', level: 10 }),
      );
      if (!r.ok) throw new Error(r.error.message);
      const s = Object.fromEntries(r.value.stacks.map((x) => [x.key, x.qty]));
      expect(s['mat:moss_shard']).toBeGreaterThanOrEqual(2);
      expect(s['mat:forest_badge']).toBe(1);
      expect(r.value.items.length).toBeGreaterThanOrEqual(1);
      cores += s['mat:forest_core'] ?? 0;
    }
    const p = getContent().loot.boss.coreChance;
    expect(cores / N).toBeGreaterThan(p - 0.04);
    expect(cores / N).toBeLessThan(p + 0.04);
  }, 60_000);

  it('boss vùng sau: thêm mảnh theo vùng; món bảo đảm đôi khi là món bộ vùng (B10)', async () => {
    const { svc, charId } = await setup();
    const b = getContent().loot.boss;
    let setPieces = 0;
    const N = 300;
    for (let i = 0; i < N; i++) {
      const r = await svc.dispatch<{ stacks: { key: string; qty: number }[]; items: { setId: string | null }[] }>(
        claim(charId, { kind: 'boss', key: `mine${i}:boss`, bossId: 'crystal_crab', regionId: 'crystal_mine', level: 20 }),
      );
      if (!r.ok) throw new Error(r.error.message);
      const s = Object.fromEntries(r.value.stacks.map((x) => [x.key, x.qty]));
      expect(s['mat:crystal_shard']).toBeGreaterThanOrEqual(b.shards[0] + b.shardsPerRegion);
      if (r.value.items[0]?.setId === 'mine_crystal') setPieces++;
    }
    expect(setPieces / N).toBeGreaterThan(b.regionSetChance - 0.08);
  }, 60_000);
});

describe('đồ khởi đầu', () => {
  it('mỗi nghề nhận vũ khí đúng loại (+ khiên nếu 1 tay), đã mặc sẵn, chỉ cấp một lần', async () => {
    const svc = new LocalGameService(new MemoryStorage(), getContent(), { allowDev: true });
    await svc.init();
    for (const [classId, weapon, shield] of [
      ['guardian', 'sword', true],
      ['ranger', 'bow', false],
      ['mage', 'wand', true],
    ] as const) {
      const c = await svc.createCharacter({ name: `X-${classId}`, classId, gender: 'male' }, { starterKit: true });
      const v = await svc.openCharacter(c.id);
      const w = v.items.get(v.character.equipment.weapon!)!;
      expect(getContent().itemTemplates.get(w.templateId)!.weaponType).toBe(weapon);
      expect(!!v.character.equipment.shield).toBe(shield);
      expect(w.source).toBe('STARTER');
      const again = await svc.dispatch<{ itemIds: string[] }>({ type: 'character.starterKit', charId: c.id, requestId: newRequestId() });
      expect(again.ok && again.value.itemIds).toEqual([]);
    }
  });
});

describe('thưởng nhiệm vụ', () => {
  it('độ khó cao thưởng nhiều hơn (×1 / ×1,25 / ×1,5), mỗi nhiệm vụ chỉ một lần', async () => {
    const { svc, charId } = await setup();
    const exps: number[] = [];
    for (const difficulty of ['medium', 'hard', 'very_hard']) {
      const r = await svc.dispatch<{ exp: number; items: unknown[] }>(
        claim(charId, { kind: 'quest', key: `q:${difficulty}`, templateId: 'light_maze', difficulty, regionId: 'forest', level: 3 }),
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        exps.push(r.value.exp);
        expect(r.value.items.length).toBeGreaterThanOrEqual(1); // rương nhiệm vụ = bảng kho báu, luôn có đồ
      }
    }
    expect(exps[1]! / exps[0]!).toBeCloseTo(1.25, 1);
    expect(exps[2]! / exps[0]!).toBeCloseTo(1.5, 1);
    const again = await svc.dispatch<{ duplicate: boolean }>(
      claim(charId, { kind: 'quest', key: 'q:medium', templateId: 'light_maze', difficulty: 'medium', regionId: 'forest', level: 3 }),
    );
    expect(again.ok && again.value.duplicate).toBe(true);
  });
});

describe('pet', () => {
  it('khóa trước cấp 10; từ cấp 10 chọn miễn phí và đổi được', async () => {
    const { svc, charId } = await setup();
    const early = await svc.dispatch({ type: 'pet.choose', charId, requestId: newRequestId(), petId: 'fox' });
    expect(early).toMatchObject({ ok: false, error: { code: 'LOCKED' } });
    await svc.dispatch({ type: 'dev.grant', charId, requestId: newRequestId(), exp: 20_000 });
    const gold = svc.view(charId)!.character.gold;
    expect((await svc.dispatch({ type: 'pet.choose', charId, requestId: newRequestId(), petId: 'fox' })).ok).toBe(true);
    expect((await svc.dispatch({ type: 'pet.choose', charId, requestId: newRequestId(), petId: 'turtle' })).ok).toBe(true);
    expect(svc.view(charId)!.character).toMatchObject({ petId: 'turtle', gold });
  });
});

describe('thưởng nhiệm vụ cốt truyện (Story/)', () => {
  type R = { duplicate: boolean; exp: number; baseGold: number; items: { slot: string; rarity: string; level: number; name: string; templateId: string }[]; stacks: { key: string; qty: number }[] };
  const story = (storyId: string) => ({ kind: 'story', key: `story:${storyId}`, storyId });
  const mains = getContent().story.quests.filter((q) => q.kind === 'main').map((q) => q.id);
  /** Làm tuần tự tuyến chính tới trước `id` (đủ tiền đề + cấp như đường chuẩn). */
  async function chainTo(svc: LocalGameService, charId: string, id: string) {
    for (const q of mains.slice(0, mains.indexOf(id))) await svc.dispatch(claim(charId, story(q)));
  }

  it('EXP/vàng cố định đúng bản gốc, cờ hoàn thành, chỉ một lần', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<R>(claim(charId, story('MQ01-01')));
    expect(r.ok && [r.value.exp, r.value.baseGold]).toEqual([150, 10]);
    const c = svc.view(charId)!.character;
    expect(c.flags['story:MQ01-01']).toBe(true);
    expect(c.flags['ally:ti_tach']).toBe(true);
    expect(c.gold).toBe(10);
    const again = await svc.dispatch<R>(claim(charId, story('MQ01-01')));
    expect(again.ok && again.value.duplicate).toBe(true);
    expect(svc.view(charId)!.character.gold).toBe(10);
  });

  it('chuỗi MQ chặng 1 → cấp 5 đúng như hồ sơ (1.100 EXP)', async () => {
    const { svc, charId } = await setup();
    for (const id of ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04']) await svc.dispatch(claim(charId, story(id)));
    expect(svc.view(charId)!.character.level).toBe(5);
  });

  it('không nhận thưởng khi chưa đủ tiền đề (bible 4.1)', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch(claim(charId, story('MQ01-04')));
    expect(r.ok).toBe(false);
  });

  it('dưới cấp tối thiểu: chơi một mình bị chặn LOCKED, đội Cốt truyện (party) vẫn được ghi nhiệm vụ', async () => {
    const { svc, charId } = await setup();
    // Bé cấp 1 đã có cờ MQ01-01 (vd. vào đội từ máy khác) nhưng chưa đủ cấp 2 của MQ01-02.
    await svc.dispatch({ type: 'cheat.apply', charId, requestId: newRequestId(), ops: [{ op: 'flag', flag: 'story:MQ01-01' }] });
    const q = getContent().storyById.get('MQ01-02')!;
    expect(svc.view(charId)!.character.level).toBeLessThan(q.minLevel);
    const solo = await svc.dispatch(claim(charId, story('MQ01-02')));
    expect(!solo.ok && solo.error.code).toBe('LOCKED');
    const team = await svc.dispatch<R>(claim(charId, { ...story('MQ01-02'), party: true }));
    expect(team.ok && team.value.duplicate).toBe(false);
    expect(svc.view(charId)!.character.flags['story:MQ01-02']).toBe(true);
  });

  it('đội Cốt truyện vẫn đòi tiền đề (không nhảy cóc)', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch(claim(charId, { ...story('MQ01-04'), party: true }));
    expect(r.ok).toBe(false);
  });

  it('quà mốc MQ01-04 (bible 7.1): Vũ khí Dẫn Lối "Mầm Sáng" + mũ + áo xanh cấp 5, nguồn QUEST; khóa sai bị từ chối', async () => {
    const { svc, charId } = await setup();
    await chainTo(svc, charId, 'MQ01-04');
    const r = await svc.dispatch<R>(claim(charId, story('MQ01-04')));
    expect(r.ok && r.value.items.map((i) => i.slot).sort()).toEqual(['armor', 'helmet', 'weapon']);
    const items = r.ok ? r.value.items : [];
    expect(items.every((i) => i.rarity === 'uncommon' && i.level === 5)).toBe(true);
    expect(items.find((i) => i.slot === 'weapon')).toMatchObject({ templateId: 'guide_sword', name: 'Kiếm Dẫn Lối · Mầm Sáng' });
    const view = svc.view(charId)!;
    expect([...view.items.values()].filter((i) => i.source === 'QUEST')).toHaveLength(3);
    const bad = await svc.dispatch(claim(charId, { kind: 'story', key: 'story:khac', storyId: 'MQ01-04' }));
    expect(bad.ok).toBe(false);
  });

  it('cả tuyến chính: đủ bảng quà mốc, bộ theo nghề đạt 6 món ở MQ08-04, bạch kim chỉ 1 vũ khí ở MQ10-04', async () => {
    const { svc, charId } = await setup();
    const got: Record<string, R['items']> = {};
    for (const id of mains) {
      const r = await svc.dispatch<R>(claim(charId, story(id)));
      if (r.ok) got[id] = r.value.items;
    }
    expect(svc.view(charId)!.character.level).toBe(50);
    expect(got['MQ08-04']!.filter((i) => i.slot !== 'weapon')).toHaveLength(6);
    const view = svc.view(charId)!;
    const set40 = [...view.items.values()].filter((i) => i.setId === 'dawn_guard' && i.level === 40);
    expect(set40).toHaveLength(6);
    expect(got['MQ10-04']!.map((i) => [i.slot, i.rarity])).toEqual([['weapon', 'mythic']]);
    expect(got['MQ10-03']!.every((i) => i.level === 50 && i.rarity === 'legendary')).toBe(true);
  });

  it('gói kỹ năng chờ nghi thức (bible 4.3): đủ cấp 20 nhờ side vẫn chưa có gói I cho tới khi xong MQ04-04', async () => {
    const { svc, charId } = await setup();
    await chainTo(svc, charId, 'MQ04-04');
    await svc.dispatch({ type: 'dev.grant', charId, requestId: newRequestId(), exp: 20_000 });
    const content = getContent();
    const { skillsFor } = await import('@/domain/character/skills');
    let c = svc.view(charId)!.character;
    expect(c.level).toBeGreaterThanOrEqual(20);
    expect(skillsFor(content, c.classId, c.level, c.flags).K?.unlock).toBe('skill_k_intro');
    await svc.dispatch(claim(charId, story('MQ04-04')));
    c = svc.view(charId)!.character;
    expect(skillsFor(content, c.classId, c.level, c.flags).K?.unlock).toBe('pack_1');
  });

  it('thưởng lần đầu nhánh Canh đèn: +2 Mảnh Rêu Sáng, +1 Huy hiệu Rừng', async () => {
    const { svc, charId } = await setup();
    await chainTo(svc, charId, 'MQ03-01');
    const r = await svc.dispatch<R>(claim(charId, story('SQ-CANH-01')));
    const s = Object.fromEntries((r.ok ? r.value.stacks : []).map((x) => [x.key, x.qty]));
    expect(s).toMatchObject({ 'mat:moss_shard': 2, 'mat:forest_badge': 1 });
  });

  /** Đủ điều kiện nhận `id`: làm tuần tự MQ tới khi đủ cấp + tiền đề, làm cả SQ tiền đề (đệ quy). */
  async function readyFor(svc: LocalGameService, charId: string, id: string) {
    const content = getContent();
    const q = content.storyById.get(id)!;
    for (const p of q.prereq) {
      if (svc.view(charId)!.character.flags[`story:${p}`]) continue;
      await readyFor(svc, charId, p);
      await svc.dispatch(claim(charId, story(p)));
    }
    for (const m of mains) {
      const c = svc.view(charId)!.character;
      if (c.level >= q.minLevel) break;
      if (!c.flags[`story:${m}`]) await svc.dispatch(claim(charId, story(m)));
    }
  }

  it('rương "chọn 1" (bible 8.2): chỉ nhận đúng lựa chọn; trang sách thành vật phẩm; lựa chọn lạ bị từ chối', async () => {
    const { svc, charId } = await setup();
    await readyFor(svc, charId, 'SQ-BANDO-02');
    const bad = await svc.dispatch(claim(charId, { ...story('SQ-BANDO-02'), pick: 'weapon' }));
    expect(bad.ok).toBe(false);
    const r = await svc.dispatch<R>(claim(charId, { ...story('SQ-BANDO-02'), pick: 'pages:3' }));
    expect(r.ok && r.value.items).toHaveLength(0);
    const s = Object.fromEntries((r.ok ? r.value.stacks : []).map((x) => [x.key, x.qty]));
    expect(s['page:skill']).toBe(3);
  });

  it('rương chọn món bộ: đúng ô, đúng bộ của nghề', async () => {
    const { svc, charId } = await setup();
    await readyFor(svc, charId, 'SQ-BANDO-02');
    const r = await svc.dispatch<R>(claim(charId, { ...story('SQ-BANDO-02'), pick: 'set:gloves' }));
    expect(r.ok && r.value.items.map((i) => [i.slot, i.templateId])).toEqual([['gloves', 'set_dawn_guard_gloves']]);
  });

  it('EP01: sau MQ10-04, gặp ba người ở làng rồi mới hoàn thành; 0 EXP, danh hiệu', async () => {
    const { svc, charId } = await setup();
    for (const id of mains) await svc.dispatch(claim(charId, story(id)));
    const mark = (m: string) => svc.dispatch({ type: 'story.mark', charId, requestId: newRequestId(), storyId: 'EP01', mark: m });
    for (const m of ['bao', 'thiet', 'da']) expect((await mark(m)).ok).toBe(true);
    const r = await svc.dispatch<R>(claim(charId, story('EP01')));
    expect(r.ok && r.value.exp).toBe(0);
    expect(svc.view(charId)!.character.flags['title:nguoi_mo_loi']).toBe(true);
  });

  it('EP01 chưa nhận được trước khi xong chiến dịch', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch({ type: 'story.mark', charId, requestId: newRequestId(), storyId: 'EP01', mark: 'bao' });
    expect(r.ok).toBe(false);
  });
});

describe('Lô 1 · rơi nguyên liệu vùng (Input 16.5)', () => {
  it('TC-M4X-08-2: quái thường và tinh anh vùng 2–5 không bao giờ rơi Mảnh/Lõi vùng; chỉ boss rơi', async () => {
    const content = getContent();
    const { svc, charId } = await setup();
    const regionMats = new Set<string>();
    for (const m of content.materialsByRegion.values()) for (const x of [m.shard, m.core]) regionMats.add(`mat:${x.id}`);
    expect(regionMats.size).toBeGreaterThanOrEqual(10);
    const N = 60;
    for (const r of content.regions.filter((x) => x.levelRange && x.index >= 2)) {
      const enemies = [...content.enemies.values()].filter((e) => e.regionId === r.id);
      expect(enemies.length, r.id).toBeGreaterThan(0);
      for (const e of enemies)
        for (let i = 0; i < N; i++) {
          const out = await svc.dispatch<{ stacks: { key: string; qty: number }[] }>(
            claim(charId, { kind: 'enemy', key: `${r.id}:${e.id}:${i}`, enemyId: e.id, level: r.levelRange![1], elite: i % 2 === 1 }),
          );
          if (!out.ok) throw new Error(out.error.message);
          for (const s of out.value.stacks) expect(regionMats.has(s.key), `${e.id} rơi ${s.key}`).toBe(false);
        }
      // Đối chứng: boss của vùng thì rơi mảnh vùng.
      const b = await svc.dispatch<{ stacks: { key: string; qty: number }[] }>(
        claim(charId, { kind: 'boss', key: `${r.id}:boss`, bossId: r.bossId, regionId: r.id, level: r.levelRange![1] }),
      );
      if (!b.ok) throw new Error(b.error.message);
      expect(b.value.stacks.some((s) => s.key === `mat:${content.materialsByRegion.get(r.id)!.shard.id}`)).toBe(true);
    }
  }, 60_000);
});

describe('reward.claim — quái hồi (PARTY-MAP-01/04)', () => {
  it('rewardPct 0,5: EXP/vàng một nửa; quái thường vẫn 100 %', async () => {
    const { svc, charId } = await setup();
    const full = await svc.dispatch<{ exp: number; gold: number }>(claim(charId, { kind: 'enemy', key: 'a:e1', enemyId: 'moss_wolf', level: 1 }));
    const half = await svc.dispatch<{ exp: number; gold: number }>(
      claim(charId, { kind: 'enemy', key: 'a:e1:r1', enemyId: 'moss_wolf', level: 1, rewardPct: 0.5, noLoot: true }),
    );
    expect(full.ok && full.value.exp).toBe(22);
    expect(half.ok && half.value.exp).toBe(11);
    if (!half.ok || !full.ok) throw new Error('claim lỗi');
    expect(half.value.gold).toBeLessThanOrEqual(Math.ceil(full.value.gold * 0.5) + 2);
  });

  it('noLoot: không rơi đồ/nguyên liệu và không đếm Sổ Quái; quái thường thì đếm', async () => {
    const { svc, charId } = await setup();
    for (let i = 0; i < 60; i++)
      await svc.dispatch(claim(charId, { kind: 'enemy', key: `r${i}:r1`, enemyId: 'moss_wolf', level: 1, rewardPct: 0.5, noLoot: true }));
    const gear0 = svc.view(charId)!.items.size;
    const r = await svc.dispatch<{ items: unknown[]; stacks: unknown[] }>(claim(charId, { kind: 'enemy', key: 'z:r1', enemyId: 'moss_wolf', level: 1, rewardPct: 0.5, noLoot: true }));
    expect(r.ok && r.value.items.length + r.value.stacks.length).toBe(0);
    expect(svc.view(charId)!.items.size).toBe(gear0);
    expect(svc.view(charId)!.character.kills?.moss_wolf ?? 0).toBe(0);
    await svc.dispatch(claim(charId, { kind: 'enemy', key: 'n1', enemyId: 'moss_wolf', level: 1 }));
    expect(svc.view(charId)!.character.kills?.moss_wolf).toBe(1);
  });

  it('rewardPct > 1 bị kẹp về 100 % (không tin client)', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<{ exp: number }>(claim(charId, { kind: 'enemy', key: 'q', enemyId: 'moss_wolf', level: 1, rewardPct: 9 }));
    expect(r.ok && r.value.exp).toBe(22);
  });
});
