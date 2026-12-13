// Lô 7 (Docs/qa/AUTOMATION-PLAN.md) · TC-M4CASTLE-03-1: gương xoay trong mê cung Lâu Đài — đặt lại về hướng đầu, không khóa đường.
// Gọi thẳng `interact` của cơ chế chuỗi ánh sáng (đứng cạnh gương + E), không chạy bot.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Tile } from './grid';
import type { Spawn } from './level';
import type { LightInstance } from './mechanisms/lightchain';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();

function castleWithMirror() {
  let seed = '';
  for (let i = 0; i < 30 && !seed; i++) if (resolveLevel(content, `gen:sun_moon_castle:l${i}`, 41).level.spawns.some((s) => s.kind === 'lmirror')) seed = `l${i}`;
  expect(seed).not.toBe('');
  const r = resolveLevel(content, `gen:sun_moon_castle:${seed}`, 41);
  const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 45) });
  const inst = w.mechs.find((m) => m.id === 'lightchain')!.inst as LightInstance;
  const c = inst.chains[0]!;
  const at = (s: Spawn) => (x: Spawn) => x === s;
  /** Bé bấm E cạnh gương: true nếu cơ chế nhận lệnh. */
  const press = () => inst.interact!(w, at(c.mirror), w.hero);
  const gatesClosed = () => c.gates.every((g) => w.grid.get(g.tx, g.ty) === Tile.Gate);
  return { w, c, press, gatesClosed, start: Number(c.mirror.data?.start ?? 2) };
}

describe('Lô 7 · gương xoay Lâu Đài', () => {
  it('TC-M4CASTLE-03-1 · gương lệch vẫn xoay tiếp được (mỗi E một nấc, vòng 4 nấc), cửa chỉ mở khi đúng hướng; mở rồi không khóa lại đường', () => {
    const { w, c, press, gatesClosed, start } = castleWithMirror();
    expect(c.dir).toBe(start);
    expect(gatesClosed()).toBe(true);
    let turns = 0;
    while (!c.open && turns < 4) {
      expect(press()).toBe(true); // không bao giờ kẹt
      turns++;
      expect(c.dir).toBe((start + turns) % 4);
      if (!c.open) expect(gatesClosed()).toBe(true); // hướng lệch: cửa liên kết vẫn đóng
    }
    expect(c.open).toBe(true);
    expect(turns).toBeLessThanOrEqual(3);
    for (let i = 0; i < 120; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(c.gates.every((g) => w.grid.get(g.tx, g.ty) === Tile.Floor)).toBe(true);
  });

  // BUG? AC-M4CASTLE-03-1: chưa có "nút đặt lại" riêng; cửa nắng đã mở là mở vĩnh viễn và gương đã mở cửa không nhận E nữa
  // → không thể "đặt lại: mọi gương về hướng đầu, cửa liên kết đóng lại".
  it.fails('TC-M4CASTLE-03-1 · BUG? sau khi gương đã mở cửa, bấm đặt lại: gương về hướng đầu và cửa liên kết đóng lại', () => {
    const { c, press, gatesClosed, start } = castleWithMirror();
    for (let i = 0; i < 4 && !c.open; i++) press();
    expect(c.open).toBe(true);
    expect(press()).toBe(true); // đặt lại
    expect(c.dir).toBe(start);
    expect(c.open).toBe(false);
    expect(gatesClosed()).toBe(true);
  });
});
