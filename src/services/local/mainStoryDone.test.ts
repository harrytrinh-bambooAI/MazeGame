// US-M4X-33 · TC-M4X-33-2 phần dịch vụ: lệnh `story.ending` ghi cờ bền `mainStoryDone` — chỉ sau khi thanh tẩy Rồng; lặp lại không đổi gì.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { MAIN_STORY_DONE } from '@/domain/story/ending';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

async function setup() {
  const storage = new MemoryStorage();
  const svc = new LocalGameService(storage, getContent(), { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  return { svc, storage, charId: c.id };
}
const ending = (svc: LocalGameService, charId: string) => svc.dispatch({ type: 'story.ending', charId, requestId: newRequestId() });

describe('US-M4X-33 · cờ mainStoryDone (dịch vụ)', () => {
  it('TC-M4X-33-2: chưa thanh tẩy Rồng → từ chối; thanh tẩy rồi → ghi cờ bền (mở lại dịch vụ vẫn còn), gọi lại vẫn ok', async () => {
    const { svc, storage, charId } = await setup();
    expect((await ending(svc, charId)).ok).toBe(false);
    expect(svc.view(charId)!.character.flags[MAIN_STORY_DONE]).toBeFalsy();
    const r = await svc.dispatch({
      type: 'reward.claim', charId, requestId: newRequestId(),
      source: { kind: 'boss', key: 'run1:boss', bossId: 'eclipse_dragon', regionId: 'sun_moon_castle', level: 50 },
    });
    expect(r.ok).toBe(true);
    expect((await ending(svc, charId)).ok).toBe(true);
    expect(svc.view(charId)!.character.flags[MAIN_STORY_DONE]).toBe(true);
    expect((await ending(svc, charId)).ok).toBe(true);
    const svc2 = new LocalGameService(storage, getContent(), { allowDev: true });
    await svc2.init();
    await svc2.openCharacter(charId);
    expect(svc2.view(charId)!.character.flags[MAIN_STORY_DONE]).toBe(true);
  });
});
