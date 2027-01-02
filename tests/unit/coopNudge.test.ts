// TECH-103 N8 · AC-103M-2-1: bé bấm vào vật vai của bạn thì vật rung nhẹ — chỉ ở máy bé đó, không đổi ván, đứng yên khi giảm chuyển động.
import { resolveLevel } from '@/sim/resolveLevel';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { TILE } from '@/sim/grid';
import { World } from '@/sim/world';
import { content, idle, press } from '@/sim/quests/coopKit';
import { coopNudgeTarget } from '@/game/view/coopProps';
import { LevelView } from '@/game/view/LevelView';

vi.mock('@/game/config', () => ({ DEPTH: { floor: 0, floorFx: 1, floorObjects: 2, walls: 3, actors: 10, fx: 9000 }, FONT: 'f', RES: 1, ZOOM: 1 }));
vi.mock('phaser', () => ({ default: {} }));
vi.mock('@/game/assets/AssetLoader', () => ({ frameSource: () => null, whenLazy: () => {} }));

const mk = (story: string, region: string, n: number) =>
  new World(resolveLevel(content, `gen:${region}:abc12345|s=${story}`, 25, undefined, n).level, content, {
    seed: 's', party: Array.from({ length: n }, () => ({ stats: referenceHeroStats(content, 'guardian', 25) })), coopQuests: true, partyCap: 6,
  });
const mine = (n: number) => mk('coop_mine', 'crystal_mine', n);
const vat = (w: World, q: string) => w.questObjects.find((o) => o.questId === q && o.kind === 'beacon')!;
const stand = (w: World, seat: number, s: { tx: number; ty: number }) => {
  const p = { x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 };
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
};

describe('vật rung khi chạm nhầm vai (N8)', () => {
  it('chỉ bé sai vai được rung đúng vật đó; đúng vai thì không; hỏi không đổi ván', () => {
    const w = mine(2);
    const sw = vat(w, 's1');
    const wt = vat(w, 's2');
    stand(w, 0, wt);
    stand(w, 1, sw);
    const before = JSON.stringify(w.netFull());
    expect(coopNudgeTarget(w, 0)).toBe(wt.id);
    expect(coopNudgeTarget(w, 1)).toBe(sw.id);
    stand(w, 0, sw);
    stand(w, 1, wt);
    expect(coopNudgeTarget(w, 0)).toBeNull();
    expect(coopNudgeTarget(w, 1)).toBeNull();
    stand(w, 0, wt);
    stand(w, 1, sw);
    expect(JSON.stringify(w.netFull())).toBe(before);
    // và luật vẫn không cho đổi trạng thái
    w.step(press(2, 0, 1));
    expect([w.questDone.has(sw.id), w.questDone.has(wt.id)]).toEqual([false, false]);
  });

  it('không rung: một bé, bước đã hạ một người, vật đã bật, đứng xa, bé đang ngã', () => {
    const solo = mine(1);
    stand(solo, 0, vat(solo, 's2'));
    expect(coopNudgeTarget(solo, 0)).toBeNull();

    const w = mine(2);
    const wt = vat(w, 's2');
    expect(coopNudgeTarget(w, 0)).toBeNull(); // đứng xa
    stand(w, 0, wt);
    w.heroes[0]!.setState('down', w.time);
    expect(coopNudgeTarget(w, 0)).toBeNull();
    w.heroes[0]!.setState('idle', w.time);
    w.quests.find((q) => q.id === 's2')!.vals = { solo: 1 };
    expect(coopNudgeTarget(w, 0)).toBeNull();
    delete w.quests.find((q) => q.id === 's2')!.vals;
    w.questDone.add(wt.id);
    expect(coopNudgeTarget(w, 0)).toBeNull();
    w.step(idle(2));
  });

  it('Hai Đèn giữ nguyên như cũ', () => {
    const w = mk('coop_forest', 'forest', 2);
    stand(w, 0, vat(w, 's2'));
    expect(coopNudgeTarget(w, 0)).toBeNull();
  });

  it('hình: rung quanh đúng chỗ; giảm chuyển động thì đứng yên', () => {
    const w = mine(2);
    const s = vat(w, 's1');
    const tweens: { x: number; targets: { x: number } }[] = [];
    const img = { x: 7 };
    let calm = false;
    const view = { world: w, questImgs: new Map([[s.id, img]]), reduceMotion: () => calm, scene: { tweens: { add: (c: (typeof tweens)[number]) => tweens.push(c), killTweensOf: () => {} } } };
    const nudge = () => LevelView.prototype.nudge.call(view as never, s.id);
    nudge();
    const home = s.tx * TILE + TILE / 2;
    expect(tweens).toHaveLength(1);
    expect(img.x).toBeLessThan(home);
    expect(tweens[0]).toMatchObject({ targets: img, x: 2 * home - img.x, yoyo: true, onComplete: expect.any(Function) });
    (tweens[0] as unknown as { onComplete: () => void }).onComplete();
    expect(img.x).toBe(home);
    calm = true;
    nudge();
    expect(tweens).toHaveLength(1);
    expect(img.x).toBe(home);
  });
});
