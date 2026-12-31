// AC-098M-4-4, 4-8: mọi dòng "Chú ý" có hình thật trong atlas (0 dòng thiếu hình), đủ 5 vùng.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import guide from '@/content/data/mapGuide.json';

const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as { atlases: { key: string; group?: string; json: Record<string, string> }[] };
const frames = new Set(
  manifest.atlases.flatMap((a) => Object.keys((JSON.parse(readFileSync(`public/assets/${a.json['1']}`, 'utf8')) as { frames: object }).frames).map((f) => `${a.group ?? a.key}/${f}`)),
);

describe('hình mục Chú ý', () => {
  it('mọi khung của mapGuide.notes có trong atlas', () => {
    const regions = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
    const missing = guide.notes.flatMap((n) => (n.region ? [n.region] : regions).map((r) => n.frame.replace('{region}', r))).filter((f) => !frames.has(f));
    expect(missing).toEqual([]);
    expect(frames.has('icons_ui/npc_titach')).toBe(true);
  });
});
