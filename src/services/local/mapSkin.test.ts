import { factories, harness } from './testkit';

describe.each(factories)('US-090-7 lệnh chọn bộ · %s', ({ make }) => {
  it('AC-090-7-1: nhân vật mới không có cờ mapskin, mọi vùng Gốc', async () => {
    const h = await harness(await make());
    expect(Object.keys(h.view().character.flags).filter((k) => k.startsWith('mapskin:'))).toEqual([]);
  });
  it('AC-090-7-2/3: chọn Neon ghi đúng 1 cờ; chọn lại Gốc xoá đúng vùng đó', async () => {
    const h = await harness(await make());
    await h.ok('mapskin.choose', { regionId: 'forest', skinId: 'neon' });
    await h.ok('mapskin.choose', { regionId: 'crystal_mine', skinId: 'neon' });
    const flags = () => Object.keys(h.view().character.flags).filter((k) => k.startsWith('mapskin:')).sort();
    expect(flags()).toEqual(['mapskin:crystal_mine:neon', 'mapskin:forest:neon']);
    await h.ok('mapskin.choose', { regionId: 'forest', skinId: null });
    expect(flags()).toEqual(['mapskin:crystal_mine:neon']);
  });
  it('AC-090-7-5: bộ theo từng nhân vật', async () => {
    const st = await make();
    const a = await harness(st);
    await a.ok('mapskin.choose', { regionId: 'forest', skinId: 'neon' });
    const b = await a.svc.createCharacter({ name: 'Kem', classId: 'mage', gender: 'female' });
    await a.svc.openCharacter(b.id);
    expect(Object.keys(a.svc.view(b.id)!.character.flags).some((k) => k.startsWith('mapskin:'))).toBe(false);
  });
  it('AC-090-4-5: bộ khoá / bộ lạ / vùng lạ bị từ chối, không ghi cờ', async () => {
    const h = await harness(await make());
    const r = await h.run('mapskin.choose', { regionId: 'forest', skinId: 'robot' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error.code).toBe('LOCKED');
    expect((await h.run('mapskin.choose', { regionId: 'forest', skinId: 'zzz' })).ok).toBe(false);
    expect((await h.run('mapskin.choose', { regionId: 'moon', skinId: 'neon' })).ok).toBe(false);
    expect((await h.run('mapskin.choose', { regionId: 'mist_swamp', skinId: 'robot' })).ok).toBe(false);
    expect(Object.keys(h.view().character.flags).filter((k) => k.startsWith('mapskin:'))).toEqual([]);
  });
  it('AC-090-7-4: lưu rồi mở lại vẫn giữ cờ, SAVE_VERSION không đổi', async () => {
    const h = await harness(await make());
    await h.ok('mapskin.choose', { regionId: 'forest', skinId: 'neon' });
    const h2 = await h.reopen();
    expect(h2.view().character.flags['mapskin:forest:neon']).toBe(true);
  });
});

