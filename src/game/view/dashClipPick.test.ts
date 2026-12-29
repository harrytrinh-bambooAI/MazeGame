// K-251229-400: chiêu lao Kim (mọi dạng) phải vào nhánh vệt lao riêng, clip tên = id chiêu có trong fx_skills.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import classKit from '@/content/data/classKit.json';

const scene = readFileSync('src/game/scenes/MazeScene.ts', 'utf8');
const clips = readFileSync('art/spec/fx_skills.json', 'utf8');

describe('chọn clip chiêu lao', () => {
  const m = /if \(ev\.fx === 'dash' && ([^\n]+)\) \{/.exec(scene);
  const prefix = /startsWith\('([^']+)'\)/.exec(m?.[1] ?? '')?.[1] ?? '';
  const dashWithClip = classKit.weaponSkills.filter((s) => s.behavior === 'dash' && clips.includes(`"${s.id}"`));
  it('có chiêu lao dạng 2 với clip _v1', () => expect(dashWithClip.map((s) => s.id)).toContain('kit_guardian_kim_20_hammer_v1'));
  it.each(dashWithClip.map((s) => s.id))('%s dùng clip riêng', (id) => expect(id.startsWith(prefix) && prefix !== '').toBe(true));
});
