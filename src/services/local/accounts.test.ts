// Người chơi trên một máy: tên không trùng (không mật khẩu), tiến độ tách riêng, giờ chơi, tóm tắt cho màn chọn người chơi.
import { describe, expect, it } from 'vitest';
import { nameKey, nameProblem } from '@/domain/character/character';
import { accountSummary, placeName } from '@/domain/character/account';
import { SaveFormatError } from '@/storage/saveBundle';
import { content, factories, now } from './testkit';
import { LocalGameService, NameTakenError } from './LocalGameService';

describe('tên người chơi', () => {
  it('so trùng không phân biệt hoa/thường và khoảng trắng, nhưng giữ dấu', () => {
    expect(nameKey('  Bảo   Anh ')).toBe(nameKey('bảo anh'));
    expect(nameKey('Bảo')).not.toBe(nameKey('Bao'));
    const list = [{ id: '1', name: 'Sữa' }];
    expect(nameProblem('sữa', list)).toMatch(/Đã có người chơi/);
    expect(nameProblem('Sữa', list, '1')).toBeNull(); // chính mình
    expect(nameProblem('   ', list)).toMatch(/nhập tên/);
    expect(nameProblem('Kem', list)).toBeNull();
  });

  it('placeName đọc được id màn', () => {
    expect(placeName(content, 'gen:forest:abc|s=MQ01')).toContain(content.regionById.get('forest')!.name);
    expect(placeName(content, 'boss:forest')).toBe(content.regionById.get('forest')!.lairName);
  });
});

describe.each(factories)('người chơi trên $name', ({ make }) => {
  it('đăng ký trùng tên bị từ chối; mỗi người tiến độ riêng', async () => {
    const svc = new LocalGameService(await make(), content, { allowDev: true, now });
    await svc.init();
    const a = await svc.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'male' }, { starterKit: true });
    await expect(svc.createCharacter({ name: ' sữa ', classId: 'mage', gender: 'female' })).rejects.toBeInstanceOf(NameTakenError);
    const b = await svc.createCharacter({ name: 'Kem', classId: 'mage', gender: 'female' }, { starterKit: true });
    expect((await svc.listCharacters()).length).toBe(2);
    await svc.dispatch({ type: 'dev.grant', charId: a.id, requestId: 'g1', gold: 500, flags: ['boss:moss_bear'] });
    await svc.openCharacter(b.id);
    expect(svc.view(b.id)!.character.gold).toBe(0);
    expect(svc.view(a.id)!.character.gold).toBe(500);
  });

  it('giờ chơi cộng dồn và lưu bền; số lạ bị từ chối', async () => {
    const storage = await make();
    const svc = new LocalGameService(storage, content, { allowDev: true, now });
    await svc.init();
    const c = await svc.createCharacter({ name: 'Bơ', classId: 'ranger', gender: 'male' });
    await svc.openCharacter(c.id);
    expect((await svc.dispatch({ type: 'character.playtime', charId: c.id, requestId: 'p1', ms: 120_000 })).ok).toBe(true);
    expect((await svc.dispatch({ type: 'character.playtime', charId: c.id, requestId: 'p2', ms: 60_000 })).ok).toBe(true);
    expect((await svc.dispatch({ type: 'character.playtime', charId: c.id, requestId: 'p3', ms: -5 })).ok).toBe(false);
    expect((await svc.dispatch({ type: 'character.playtime', charId: c.id, requestId: 'p4', ms: 9e9 })).ok).toBe(false);
    const again = new LocalGameService(storage, content, { allowDev: true, now });
    await again.init();
    expect((await again.openCharacter(c.id)).character.playMs).toBe(180_000);
  });

  it('tóm tắt: trang bị khởi đầu, boss, điểm lưu mê cung dở', async () => {
    const svc = new LocalGameService(await make(), content, { allowDev: true, now });
    await svc.init();
    const c = await svc.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'male' }, { starterKit: true });
    const bossId = content.regions.find((r) => r.bossId)!.bossId!;
    await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: 'g', flags: [`boss:${bossId}`] });
    let s = accountSummary(content, svc.view(c.id)!);
    expect(s.equipped).toBeGreaterThan(0);
    expect(s.bosses).toBe(1);
    expect(s.savePoint.kind).toBe('village');
    expect(s.mainTotal).toBeGreaterThan(0);
    await svc.dispatch({ type: 'maze.save', charId: c.id, requestId: 'm', mazeKey: 'active', levelId: 'gen:forest:x', seed: 'gen:forest:x', runId: 'r', state: {} });
    s = accountSummary(content, svc.view(c.id)!);
    expect(s.savePoint.kind).toBe('maze');
    expect(s.savePoint.place).toContain(content.regionById.get('forest')!.name);
  });

  it('nhập JSON nhân vật mới trùng tên người khác bị từ chối', async () => {
    const svc = new LocalGameService(await make(), content, { allowDev: true, now });
    await svc.init();
    const a = await svc.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'male' });
    await svc.createCharacter({ name: 'Kem', classId: 'mage', gender: 'female' });
    await svc.openCharacter(a.id);
    const b = JSON.parse(await svc.exportCharacter(a.id));
    b.character.name = 'KEM';
    await expect(svc.importCharacter(JSON.stringify(b))).rejects.toBeInstanceOf(SaveFormatError);
  });
});
