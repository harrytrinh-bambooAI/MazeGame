// Thành Cổ phần hình (S4-d): US-M4GEAR-01 (sàn 3 biến thể + vạch dẫn theo khu), 07 (đèn xưởng, đèn đỏ cảnh báo), 08 (chớp bản đồ nhỏ).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { GEAR_CYCLE } from '@/sim/mechanisms/gear';
import { NO_INPUT, type SimEvent } from '@/sim/types';
import { World } from '@/sim/world';
import { floorFrame } from './floorPattern';
import {
  GEAR_LIGHTS,
  WallFlashes,
  ZONE_COLORS,
  beaconLook,
  beaconOn,
  beaconsOf,
  factoryLampLevel,
  factoryLamps,
  guideStripes,
  lampOnAtMs,
  pistonWarning,
} from './gearLights';

const gen = (seed: string) => generateMaze({ id: seed, regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel! }).level;

describe('US-M4GEAR-01 · sàn tấm thép + vạch dẫn màu theo khu', () => {
  it('AC-M4GEAR-01-1 · sàn có đúng biến thể trơn / lưới thoát hơi (+ bánh răng ít); vạch vàng floor_3 không rải ngẫu nhiên', () => {
    const seen = new Map<string, number>();
    for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) seen.set(floorFrame('gear_citadel', x, y), (seen.get(floorFrame('gear_citadel', x, y)) ?? 0) + 1);
    expect(seen.has('floor_3')).toBe(false);
    expect(seen.get('floor_0')! / 3600).toBeGreaterThan(0.6); // trơn chiếm đa số
    expect(seen.get('floor_1')! / 3600).toBeGreaterThan(0.1); // lưới thoát hơi
    // Vùng khác giữ nguyên cách chọn cũ.
    expect(floorFrame('crystal_mine', 3, 4)).toBe(floorFrame(undefined, 3, 4));
  });

  it('AC-M4GEAR-01-2 · 30 màn: vạch dẫn dọc tuyến chính có đủ 3 màu khu đỏ → cam → lime theo thứ tự', () => {
    for (let i = 0; i < 30; i++) {
      const lv = gen(`gv-${i}`);
      const st = guideStripes(lv);
      expect(st.length, `seed ${i}`).toBeGreaterThan(3);
      expect(new Set(st.map((s) => s.zone)), `seed ${i}`).toEqual(new Set(['red', 'orange', 'lime']));
      // Màu đúng bảng, khu không đi lùi (đỏ trước cam trước lime).
      const order = st.map((s) => ZONE_COLORS.findIndex((z) => z.name === s.zone));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const s of st) expect(s.color).toBe(ZONE_COLORS.find((z) => z.name === s.zone)!.color);
      // Không vẽ lên ô có vật / tường đổi chỗ.
      const occupied = new Set(lv.spawns.filter((s) => !s.data?.landmark && !s.data?.decor).map((s) => `${s.tx},${s.ty}`));
      const gw = new Set(lv.spawns.filter((s) => s.kind === 'gwall').map((s) => `${s.tx},${s.ty}`));
      for (const s of st) expect(occupied.has(`${s.tx},${s.ty}`) || gw.has(`${s.tx},${s.ty}`)).toBe(false);
    }
  });
});

describe('US-M4GEAR-07 · đèn xưởng + đèn đỏ cảnh báo ban đêm', () => {
  it('AC-M4GEAR-07-1 · ngày tắt, đêm sáng; hoàng hôn bật lần lượt theo dãy trái → phải; quầng vàng 2,5 ô', () => {
    const B = GEAR_LIGHTS.bands;
    for (let b = 0; b < B; b++) {
      expect(factoryLampLevel({ phase: 'day', nightness: 0 }, b)).toBe(0);
      expect(factoryLampLevel({ phase: 'night', nightness: 1 }, b)).toBe(1);
    }
    // Mốc bật tăng dần theo dãy, dãy cuối bật xong đúng lúc hết hoàng hôn.
    const on = Array.from({ length: B }, (_, b) => lampOnAtMs(b));
    expect(on).toEqual([...on].sort((a, c) => a - c));
    expect(on[0]).toBe(0);
    expect(on[B - 1]! + GEAR_LIGHTS.rampMs).toBeCloseTo(GEAR_LIGHTS.totalMs);
    // Giữa hoàng hôn: dãy trái đã sáng, dãy phải còn tắt.
    const mid = { phase: 'dusk' as const, nightness: 0.5 };
    expect(factoryLampLevel(mid, 0)).toBe(1);
    expect(factoryLampLevel(mid, B - 1)).toBe(0);
    // Không chập chờn: theo thời gian độ sáng từng dãy chỉ tăng (an toàn nhạy sáng, giống nhau khi giảm chuyển động).
    for (let b = 0; b < B; b++) {
      let prev = 0;
      for (let ms = 0; ms <= GEAR_LIGHTS.totalMs; ms += 50) {
        const v = factoryLampLevel({ phase: 'dusk', nightness: ms / GEAR_LIGHTS.totalMs }, b);
        expect(v).toBeGreaterThanOrEqual(prev);
        prev = v;
      }
      expect(prev).toBe(1);
    }
    expect(GEAR_LIGHTS.lampRadius).toBe(2.5);
    expect(GEAR_LIGHTS.lampColor).toBe(0xffd23f);
    // Màn thật có đèn ở đủ các dãy.
    const lamps = factoryLamps(gen('gl-1'));
    expect(lamps.length).toBeGreaterThan(3);
    expect(new Set(lamps.map((l) => l.band)).size).toBeGreaterThanOrEqual(3);
  });

  it('AC-M4GEAR-07-2 · đèn đỏ #FF4D2E chỉ sáng khi tường/búa SẮP chuyển động; điểm neo / cần gạt tắt thì không', () => {
    expect(GEAR_LIGHTS.beaconColor).toBe(0xff4d2e);
    const wall = { tx: 1, ty: 1, kind: 'gwall' as const, phase: 0, id: 'w' };
    const o = GEAR_CYCLE.openMs;
    expect(beaconOn(wall, o - 1)).toBe(false); // còn mở
    expect(beaconOn(wall, o + 10)).toBe(true); // báo trước
    expect(beaconOn(wall, o + GEAR_CYCLE.warnMs + 10)).toBe(false); // đã đóng
    expect(beaconOn(wall, o + 10, true)).toBe(false); // điểm neo giữ mở
    // Búa piston: chu kỳ 3 s, báo [1,1 s; 2,6 s), đập ở 2,6 s.
    expect([1000, 1100, 2599, 2600].map((t) => pistonWarning(t, 0))).toEqual([false, true, true, false]);
    // Màn thật: có đèn cho mọi tường đổi chỗ và búa piston.
    const lv = gen('gl-2');
    const bs = beaconsOf(lv);
    expect(bs.filter((b) => b.kind === 'gwall').length).toBe(lv.spawns.filter((s) => s.kind === 'gwall').length);
    expect(bs.length).toBeGreaterThan(0);
  });

  it('AC-M4GEAR-07-2 · đèn đỏ quay ≤ 3 vòng/s; giảm chuyển động (PD-419): không quay, sáng mờ dần chậm', () => {
    expect(GEAR_LIGHTS.beaconRps).toBeLessThanOrEqual(3);
    expect(beaconLook(0, false).angle).not.toBe(beaconLook(400, false).angle);
    expect(beaconLook(400, false).alpha).toBe(1);
    for (let t = 0; t < 3000; t += 37) {
      const r = beaconLook(t, true);
      expect(r.angle).toBe(0);
      expect(r.alpha).toBeGreaterThanOrEqual(0.5); // luôn thấy, không tắt hẳn
    }
  });
});

describe('US-M4GEAR-08 · bản đồ nhỏ chớp vàng đoạn tường vừa đổi', () => {
  const ev = (tx: number, ty: number, untilMs: number): SimEvent => ({ type: 'wallShift', tx, ty, closed: true, untilMs });

  it('AC-M4GEAR-08-1 · chớp 2,0 s, 2 lần/s (4 nhịp sáng); nhiều đoạn chớp độc lập', () => {
    const f = new WallFlashes();
    f.onEvent(ev(3, 4, 2000));
    f.onEvent(ev(7, 8, 3000)); // đoạn thứ hai đổi chỗ trễ 1 s
    f.onEvent({ type: 'hint', text: 'x' }); // sự kiện khác bỏ qua
    let beats = 0;
    let prev = false;
    for (let t = 0; t < 2000; t += 10) {
      const on = f.list(t, false).find((x) => x.tx === 3)!.on;
      if (on && !prev) beats++;
      prev = on;
    }
    expect(beats).toBe(4);
    expect(f.list(1500, false).map((x) => x.tx).sort()).toEqual([3, 7]);
    expect(GEAR_LIGHTS.flashColor).toBe(0xffd23f);
    expect(GEAR_LIGHTS.flashMs).toBe(2000);
  });

  it('AC-M4GEAR-08-2 · hết 2,0 s → về màu thường; giảm chuyển động: vàng đặc suốt 2,0 s', () => {
    const f = new WallFlashes();
    f.onEvent(ev(3, 4, 2000));
    for (let t = 0; t < 2000; t += 10) expect(f.list(t, true)[0]!.on).toBe(true);
    expect(f.list(2000, true)).toEqual([]);
    expect(f.list(2600, false)).toEqual([]);
  });

  it('sim phát `wallShift` đúng ô khi tường đổi chỗ, hạn = giờ sim + 2,0 s (nguồn sự kiện của HUD)', () => {
    const content = getContent();
    const w = new World(gen('gw-t'), content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    w.enemies.length = 0;
    w.hero.pos = { x: 2 * 64 + 32, y: 2 * 64 + 32 };
    const flashes = new WallFlashes();
    let got: Extract<SimEvent, { type: 'wallShift' }> | null = null;
    for (let i = 0; i < 60 * 9 && !got; i++) {
      w.step(NO_INPUT);
      for (const e of w.drainEvents()) {
        flashes.onEvent(e);
        if (e.type === 'wallShift') got = e;
      }
    }
    expect(got).not.toBeNull();
    expect(got!.untilMs - w.time).toBe(GEAR_LIGHTS.flashMs);
    expect(w.grid.isSolid(got!.tx, got!.ty)).toBe(got!.closed);
    expect(flashes.list(w.time, false).some((f) => f.tx === got!.tx && f.ty === got!.ty)).toBe(true);
  });
});
