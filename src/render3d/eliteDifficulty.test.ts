// B-252 · bản 3D phải truyền mức ⭐ tinh anh vào nguồn thưởng `enemy` giống MazeScene (không thì luôn tính Dễ).
import { readFileSync } from 'node:fs';

const claimLine = (f: string) => readFileSync(f, 'utf8').split('\n').find((l) => l.includes("kind: 'enemy'") && l.includes('app') || l.includes(".claim({ kind: 'enemy'")) ?? '';
const src = (f: string) => readFileSync(f, 'utf8');

describe('3D · mức ⭐ tinh anh vào claim enemy', () => {
  for (const f of ['src/game/scenes/MazeScene.ts', 'src/render3d/run.ts']) {
    it(`${f} tính eliteDiff từ nhiệm vụ của spawn và truyền difficulty`, () => {
      const s = src(f);
      expect(s).toMatch(/const eliteDiff = ev\.elite \? .*quests\?\.find.*\.difficulty : undefined/);
      expect(claimLine(f)).toContain('...(eliteDiff ? { difficulty: eliteDiff } : {})');
    });
  }
});
