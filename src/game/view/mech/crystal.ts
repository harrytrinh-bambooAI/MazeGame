// Vẽ cửa pha lê và công tắc/cần pha lê theo nhóm màu. Có art vùng (tiles_crystal_mine: crystal_door_closed/open,
// lever_off/on — phần pha lê/núm vẽ gần trắng) → tô màu nhóm bằng setTint; thiếu khung → khối màu tạm.
import { TILE } from '@/sim/grid';
import { CRYSTAL_ID, type CrystalInstance } from '@/sim/mechanisms/crystal';
import { DEPTH } from '../../config';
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

type ReduceHost = { app?: { store: { get(): { settings: { reduceMotion?: boolean } } } } };
/** Lớp tilemap tối thiểu để gỡ / trả ô tường dưới cửa (LevelView dựng lớp 'walls' một lần từ lưới lúc vào màn). */
type TileLayer = { layer: { name: string }; getTileAt(x: number, y: number): { index: number } | null; removeTileAt(x: number, y: number): unknown; putTileAt(i: number, x: number, y: number): unknown };

/** Cửa vẽ TRÊN lớp tường (DEPTH.walls + 1), không thì ô `#` của cửa đóng bị wall_top che kín (DES-VID-01 A1). */
const DOOR_DEPTH = DEPTH.walls + 1;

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
  const doorImgs = doors.map((d) => F.img('crystal_door_closed', mid(d.tx), mid(d.ty), DOOR_DEPTH)?.setTint(colorOf(d)) ?? null);
  const leverImgs = switches.map((s) => F.img('lever_off', mid(s.tx), mid(s.ty), 5)?.setTint(colorOf(s)) ?? null);

  const reduce = () => !!(scene as unknown as ReduceHost).app?.store.get().settings.reduceMotion;
  // Gỡ ô wall_top dưới cửa khi cửa mở (lớp tường dựng một lần), trả lại khi đóng; sàn dưới cửa lấy từ ô sàn kề.
  const layers = scene.children.list as unknown as TileLayer[];
  const wallsLayer = layers.find((o) => o.layer?.name === 'walls' && typeof o.removeTileAt === 'function') ?? null;
  const floorLayer = layers.find((o) => o.layer?.name === 'floor' && typeof o.putTileAt === 'function') ?? null;
  const wallIdx = new Map(doors.map((d) => [d, wallsLayer?.getTileAt(d.tx, d.ty)?.index ?? -1] as const));
  const floorIdx = (tx: number, ty: number) =>
    ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dy]) => floorLayer?.getTileAt(tx + dx, ty + dy)?.index ?? -1).find((i) => i >= 0) ?? -1;
  const tileOpen = new Map<(typeof doors)[number], boolean>();
  const syncTile = (d: (typeof doors)[number], isOpen: boolean) => {
    if (tileOpen.get(d) === isOpen) return;
    tileOpen.set(d, isOpen);
    if (!wallsLayer || (wallIdx.get(d) ?? -1) < 0) return;
    if (isOpen) {
      wallsLayer.removeTileAt(d.tx, d.ty);
      const fi = floorIdx(d.tx, d.ty);
      if (floorLayer && fi >= 0) floorLayer.putTileAt(fi, d.tx, d.ty);
    } else {
      wallsLayer.putTileAt(wallIdx.get(d)!, d.tx, d.ty);
      floorLayer?.removeTileAt(d.tx, d.ty);
    }
  };

  const g = scene.add.graphics().setDepth(5);
  const gd = scene.add.graphics().setDepth(DOOR_DEPTH + 0.5); // viền, quầng, ổ khoá, cửa tạm — trên tường
  /** Ổ khoá 32 px trên đầu cửa: nền tối, viền + khoá màu nhóm (DES-VID-01 A4). */
  const lockBadge = (cx: number, cy: number, color: number) => {
    gd.fillStyle(0x10131f, 0.95).fillCircle(cx, cy, 16);
    gd.lineStyle(2, color, 1).strokeCircle(cx, cy, 16);
    gd.fillStyle(color, 1).fillRect(cx - 7, cy - 1, 14, 10);
    gd.lineStyle(3, color, 1).beginPath().arc(cx, cy - 1, 5, Math.PI, 0, false).strokePath();
  };
  let key = '\u0000'; // khác mọi chuỗi nhóm → luôn vẽ lần đầu
  const draw = (now: number) => {
    const near = (d: { tx: number; ty: number }) => world.heroes.some((h) => Math.hypot(h.pos.x - mid(d.tx), h.pos.y - mid(d.ty)) < 5 * TILE);
    const calm = reduce();
    // Nhịp sáng (A8): chỉ khi cửa đóng và có bạn trong ~5 ô; giảm chuyển động → quầng tĩnh 0,9.
    const breathing = !calm && doors.some((d) => !open.has(groupOf(d)) && near(d));
    const k = `${[...open].join(',')}|${switches.map((s) => (onSet.has(s) ? 1 : 0)).join('')}|${calm ? 1 : 0}${breathing ? 1 : 0}`;
    const animated = breathing || switches.some((s, i) => !leverImgs[i] && !onSet.has(s));
    if (k === key && !animated) return;
    key = k;
    g.clear();
    gd.clear();
    for (const [i, d] of doors.entries()) {
      const isOpen = open.has(groupOf(d));
      syncTile(d, isOpen);
      const col = colorOf(d);
      const x = d.tx * TILE;
      const y = d.ty * TILE;
      const im = doorImgs[i];
      if (im) F.set(im, isOpen ? 'crystal_door_open' : 'crystal_door_closed');
      if (isOpen) {
        gd.lineStyle(2, 0x8a93a6, 0.6).strokeRect(x + 1, y + 1, TILE - 2, TILE - 2); // mở: viền xám, không quầng, không khoá
        continue;
      }
      if (!im) {
        gd.fillStyle(col, 0.85).fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
        gd.lineStyle(3, 0xb266ff, 1).strokeRect(x + 4, y + 4, TILE - 8, TILE - 8);
      }
      // Viền 3 px + quầng ~8 px màu nhóm (A3), tách cửa khỏi tường kể cả trong vùng tối.
      const glow = calm ? 0.9 : near(d) ? 0.8 + 0.2 * Math.sin((now / 1600) * Math.PI * 2) : 0.8;
      for (let r = 1; r <= 4; r++) gd.lineStyle(2, col, glow * 0.5 * (1 - (r - 1) / 4)).strokeRect(x - r * 2, y - r * 2, TILE + r * 4, TILE + r * 4);
      gd.lineStyle(3, col, glow).strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
      lockBadge(x + TILE / 2, y + 6, col);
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
