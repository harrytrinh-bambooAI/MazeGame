// TECH-103 mục 4 + AC-103M-2-10 / AC-103N-2-10 (N6): vật vai đổi hình «bật» (không biến mất), xe gương, cầu gãy/liền, đứng yên.
import { readFileSync } from 'node:fs';
import { parseAsciiLevel } from '@/sim/level';
import type { QuestPlan } from '@/sim/quests';
import { World } from '@/sim/world';
import { content, seats } from '@/sim/quests/coopKit';
import { COOP_CART, COOP_PROPS, coopBridgeFrame, coopBridgeSpot, coopCartOf, coopPropOf } from './coopProps';
import { LevelView } from './LevelView';
import { QuestPropsView } from './QuestProps';

vi.mock('../config', () => ({ DEPTH: { floor: 0, floorFx: 1, floorObjects: 2, walls: 3, actors: 10, fx: 9000 }, FONT: 'f', RES: 1, ZOOM: 1 }));
vi.mock('phaser', () => ({ default: {} }));
vi.mock('../assets/AssetLoader', () => ({ frameSource: (_s: unknown, _g: string, frame: string) => ({ key: 'a', frame }), whenLazy: () => {} }));

const ROWS = ['###############', '#.............#', '#.P...........#', '#.............#', '#.............#', '#.............#', '###############'];
type Step = [templateId: string, kind: 'beacon' | 'spawner' | 'stop' | 'cart', count: number, mark?: string];
/** Dựng màn có nhiệm vụ đội `storyId` với các bước s1.. (dữ liệu thật của nhiệm vụ mới chưa có trong mã: N5, N9). */
function mk(storyId: string, steps: Step[]) {
  const lv = parseAsciiLevel('t', 'forest', 1, ROWS);
  lv.quests = steps.map(([templateId, , count, mark], i): QuestPlan => ({ id: `s${i + 1}`, storyId, templateId, difficulty: 'medium', name: 'Đội', goal: 'g', hint: '', target: count, ...(mark ? { mark } : {}) }));
  steps.forEach(([, kind, count, mark], i) => {
    for (let k = 0; k < count; k++)
      lv.spawns.push({ id: `s${i + 1}_${k}`, kind, tx: 2 + k * 3, ty: 1 + i, questId: `s${i + 1}`, data: mark ? { mark: 'role', role: mark } : {} });
  });
  return new World(lv, content, { seed: 'coop', party: seats(2), coopQuests: true });
}
const obj = (w: World, id: string) => w.level.spawns.find((s) => s.id === id)!;

const MINE: Step[] = [['st_role', 'beacon', 2, 'guide'], ['st_role', 'beacon', 2, 'guard']];
const SWAMP: Step[] = [['st_role', 'beacon', 3, 'light'], ['st_role', 'beacon', 1, 'guard'], ['st_spawner', 'spawner', 1]];
const CITADEL: Step[] = [['st_anchor', 'beacon', 0], ['st_role', 'beacon', 1, 'hold_door'], ['st_role', 'beacon', 3, 'guide']];
const CASTLE: Step[] = [['st_rotate', 'beacon', 0], ['st_role', 'beacon', 3, 'light'], ['st_role', 'beacon', 1, 'hold_door'], ['st_together', 'beacon', 2]];
const pair = (n: string) => [`${n}_off`, `${n}_on`];

describe('bảng nối hình (TECH-103 mục 4)', () => {
  it('tra theo nhiệm vụ + bước', () => {
    const at = (story: string, steps: Step[], id: string) => coopPropOf(mk(story, steps), obj(mk(story, steps), id));
    expect(at('coop_mine', MINE, 's1_0')).toEqual(pair('coop_switch'));
    expect(at('coop_mine', MINE, 's2_1')).toEqual(pair('coop_watch'));
    expect(at('coop_swamp', SWAMP, 's1_0')).toEqual(pair('light_pillar'));
    expect(at('coop_swamp', SWAMP, 's2_0')).toEqual(pair('coop_latch'));
    expect(at('coop_citadel', CITADEL, 's2_0')).toEqual(pair('coop_bar'));
    expect(at('coop_citadel', CITADEL, 's3_2')).toEqual(pair('coop_room'));
    expect(at('coop_castle', CASTLE, 's2_0')).toEqual(pair('light_pillar'));
    expect(at('coop_castle', CASTLE, 's3_0')).toEqual(pair('coop_bar'));
    expect(at('coop_castle', CASTLE, 's4_0')).toEqual(pair('coop_sun'));
    expect(at('coop_castle', CASTLE, 's4_1')).toEqual(pair('coop_moon'));
  });

  it('Hai Đèn và bước không có hình: giữ nguyên cách vẽ cũ', () => {
    const w = mk('coop_forest', [['st_role', 'beacon', 1, 'hold_door']]);
    expect(coopPropOf(w, obj(w, 's1_0'))).toBeNull();
    const s = mk('coop_swamp', SWAMP);
    expect(coopPropOf(s, obj(s, 's3_0'))).toBeNull();
  });

  it('đủ 17 khung của Dom, khung nào cũng có trong atlas', () => {
    const used = new Set([COOP_CART, 'coop_bridge_broken', 'coop_bridge_fixed', ...Object.values(COOP_PROPS).flatMap((q) => Object.values(q).flat(2))]);
    expect([...used].filter((f) => f.startsWith('coop_'))).toHaveLength(17);
    const atlas = JSON.parse(readFileSync('public/assets/atlases/props_quest.json', 'utf8')) as { frames: Record<string, unknown> };
    for (const f of used) if (f.startsWith('coop_')) expect(atlas.frames).toHaveProperty(f);
  });

  it('xe gương chỉ ở Xe Mỏ; cầu chỉ ở Cầu Gãy', () => {
    expect(coopCartOf(mk('coop_mine', MINE))).toBe('coop_mirror_cart');
    expect(coopCartOf(mk('coop_forest', MINE))).toBeNull();
    expect(coopBridgeSpot(mk('coop_mine', MINE))).toBeNull();
  });

  it('cầu: ô sàn trống cạnh chốt, chỉ liền khi xong cả ba bước, không đổi lối đi', () => {
    const w = mk('coop_swamp', SWAMP);
    const latch = obj(w, 's2_0');
    const spot = coopBridgeSpot(w)!;
    expect(Math.abs(spot.tx - latch.tx) + Math.abs(spot.ty - latch.ty)).toBe(1);
    expect(w.grid.isWall(spot.tx, spot.ty)).toBe(false);
    expect(w.level.spawns.some((s) => s.tx === spot.tx && s.ty === spot.ty)).toBe(false);
    for (const q of w.quests.slice(0, 2)) q.progress = q.target;
    expect(coopBridgeFrame(w)).toBe('coop_bridge_broken');
    w.quests[2]!.progress = 1;
    expect(coopBridgeFrame(w)).toBe('coop_bridge_fixed');
  });
});

// Cảnh giả đủ cho LevelView: chỉ ghi lại hình, khung, ẩn/hiện và tween.
function fakeScene() {
  const images: Fake[] = [];
  const tweens: unknown[] = [];
  class Fake {
    visible = true;
    texture = { key: 'a' };
    frame: { name: string };
    scaleX = 1;
    constructor(public x: number, public y: number, frame: string) {
      this.frame = { name: frame };
    }
    setTexture(_k: string, f: string) {
      this.frame = { name: f };
      return this;
    }
    setVisible(v: boolean) {
      this.visible = v;
      return this;
    }
    setPosition(x: number, y: number) {
      this.x = x;
      this.y = y;
      return this;
    }
    setScale() { return this; }
    setDepth() { return this; }
    setTint() { return this; }
    setAlpha() { return this; }
    setAngle() { return this; }
    setData() { return this; }
    getData() { return false; }
  }
  const chain: object = new Proxy({}, { get: (_t, p) => (p === 'then' ? undefined : () => chain) });
  const scene = {
    add: {
      image: (x: number, y: number, _k: string, f: string) => {
        const i = new Fake(x, y, f);
        images.push(i);
        return i;
      },
      text: () => chain,
      graphics: () => chain,
    },
    textures: { exists: () => true },
    make: { tilemap: () => ({ addTilesetImage: () => ({}), createBlankLayer: () => ({ putTileAt: () => {}, setScale: () => ({ setDepth: () => {} }) }) }) },
    tweens: { add: (c: unknown) => tweens.push(c), killTweensOf: () => {} },
  };
  const frames = () => images.filter((i) => i.visible).map((i) => i.frame.name);
  return { scene: scene as never, images, tweens, frames };
}
const count = (a: string[], f: string) => a.filter((x) => x === f).length;

describe('LevelView vẽ vật nhiệm vụ đội', () => {
  it('vật vai đã bật đổi sang hình «bật», không biến mất, không tween', () => {
    const w = mk('coop_mine', MINE);
    const f = fakeScene();
    const v = new LevelView(f.scene, w);
    expect(count(f.frames(), 'coop_switch_off')).toBe(2);
    expect(count(f.frames(), 'coop_watch_off')).toBe(2);
    w.questDone.add('s1_0');
    v.questDoneAll(w.questDone);
    expect(count(f.frames(), 'coop_switch_on')).toBe(1);
    expect(count(f.frames(), 'coop_switch_off')).toBe(1);
    expect(f.tweens).toHaveLength(0);
  });

  it('vào giữa ván: vật đã xong hiện sẵn hình «bật»', () => {
    const w = mk('coop_castle', CASTLE);
    w.questDone.add('s4_1');
    const f = fakeScene();
    new LevelView(f.scene, w);
    expect(f.frames()).toContain('coop_moon_on');
    expect(f.frames()).toContain('coop_sun_off');
  });

  it('cầu gãy đổi thành cầu liền', () => {
    const w = mk('coop_swamp', SWAMP);
    const f = fakeScene();
    const v = new LevelView(f.scene, w);
    expect(f.frames()).toContain('coop_bridge_broken');
    for (const q of w.quests) q.progress = q.target;
    v.sync();
    expect(f.frames()).toContain('coop_bridge_fixed');
    expect(f.frames()).not.toContain('coop_bridge_broken');
  });

  it('xe Mỏ là xe gương; giảm chuyển động: cờ ga ẩn ngay, không trôi', () => {
    const steps: Step[] = [['st_escort', 'stop', 1], ['st_escort', 'cart', 1]];
    for (const still of [true, false]) {
      const w = mk('coop_mine', steps);
      w.cart = { pos: { x: 96, y: 96 }, prev: { x: 96, y: 96 } } as never;
      const f = fakeScene();
      const v = new LevelView(f.scene, w, 'tiles_forest', () => still);
      expect(f.frames()).toContain('coop_mirror_cart');
      w.questDone.add('s1_0');
      v.questDoneAll(w.questDone);
      expect(f.tweens).toHaveLength(still ? 0 : 1);
      expect(count(f.frames(), 'stop_flag')).toBe(still ? 0 : 1);
    }
  });
});

describe('gương, neo, cổng quái của nhiệm vụ đội khi giảm chuyển động (AC-103N-2-10)', () => {
  const STEPS: Step[] = [['st_rotate', 'rotor' as never, 1], ['st_anchor', 'anchor' as never, 1], ['st_spawner', 'spawner', 1], ['st_sequence', 'node' as never, 1]];
  /** Mọi lệnh vẽ của một khung hình ở thời điểm `now`. */
  const draw = (storyId: string, still: boolean, now: number) => {
    const w = mk(storyId, STEPS);
    const log: unknown[] = [];
    const g: object = new Proxy({}, { get: (_t, p) => (...a: unknown[]) => (p === 'setDepth' || log.push([p, ...a]), g) });
    const f = fakeScene();
    Object.assign((f.scene as { add: object }).add, { graphics: () => g, sprite: () => ({ setScale: () => ({ setDepth: () => ({ stop() {}, play() {}, frame: { name: '' }, scene: f.scene }) }) }) });
    Object.assign(f.scene as object, { anims: { exists: () => true } });
    const v = new QuestPropsView(f.scene, w, () => still);
    v.update(now);
    return JSON.stringify(log);
  };

  it('đứng yên khi giảm chuyển động, chỉ ở nhiệm vụ đội mới; không giảm thì như cũ', () => {
    expect(draw('coop_castle', true, 0)).toBe(draw('coop_castle', true, 777));
    expect(draw('coop_castle', false, 0)).not.toBe(draw('coop_castle', false, 777));
    expect(draw('ep_story', true, 0)).not.toBe(draw('ep_story', true, 777));
  });
});

describe('dữ liệu thật khớp bảng hình (thứ tự bước trong US)', () => {
  it('bước có hình trong bảng đúng là bước của vật đó', () => {
    const FIT: Record<string, string> = { coop_switch: 'role:guide', coop_watch: 'role:guard', coop_latch: 'role:guard', coop_room: 'role:guide', coop_sun: 'together', coop_moon: 'together' };
    for (const [quest, steps] of Object.entries(COOP_PROPS)) {
      const stages = content.coopQuests.find((q) => q.id === quest)!.stages;
      for (const [step, pairs] of Object.entries(steps)) {
        const st = stages[Number(step.slice(1)) - 1]!;
        for (const [off] of pairs) {
          const name = off.replace(/_off$/, '');
          const got = st.type === 'role' ? `role:${st.mark}` : st.type;
          expect(got, `${quest} ${step} ${name}`).toBe(name === 'light_pillar' ? 'role:light' : name === 'coop_bar' ? 'role:hold_door' : FIT[name]);
        }
      }
    }
  });
});
