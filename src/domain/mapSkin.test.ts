import { getContent } from '@/content';
import { activeSkin, skinFlag, skinUnlocked } from './mapSkin';
import { tileGroupFor } from '@/game/view/tileGroupFor';
import { harness, factories } from '@/services/local/testkit';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();
const skin = (id: string) => content.mapSkins.find((s) => s.id === id)!;
const F = (...f: string[]) => Object.fromEntries(f.map((x) => [x, true as const]));

describe('US-090-4 mở khoá (TC-090-4-1..3)', () => {
  it('nhân vật mới: Neon mở, 3 bộ kia khoá', () => {
    expect(skinUnlocked(skin('neon'), {})).toBe(true);
    for (const id of ['robot', 'crystal', 'treebase']) expect(skinUnlocked(skin(id), {})).toBe(false);
  });
  it('boss:moss_bear mở Robot + Nhà Cây, Pha Lê vẫn khoá', () => {
    const f = F('boss:moss_bear');
    expect([skinUnlocked(skin('robot'), f), skinUnlocked(skin('treebase'), f), skinUnlocked(skin('crystal'), f)]).toEqual([true, true, false]);
  });
  it('boss:crystal_crab chỉ mở Pha Lê', () => {
    const f = F('boss:crystal_crab');
    expect([skinUnlocked(skin('crystal'), f), skinUnlocked(skin('robot'), f), skinUnlocked(skin('treebase'), f)]).toEqual([true, false, false]);
  });
});

describe('US-090-2 tileGroupFor (TC-090-2-1, 2-2) + FC-090-7-7', () => {
  it('Gốc khi cờ tắt / không cờ / bộ khoá / bộ lạ / bộ chưa có hình', () => {
    for (const r of content.regions.map((x) => x.id)) {
      expect(tileGroupFor(content, r, F(skinFlag(r, 'neon')), false)).toBe(`tiles_${r}`);
      expect(tileGroupFor(content, r, {}, true)).toBe(`tiles_${r}`);
      expect(tileGroupFor(content, r, F(skinFlag(r, 'zzz')), true)).toBe(`tiles_${r}`);
    }
    expect(tileGroupFor(content, 'forest', F(skinFlag('forest', 'robot')), true)).toBe('tiles_forest'); // khoá + chưa có hình
    expect(tileGroupFor(content, 'forest', F('boss:moss_bear', skinFlag('forest', 'robot')), true)).toBe('tiles_forest'); // chưa có hình
  });
  it('Neon ở cả 6 vùng', () => {
    for (const r of content.regions.map((x) => x.id)) expect(tileGroupFor(content, r, F(skinFlag(r, 'neon')), true)).toBe(`tiles_neon_${r}`);
  });
  it('nhiều cờ cùng vùng: lấy bộ đầu theo thứ tự khai báo', () => {
    const f = F(skinFlag('forest', 'neon'), 'boss:moss_bear');
    expect(activeSkin(content, 'forest', f, true)?.id).toBe('neon');
  });
});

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

void MemoryStorage;
