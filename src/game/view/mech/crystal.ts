// Vẽ cửa pha lê và công tắc/cần pha lê theo nhóm màu. Có art vùng (tiles_crystal_mine: crystal_door_closed/open,
// lever_off/on — phần pha lê/núm vẽ gần trắng) → tô màu nhóm bằng setTint; thiếu khung → khối màu tạm.
import { TILE } from '@/sim/grid';
import { CRYSTAL_ID, type CrystalInstance } from '@/sim/mechanisms/crystal';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

const NAMED: Record<string, number> = {
  cyan: 0x2de2ff,
  purple: 0xb266ff,
  orange: 0xff7a1a,
  lime: 0x9bff3c,
  gold: 0xffd23f,
  pink: 0xff4d8d,
};
const PALETTE = [0x2de2ff, 0xb266ff, 0xff7a1a, 0x9bff3c, 0xffd23f, 0xff4d8d];

registerMechView(CRYSTAL_ID, (scene, world, inst) => {
  const { open, on: onSet } = inst as unknown as CrystalInstance;
  const doors = world.level.spawns.filter((s) => s.kind === 'cdoor');
  const switches = world.level.spawns.filter((s) => s.kind === 'cswitch');
  const groupOf = (s: { data?: Record<string, string | number> }) => String(s.data?.blocks ?? s.data?.opens);
  // Màu nhóm: data.color nếu có (và nhóm khác dùng màu khác), không thì xoay vòng bảng màu theo thứ tự nhóm.
  const groups = [...new Set([...doors, ...switches].map(groupOf))];
  const colorOf = (s: { data?: Record<string, string | number> }) => {
    const g = groupOf(s);
    const named = NAMED[String(s.data?.color ?? '')];
    const usedNamed = groups.filter((x) => x !== g).some((x) => [...doors, ...switches].find((d) => groupOf(d) === x)?.data?.color === s.data?.color);
    return named !== undefined && !usedNamed ? named : PALETTE[groups.indexOf(g) % PALETTE.length]!;
  };

  const F = new MechFrames(scene, world);
  const mid = (t: number) => t * TILE + TILE / 2;
  const doorImgs = doors.map((d) => F.img('crystal_door_closed', mid(d.tx), mid(d.ty), 5)?.setTint(colorOf(d)) ?? null);
  const leverImgs = switches.map((s) => F.img('lever_off', mid(s.tx), mid(s.ty), 5)?.setTint(colorOf(s)) ?? null);

  const g = scene.add.graphics().setDepth(5);
  let key = '\u0000'; // khác mọi chuỗi nhóm → luôn vẽ lần đầu
  const draw = (now: number) => {
    const k = `${[...open].join(',')}|${switches.map((s) => (onSet.has(s) ? 1 : 0)).join('')}`;
    const animated = switches.some((s, i) => !leverImgs[i] && !onSet.has(s));
    if (k === key && !animated) return;
    key = k;
    g.clear();
    for (const [i, d] of doors.entries()) {
      const isOpen = open.has(groupOf(d));
      const im = doorImgs[i];
      if (im) {
        F.set(im, isOpen ? 'crystal_door_open' : 'crystal_door_closed');
        continue;
      }
      if (isOpen) continue;
      g.fillStyle(colorOf(d), 0.85).fillRect(d.tx * TILE + 4, d.ty * TILE + 4, TILE - 8, TILE - 8);
      g.lineStyle(3, 0xb266ff, 1).strokeRect(d.tx * TILE + 4, d.ty * TILE + 4, TILE - 8, TILE - 8);
    }
    for (const [i, s] of switches.entries()) {
      const on = onSet.has(s); // PD-468: cần gạt theo từng công tắc, không theo nhóm
      const im = leverImgs[i];
      if (im) {
        F.set(im, on ? 'lever_on' : 'lever_off');
        continue;
      }
      const pulse = on ? 0.4 : 0.6 + Math.sin(now / 250) * 0.3;
      g.fillStyle(on ? 0x9bff3c : colorOf(s), pulse).fillCircle(mid(s.tx), mid(s.ty), 18);
      g.lineStyle(3, 0xffffff, 0.8).strokeCircle(mid(s.tx), mid(s.ty), 18);
    }
  };
  return { update: (_a: number, now: number) => draw(now) };
});
