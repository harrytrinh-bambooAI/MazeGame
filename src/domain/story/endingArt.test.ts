// US-M4X-33 · PD-455: 6 tranh cảnh kết (atlas `scenes_ending`, art/src/ending_scenes.mjs) có trong pipeline ảnh,
// khớp kịch bản 5 tranh vùng + tranh chào, khung 480×270 (2×: 960×540) không cắt, bundle riêng `ending`.
import { readFileSync } from 'node:fs';
import { getContent } from '@/content';
import { ENDING_ART_ATLAS, endingArtName, endingSlides } from './ending';

type Frame = { frame: { w: number; h: number }; trimmed: boolean; sourceSize: { w: number; h: number } };
const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as {
  atlases: { key: string; group?: string; json: Record<'1' | '2', string> }[];
  bundles: Record<string, string[]>;
};
const frames = (scale: '1' | '2') => {
  const a = manifest.atlases.find((x) => (x.group ?? x.key) === ENDING_ART_ATLAS)!;
  return (JSON.parse(readFileSync(`public/assets/${a.json[scale]}`, 'utf8')) as { frames: Record<string, Frame> }).frames;
};

describe('US-M4X-33 · tranh cảnh kết trong pipeline ảnh', () => {
  const names = endingSlides(getContent()).map(endingArtName);

  it('mỗi slide có đúng một tranh: 5 vùng (Rừng → Lâu Đài) + greet', () => {
    expect(names).toEqual(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle', 'greet']);
    expect(Object.keys(frames('1')).sort()).toEqual([...names].sort());
  });

  it('tranh 16:9 giữ nguyên khung (480×270, 2× = 960×540), bundle ending — không tải lúc khởi động', () => {
    for (const [scale, k] of [['1', 1], ['2', 2]] as const) {
      for (const n of names) {
        const f = frames(scale)[n]!;
        expect(f.sourceSize, `${n}@${scale}`).toEqual({ w: 480 * k, h: 270 * k });
        expect(f.frame, `${n}@${scale}`).toMatchObject({ w: 480 * k, h: 270 * k });
        expect(f.trimmed).toBe(false);
      }
    }
    expect(manifest.bundles['ending']).toEqual([ENDING_ART_ATLAS]);
    expect(manifest.bundles['core']).not.toContain(ENDING_ART_ATLAS);
  });

  it('không chữ trong tranh (nguồn SVG không có <text>)', () => {
    for (const n of names) expect(readFileSync(`art/scenes/${ENDING_ART_ATLAS}/${n}.svg`, 'utf8'), n).not.toMatch(/<text\b/);
  });
});
