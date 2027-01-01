import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const content = getContent();

describe('TECH-100 DN-2: qua dịch vụ', () => {
  const setup = async () => {
    let clock = 1;
    const storage = new MemoryStorage();
    const svc = new LocalGameService(storage, content, { allowDev: false, now: () => ++clock });
    await svc.init();
    return { svc, storage };
  };

  it('tạo kèm bé: đồ khởi đầu theo nghề, 3 bình máu một lần, cờ look: còn sau khi mở (AC 1-6)', async () => {
    const { svc } = await setup();
    const plain = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' }, { starterKit: true });
    const withKid = await svc.createCharacter({ name: 'B', classId: 'mage', gender: 'female', kid: 'bo' }, { starterKit: true });
    const a = (await svc.openCharacter(plain.id))!;
    const b = (await svc.openCharacter(withKid.id))!;
    expect(b.character.flags['look:bo']).toBe(true);
    expect(Object.keys(b.character.equipment)).toEqual(Object.keys(a.character.equipment));
    expect(b.stacks.get('use:hp_potion')?.qty).toBe(3);
    await svc.dispatch({ type: 'character.starterKit', charId: withKid.id, requestId: 'again' });
    expect(svc.view(withKid.id)!.stacks.get('use:hp_potion')?.qty).toBe(3);
  });

  it('nhân vật cũ: chỉ mở xem thì không ghi lại bản lưu', async () => {
    const { svc, storage } = await setup();
    await svc.createCharacter({ name: 'Cũ', classId: 'guardian', gender: 'male' }, { starterKit: true });
    const before = structuredClone(await storage.listCharacters());
    await svc.openCharacter(before[0]!.id);
    expect(await storage.listCharacters()).toEqual(before);
  });
});
