import { buildContent, ContentError, getContent, RAW_CONTENT } from './index';

// US-090-1 (TC-090-1-1..5): dữ liệu bộ map.
const skins = () => getContent().mapSkins;
const withSkins = (mapSkins: unknown) => () => buildContent({ ...RAW_CONTENT, mapSkins });

describe('mapSkins.json', () => {
  it('AC-090-1-1: đúng 4 bộ, đủ trường, không trùng id, vùng có trong regions.json', () => {
    const c = getContent();
    expect(skins().map((s) => s.id)).toEqual(['neon', 'robot', 'crystal', 'treebase']);
    for (const s of skins()) {
      expect(s.name && s.icon).toBeTruthy();
      expect(Object.keys(s.regions).length).toBeGreaterThanOrEqual(1);
      for (const r of Object.keys(s.regions)) expect(c.regionById.has(r)).toBe(true);
    }
  });

  it('AC-090-1-2: bảng vùng từng bộ', () => {
    const by = Object.fromEntries(skins().map((s) => [s.id, Object.keys(s.regions).sort()]));
    expect(by['neon']).toEqual(['crystal_mine', 'forest', 'gear_citadel', 'mist_swamp', 'sun_moon_castle', 'village']);
    expect(by['robot']).toEqual(['forest']);
    expect(by['crystal']).toEqual(['crystal_mine']);
    expect(by['treebase']).toEqual(['village']);
  });

  it('AC-090-1-3 + FC-090-4-6: unlock chỉ là cờ boss:<id> có thật, Neon mở sẵn', () => {
    const c = getContent();
    const flag = (id: string) => skins().find((s) => s.id === id)!.unlock?.flag;
    expect(flag('neon')).toBeUndefined();
    expect(flag('robot')).toBe('boss:moss_bear');
    expect(flag('crystal')).toBe('boss:crystal_crab');
    expect(flag('treebase')).toBe('boss:moss_bear');
    for (const s of skins()) {
      expect(Object.keys(s.unlock ?? {}).filter((k) => k !== 'flag')).toEqual([]); // không tiền/cấp/đếm ngược/xác suất
      if (s.unlock?.flag) expect(c.regions.some((r) => `boss:${r.bossId}` === s.unlock!.flag)).toBe(true);
    }
  });

  it('AC-090-1-5: dữ liệu sai báo lỗi rõ tên trường', () => {
    const ok = JSON.parse(JSON.stringify(skins()));
    const bad = (f: (a: typeof ok) => void) => { const a = JSON.parse(JSON.stringify(ok)); f(a); return withSkins(a); };
    expect(bad((a) => { a[0].regions['moon'] = { tileset: 'x' }; })).toThrow(ContentError);
    expect(bad((a) => { delete a[0].regions['forest'].tileset; })).toThrow(/tileset/);
    expect(bad((a) => { a[1].id = 'neon'; })).toThrow(/neon/);
  });
});
