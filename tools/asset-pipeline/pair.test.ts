/// <reference types="node" />
// DN-7: ghép cặp "bé + nghề khác" và cờ --only. Soi đủ mọi khung của cặp: node tools/check-hero-pairs.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error — module JS thuần của pipeline
import { headId, neckOf, pairClip } from './lib/pair.mjs';
// @ts-expect-error — module JS thuần của pipeline
import { loadArt } from './lib/spec.mjs';

const spriteDir = join(process.cwd(), 'art/sprites');
const svg = (body: string, name: string) => readFileSync(join(spriteDir, body, `${name}.svg`), 'utf8');
const compose = (body: string, kid: string, facing: string, style: { cloth: string; hat: string }): string[] =>
  pairClip({ body, kid, facing, clip: 'run', loop: true, svgs: [0, 1, 2].map((i) => svg(body, `run_${facing}/0${i}`)), rest: svg(body, `idle_${facing}/00`), spriteDir, style });

describe('ghép cặp bé + nghề khác', () => {
  it.each(['mage', 'ranger', 'guardian', 'assassin', 'alchemist', 'beastmaster'])('%s: đầu mỗi bé nằm đúng cổ của thân ở cả ba hướng, không còn id trỏ vào chỗ trống', (cls) => {
    for (const g of ['m', 'f'])
      for (const kid of ['sua', 'bo', 'kem'])
        for (const facing of ['down', 'side', 'up'])
          compose(`${cls}_${g}`, kid, facing, { cloth: 'class', hat: 'kid' }).forEach((s, i) => {
            const id = headId(cls, g, facing);
            expect(neckOf(s, id), `${cls}_${g}_${kid} ${facing} ${i}`).toEqual(neckOf(svg(`${cls}_${g}`, `run_${facing}/0${i}`), id));
            const ids = new Set([...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
            expect([...s.matchAll(/(?:href="#|url\(#)([\w-]+)/g)].map((m) => m[1]!).filter((x) => x.startsWith('k-') && !ids.has(x))).toEqual([]);
          });
  });

  it('đổi lựa chọn của Harry chỉ bằng tham số: 1B đổi màu áo, 2B giữ mũ của nghề', () => {
    const base = svg('mage_f', 'run_down/00');
    expect(compose('mage_f', 'sua', 'down', { cloth: 'class', hat: 'class' })[0]).toBe(base);
    const tinted = compose('mage_f', 'sua', 'down', { cloth: 'kid', hat: 'kid' })[0]!;
    expect(base).toContain('#6A3DE8');
    expect(tinted).not.toContain('#6A3DE8');
  });

  it('cặp có đủ clip, số khung, tốc độ, sự kiện như thân gốc', () => {
    const { atlases, errors } = loadArt(join(process.cwd(), 'art'), ['mage_f', 'mage_f_sua']);
    expect(errors).toEqual([]);
    const [body, pair] = ['mage_f', 'mage_f_sua'].map((n) => atlases.find((a: { atlas: string }) => a.atlas === n));
    const shape = (a: { clips: { key: string }[] }) => a.clips.map((c) => ({ ...c, key: '' }));
    expect(shape(pair)).toEqual(shape(body));
    expect(pair.frames).toHaveLength(194);
  });

  it('--only tên lạ thì báo lỗi, không dựng gì', () => {
    expect(loadArt(join(process.cwd(), 'art'), ['khong_co']).errors[0]).toContain('khong_co');
  });
});
