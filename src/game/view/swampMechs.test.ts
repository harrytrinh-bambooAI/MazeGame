// S3-c · Đầm Lầy Sương phần hình: van (SWAMP-07), dấu giả (SWAMP-21), máu xe (SWAMP-19), chấm mạng đèn cầu (SWAMP-04/22).
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { BRIDGE_ID, type BridgeInstance } from '@/sim/mechanisms/bridge';
import { MIST_ID, type MistInstance } from '@/sim/mechanisms/mist';
import { VALVE_ID, type ValveInstance } from '@/sim/mechanisms/valve';
import { World } from '@/sim/world';
import { CART_BAR, FAKE_CLUE, VALVE_FLASH_MS, VALVE_LIME, VALVE_RED, cartBar, closingAlpha, lampNetDots, valveFlash, valveLook } from './swampMechs';

const content = getContent();
const idle = { mx: 0, my: 0, attack: false, interact: false };
const swampWorld = (prefix: string, has: (w: World) => boolean) => {
  for (let i = 0; i < 40; i++) {
    const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: `${prefix}-${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 45) });
    if (has(w)) return w;
  }
  throw new Error(`không có màn Đầm phù hợp (${prefix})`);
};

describe('US-M4SWAMP-07 · cần gạt van đỏ ↔ lime + cửa van', () => {
  it('đóng: đèn đỏ, núm xuống, cửa chắn; mở: lime, núm lên, cửa mở; chờ đóng khi ô còn người', () => {
    expect(valveLook({ open: false, pendingClose: false })).toEqual({ light: 'red', color: VALVE_RED, knob: 'down', gate: 'closed' });
    expect(valveLook({ open: true, pendingClose: false })).toEqual({ light: 'lime', color: VALVE_LIME, knob: 'up', gate: 'open' });
    expect(valveLook({ open: false, pendingClose: true }).gate).toBe('closing');
  });

  it('hình đọc đúng trạng thái sim khi gạt thật (E ở cần) — đổi màu ngay bước sau, gạt lại về đỏ', () => {
    const w = swampWorld('vv', (x) => x.level.spawns.some((s) => s.kind === 'vgate'));
    w.enemies.length = 0;
    const v = (w.mechs.find((m) => m.id === VALVE_ID)!.inst as ValveInstance).valves[0]!;
    const lever = v.levers[0]!;
    const pull = () => {
      w.hero.pos = { x: lever.tx * 64 + 32, y: lever.ty * 64 + 32 };
      w.step({ ...idle, interact: true });
      w.step(idle);
    };
    expect(valveLook(v).light).toBe('red');
    pull();
    expect(valveLook(v)).toMatchObject({ light: 'lime', knob: 'up', gate: 'open' });
    pull();
    expect(valveLook(v).light).toBe('red');
  });

  it('vòng lóe khi gạt tắt dần trong 300 ms; giảm chuyển động → không lóe (màu đổi tức thì)', () => {
    expect(valveFlash(0, false)).toBe(1);
    expect(valveFlash(VALVE_FLASH_MS / 2, false)).toBeCloseTo(0.5);
    expect(valveFlash(VALVE_FLASH_MS, false)).toBe(0);
    expect(valveFlash(0, true)).toBe(0);
    expect(closingAlpha(0, true)).toBe(0.5);
    expect(closingAlpha(1234, true)).toBe(0.5);
    const a = closingAlpha(100, false);
    expect(a).toBeGreaterThanOrEqual(0.35);
    expect(a).toBeLessThanOrEqual(0.65);
  });
});

describe('US-M4SWAMP-21 · báo dấu giả', () => {
  it('icon trước, chữ ngắn; câu đọc to không có icon', () => {
    expect(FAKE_CLUE.text.startsWith('🐾')).toBe(true);
    expect(FAKE_CLUE.text.split(' ').length).toBeLessThanOrEqual(6);
    expect(FAKE_CLUE.speak).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(FAKE_CLUE.text).toContain(FAKE_CLUE.speak);
  });
});

describe('US-M4SWAMP-19 · thanh máu xe hộ tống', () => {
  it('xe bất tử (không maxHp) → không vẽ; 100 máu: lime > 50, vàng > 25, đỏ; kẹp 0..1', () => {
    expect(cartBar(null)).toBeNull();
    expect(cartBar({})).toBeNull();
    expect(cartBar({ hp: 100, maxHp: 100 })).toEqual({ ratio: 1, color: VALVE_LIME });
    expect(cartBar({ hp: 40, maxHp: 100 })!.color).toBe(0xffd23f);
    expect(cartBar({ hp: 10, maxHp: 100 })).toEqual({ ratio: 0.1, color: VALVE_RED });
    expect(cartBar({ hp: -5, maxHp: 100 })!.ratio).toBe(0);
    expect(CART_BAR.w).toBeLessThanOrEqual(64); // nhỏ, không rộng quá một ô
  });
});

describe('US-M4SWAMP-04/22 · chấm tiến độ mạng đèn trên cầu ánh sáng', () => {
  it('đọc đèn như sim: bật dần từng đèn → n/N tăng; đủ → cầu tự hiện (bước sim kế)', () => {
    const w = swampWorld('ln', (x) => ((x.mechs.find((m) => m.id === BRIDGE_ID)?.inst as BridgeInstance | undefined)?.network.size ?? 0) > 0);
    w.enemies.length = 0;
    const b = w.mechs.find((m) => m.id === BRIDGE_ID)!.inst as BridgeInstance;
    const [grp, lamps] = [...b.network][0]!;
    const mlamps = lamps.filter((l) => l.kind === 'mlamp');
    expect(mlamps.length).toBe(lamps.length); // bản thường: mạng toàn đèn xua sương
    const d0 = lampNetDots(w, lamps);
    expect(d0).toEqual({ on: 0, total: lamps.length, lit: lamps.map(() => false) });
    const lit = (w.mechs.find((m) => m.id === MIST_ID)!.inst as MistInstance).lit as Set<string>;
    lit.add(lamps[0]!.id); // giả lập đã bật 1 đèn (chỉ đọc ở view)
    expect(lampNetDots(w, lamps).on).toBe(1);
    expect(lampNetDots(w, lamps).lit[0]).toBe(true);
    for (const l of lamps) lit.add(l.id);
    expect(lampNetDots(w, lamps).on).toBe(lamps.length);
    w.step(idle);
    expect(b.fixed.has(grp)).toBe(true);
  });
});
