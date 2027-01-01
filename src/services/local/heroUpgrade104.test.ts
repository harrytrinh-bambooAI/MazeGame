// K-260101-104 DN-13 · AC-100-2-1, 100-4: bản lưu THẬT do mã v0.9.6, 0.9.8, 0.9.9 xuất ra: mở ở bản mở đổi nghề giữ nguyên; đổi sang nghề mới rồi đổi về không mất gì.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ClassId } from '@/content';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { SaveBundle, SaveData } from '@/storage/types';
import v4 from './fixtures/save-v096-v4.json';
import v5 from './fixtures/save-v098-v5.json';
import v6 from './fixtures/save-v099-v6.json';
import { LocalGameService } from './LocalGameService';
import { content, now } from './testkit';

const LOCKED = [...HERO_GATE.locked];
beforeEach(() => {
  HERO_GATE.live = true;
  HERO_GATE.locked.clear();
});
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

describe.each([
  ['0.9.6', v4],
  ['0.9.8', v5],
  ['0.9.9', v6],
] as const)('bản lưu %s', (_v, file) => {
  it.each(['assassin', 'alchemist', 'beastmaster'] as ClassId[])('mọi bé: sang %s rồi về nghề cũ, nghề / đồ / vàng như trong tệp', async (classId) => {
    const storage = new MemoryStorage();
    const svc = new LocalGameService(storage, content, { allowDev: true, now });
    await svc.init();
    await svc.importSave(JSON.stringify(file));
    const old = (file as unknown as SaveBundle).data as SaveData;
    let n = 0;
    for (const was of old.characters) {
      await svc.openCharacter(was.id);
      const change = (to: ClassId, kid?: 'sua') => svc.dispatch({ type: 'character.change', charId: was.id, requestId: `r${n++}`, classId: to, levelId: 'village', ...(kid && { kid }) } as never);
      const open = svc.view(was.id)!.character;
      expect([open.classId, open.gold, open.level, open.equipment]).toEqual([was.classId, was.gold, was.level, was.equipment]);
      expect((await change(classId, 'sua')).ok).toBe(true);
      expect(svc.view(was.id)!.character.classId).toBe(classId);
      expect((await change(was.classId)).ok).toBe(true);
      const back = svc.view(was.id)!.character;
      for (const k of ['classId', 'gender', 'name', 'level', 'exp', 'gold', 'equipment', 'petId'] as const) expect(back[k], `${was.name}.${k}`).toEqual(was[k]);
      for (const f of Object.keys(was.flags)) expect(back.flags[f], f).toBe(was.flags[f]);
    }
    const data = await storage.exportData();
    for (const i of old.items) expect(data.items.find((x) => x.id === i.id), i.templateId).toEqual(i);
    for (const s of old.stacks) expect(data.stacks).toContainEqual(s);
  });
});
