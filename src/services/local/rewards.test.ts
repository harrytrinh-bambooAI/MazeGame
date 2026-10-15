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
  it('mỗi chiến thắng: ≥ 2 mảnh + 1 huy hiệu bảo đảm; lõi ~20% độc lập', async () => {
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
    expect(cores / N).toBeGreaterThan(0.16);
    expect(cores / N).toBeLessThan(0.24);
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
      const c = await svc.createCharacter({ name: 'X', classId, gender: 'male' }, { starterKit: true });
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
