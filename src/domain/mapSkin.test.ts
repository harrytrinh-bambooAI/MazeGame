import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getContent } from '@/content';
import { skinUnlocked } from './mapSkin';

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

describe('US-090-5 chơi chung: bộ map không đi qua mạng (TC-090-5-2)', () => {
  it('src/net không nhắc tới mapskin / skin bộ map', () => {
    const dir = join(process.cwd(), 'src/net');
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.ts') && !x.includes('.test.'))) expect(readFileSync(join(dir, f), 'utf8'), f).not.toMatch(/mapskin|mapSkin/i);
  });
});

