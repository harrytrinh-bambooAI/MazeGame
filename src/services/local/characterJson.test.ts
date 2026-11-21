import { describe, expect, it } from 'vitest';
import { SaveFormatError } from '@/storage/saveBundle';
import { content, factories, now } from './testkit';
import { LocalGameService } from './LocalGameService';

async function setup(make: () => Promise<import('@/storage/types').StorageAdapter>) {
  const storage = await make();
  const svc = new LocalGameService(storage, content, { allowDev: true, now });
  await svc.init();
  const c = await svc.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const other = await svc.createCharacter({ name: 'Anh', classId: 'mage', gender: 'male' }, { starterKit: true });
  return { svc, storage, charId: c.id, otherId: other.id };
}

describe.each(factories)('JSON nhân vật trên $name', ({ make }) => {
  it('xuất → sửa → nhập: dữ liệu đổi, sổ giao dịch và nhân vật khác giữ nguyên', async () => {
    const { svc, storage, charId, otherId } = await setup(make);
    const before = await storage.exportData();
    const text = await svc.exportCharacter(charId);
    const b = JSON.parse(text);
    expect(b.format).toBe('mca-character');
    expect(b.character.id).toBe(charId);
    expect(b.items.length).toBeGreaterThan(0);
    expect(b.items.every((i: { charId: string }) => i.charId === charId)).toBe(true);
    expect(b).not.toHaveProperty('ledger');

    b.character.gold = 777;
    b.character.level = 5;
    const potion = b.stacks.find((x: { key: string }) => x.key === 'use:hp_potion');
    potion.qty = 9;
    const edited = JSON.stringify(b);
    expect(await svc.checkCharacter(edited)).toEqual({ id: charId, name: 'Bé', replaces: true });
    await svc.importCharacter(edited);

    const v = await svc.openCharacter(charId);
    expect(v.character.gold).toBe(777);
    expect(v.character.level).toBe(5);
    const after = await storage.exportData();
    expect(after.ledger).toEqual(before.ledger);
    expect(after.characters.find((c) => c.id === otherId)).toEqual(before.characters.find((c) => c.id === otherId));
    expect(after.items.filter((i) => i.charId === otherId)).toEqual(before.items.filter((i) => i.charId === otherId));
    // Xuất lại = đúng như đã nhập (trừ thời điểm xuất).
    const again = JSON.parse(await svc.exportCharacter(charId));
    expect({ ...again, exportedAt: 0 }).toEqual({ ...JSON.parse(edited), exportedAt: 0 });
    expect(v.stacks.get('use:hp_potion')?.qty).toBe(9);
  });

  it('id mới → thêm nhân vật', async () => {
    const { svc, storage, charId } = await setup(make);
    const b = JSON.parse(await svc.exportCharacter(charId));
    const newId = 'nv-moi';
    b.character = { ...b.character, id: newId, name: 'Bản sao', equipment: {} };
    b.items = [];
    b.sales = [];
    for (const k of ['stacks', 'grants', 'shops', 'mazes']) b[k] = b[k].map((r: object) => ({ ...r, charId: newId }));
    expect((await svc.checkCharacter(JSON.stringify(b))).replaces).toBe(false);
    await svc.importCharacter(JSON.stringify(b));
    expect(new Set((await storage.listCharacters()).map((c) => c.name))).toEqual(new Set(['Anh', 'Bản sao', 'Bé']));
  });

  it('từ chối dữ liệu sai và không ghi gì', async () => {
    const { svc, storage, charId, otherId } = await setup(make);
    const before = await storage.exportData();
    const b = JSON.parse(await svc.exportCharacter(charId));
    const bad = (patch: (x: typeof b) => void) => {
      const c = structuredClone(b);
      patch(c);
      return JSON.stringify(c);
    };
    await expect(svc.importCharacter('{ khong phai json')).rejects.toThrow(SaveFormatError);
    await expect(svc.importCharacter(bad((x) => (x.format = 'khac')))).rejects.toThrow(/mca-character/);
    await expect(svc.importCharacter(bad((x) => (x.character.gold = -5)))).rejects.toThrow(/gold/);
    await expect(svc.importCharacter(bad((x) => (x.items[0].charId = 'ai-do')))).rejects.toThrow(/charId khác/);
    await expect(svc.importCharacter(bad((x) => x.stacks.push({ ...x.stacks[0] })))).rejects.toThrow(/trùng khóa/);
    const otherItem = before.items.find((i) => i.charId === otherId)!.id;
    await expect(svc.importCharacter(bad((x) => (x.items[0].id = otherItem)))).rejects.toThrow(/nhân vật khác/);
    await expect(svc.checkCharacter(bad((x) => (x.character.equipment = { weapon: 'khong-co' })))).rejects.toThrow(/không tồn tại/);
    expect(await storage.exportData()).toEqual(before);
  });

  it('giữ trường tùy chọn của nhân vật (vd cheatStats) khi xuất/nhập', async () => {
    const { svc, charId } = await setup(make);
    const b = JSON.parse(await svc.exportCharacter(charId));
    const extra = (b.character as Record<string, unknown>)['cheatStats'];
    await svc.importCharacter(JSON.stringify(b));
    const again = JSON.parse(await svc.exportCharacter(charId));
    expect(again.character['cheatStats']).toEqual(extra);
  });
});
