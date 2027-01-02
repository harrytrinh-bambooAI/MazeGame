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
const compose = (body: string, kid: string, facing: string, style: { cloth: string; hat: string; suaBack?: string }): string[] =>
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

  it('lưng Sữa nữ: "tail" chỉ đổi khung nhìn từ lưng của cặp; mặc định giữ hình đã duyệt', () => {
    const old = { cloth: 'class', hat: 'kid', suaBack: 'kid' }, tail = { ...old, suaBack: 'tail' };
    expect(compose('mage_f', 'sua', 'up', tail)[0]).toContain('href="#k-sua-k-tail"');
    expect(compose('mage_f', 'sua', 'up', old)[0]).toContain('href="#k-sua-gfA-sec"');
    for (const f of ['down', 'side']) expect(compose('mage_f', 'sua', f, tail)).toEqual(compose('mage_f', 'sua', f, old));
  });

  it.each([
    ['beastmaster', 'hurt_hammer', 50],
    ['guardian', 'idle_hammer', 50],
    ['alchemist', 'idle_hammer', 50],
    ['assassin', 'idle_hammer', 65],
  ] as const)('%s %s nhìn ngang: vũ khí ngả khỏi mặt bé ở hình cặp, thân gốc giữ nguyên', (cls, clip, deg) => {
    const body = `${cls}_f`, base = svg(body, `${clip}_side/00`);
    const [s] = pairClip({ body, kid: 'bo', facing: 'side', clip, loop: false, svgs: [base], rest: svg(body, 'idle_side/00'), spriteDir, style: { cloth: 'class', hat: 'kid' } });
    const tilt = (x: string) => /href="#gmA-hammer" transform="([^"]*)"/.exec(x)![1]!;
    expect(tilt(s)).toBe(`${tilt(base)} rotate(${deg})`);
  });

  it('Kem + Sát Thủ: mũ tím sáng hơn áo; Kem ở nghề khác giữ màu mũ', () => {
    const style = { cloth: 'class', hat: 'kid' };
    const hat = (body: string, f: string) => /id="k-kem-hdm-6A3DE8".*?offset="0.45" stop-color="([^"]+)"/.exec(compose(body, 'kem', f, style)[0]!)![1];
    for (const g of ['m', 'f'])
      for (const f of ['down', 'side', 'up']) {
        expect(hat(`assassin_${g}`, f)).toBe('#A68CFF');
        expect(hat(`guardian_${g}`, f)).toBe('#6A3DE8');
      }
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
