// BUG-H-11 · quái sinh ngoài tầm nhìn ban đêm phải ẩn ngay khung đầu (tests/e2e/vision_visual.spec.ts "quái: hiện đúng…").
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Grid } from '@/sim/grid';
import { resolveLevel } from '@/sim/resolveLevel';
import { DAY_NIGHT } from '@/sim/vision';
import { World } from '@/sim/world';
import { enemyTargetAlpha, stepEnemyFade } from './enemyFade';

const content = getContent();
const STILL = { mx: 0, my: 0, attack: false, interact: false };

describe('BUG-H-11 · độ trong quái theo tầm nhìn', () => {
  it('khung đầu nhảy thẳng tới đích; các khung sau tiến 20% (như trước)', () => {
    expect(stepEnemyFade(null, 0)).toBe(0);
    expect(stepEnemyFade(null, 1)).toBe(1);
    expect(stepEnemyFade(1, 0)).toBeCloseTo(0.8);
    // Cách cũ (bắt đầu 1): 5 khung (250 ms ở 20 khung/s) còn 0,8^5 = 0,328 → khớp số Fail của Helen.
    let old = 1;
    for (let i = 0; i < 5; i++) old = stepEnemyFade(old, 0);
    expect(old).toBeCloseTo(0.32768, 5);
  });

  it('đích: ngoài tầm 0, báo trước/đánh 0,55, chui đất 0,12, trong tầm 1', () => {
    expect(enemyTargetAlpha(false, false, 'idle')).toBe(0);
    expect(enemyTargetAlpha(false, false, 'telegraph')).toBe(0.55);
    expect(enemyTargetAlpha(false, false, 'attack')).toBe(0.55);
    expect(enemyTargetAlpha(true, true, 'idle')).toBe(0.12);
    expect(enemyTargetAlpha(false, true, 'idle')).toBe(1);
  });

  // Dựng lại kịch bản e2e ở mức sim + lớp hình: đêm, quái cách 2–8 ô; mọi quái ngoài tầm có alpha < 0,2 ngay từ khung 1..5.
  it.each(['forest', 'mist_swamp'] as const)('%s ban đêm: quái mới sinh ngoài tầm có alpha < 0,2 ngay khung đầu', (region) => {
    const lvl = content.regionById.get(region)!.levelRange![0];
    const r = resolveLevel(content, `gen:${region}:vis2`, lvl);
    const w = new World(r.level, content, { seed: 'h11', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, lvl), hp: 99_999 } });
    w.enemies.length = 0;
    w.time = DAY_NIGHT.dayMs + 200_000;
    w.step(STILL);
    w.drainEvents();
    expect(w.nightNow).toBe(true);
    const x = Grid.tileOf(w.hero.pos.x);
    const y = Grid.tileOf(w.hero.pos.y);
    const id = region === 'forest' ? 'moss_wolf' : 'leaf_beetle';
    for (const dist of [2, 3, 6, 7, 8]) for (const sgn of [-1, 1]) {
      for (let dy = 0; dy < 6; dy++) {
        const tx = x + sgn * dist;
        const ty = y + dy;
        if (tx > 0 && tx < w.grid.w - 1 && !w.grid.isSolid(tx, ty)) { w.spawnEnemy(id, tx, ty).freezeUntil = 1e12; break; }
      }
    }
    const shown = new Map<number, number | null>(w.enemies.map((e) => [e.uid, null]));
    let outside = 0;
    for (let frame = 0; frame < 5; frame++) {
      w.step(STILL);
      for (const e of w.enemies) {
        const vis = w.vision.isVisible(e.pos.x, e.pos.y);
        const a = stepEnemyFade(shown.get(e.uid)!, enemyTargetAlpha(e.hidden, vis, e.state));
        shown.set(e.uid, a);
        if (e.hidden || e.state === 'telegraph' || e.state === 'attack') continue;
        if (vis) expect(a, `${region} uid ${e.uid} trong tầm`).toBeGreaterThan(0.7);
        else (expect(a, `${region} uid ${e.uid} ngoài tầm, khung ${frame}`).toBeLessThan(0.2), frame === 0 && outside++);
      }
    }
    expect(w.enemies.length).toBeGreaterThan(3);
    expect(outside, 'có quái ngoài tầm để kiểm').toBeGreaterThan(0);
  });
});
