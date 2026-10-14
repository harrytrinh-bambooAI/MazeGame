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
