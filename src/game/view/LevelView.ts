// Vẽ bố cục màn: nền + tường (tilemap từ tileset dựng lúc chạy) và vật thể (cửa, rương, chìa, bẫy, lối thoát…).
import Phaser from 'phaser';
import { Tile, TILE } from '@/sim/grid';
import type { Spawn } from '@/sim/level';
import type { World } from '@/sim/world';
import { frameSource } from '../assets/AssetLoader';
import { DEPTH, RES } from '../config';

const FLOOR = ['floor_0', 'floor_1', 'floor_2', 'floor_3', 'floor_path'];
const WALL_TOP = Array.from({ length: 16 }, (_, i) => `wall_top_${i}`);
const WALL_FACE = ['wall_face_0', 'wall_face_1', 'wall_face_2'];
const TILESET_FRAMES = [...FLOOR, ...WALL_TOP, ...WALL_FACE];

/** Băm ô → số ổn định (biến thể nền/trang trí không đổi giữa các lần vào). */
const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export class LevelView {
  private doors = new Map<string, Phaser.GameObjects.Image>();
  private chests = new Map<string, Phaser.GameObjects.Image>();
  private keys = new Map<string, Phaser.GameObjects.Image>();
  private spikes = new Map<string, Phaser.GameObjects.Image>();

  constructor(
    private scene: Phaser.Scene,
    private world: World,
    private tileGroup = 'tiles_forest',
  ) {
    this.buildTilemap();
    this.buildObjects();
  }

  private img(x: number, y: number, frame: string, fallbackColor = 0x888888): Phaser.GameObjects.Image {
    const src = frameSource(this.scene, this.tileGroup, frame);
    if (src) return this.scene.add.image(x, y, src.key, src.frame).setScale(1 / RES);
    return this.scene.add.image(x, y, 'ph_dot').setTint(fallbackColor).setScale(2 / RES);
  }

  private buildTilemap() {
    const s = this.scene;
    const T = TILE * RES;
    const key = `tileset:${this.tileGroup}:${RES}`;
    if (!s.textures.exists(key)) {
      const canvas = s.textures.createCanvas(key, TILESET_FRAMES.length * T, T)!;
      TILESET_FRAMES.forEach((name, i) => {
        const src = frameSource(s, this.tileGroup, name);
        if (src) canvas.drawFrame(src.key, src.frame, i * T, 0);
        else {
          const ctx = canvas.context;
          ctx.fillStyle = name.startsWith('wall_top') ? '#2f5a2a' : name.startsWith('wall_face') ? '#1b2a20' : '#22351f';
          ctx.fillRect(i * T, 0, T, name.startsWith('wall_face') ? T / 4 : T);
        }
      });
      canvas.refresh();
    }
    const { grid } = this.world;
    const map = s.make.tilemap({ tileWidth: T, tileHeight: T, width: grid.w, height: grid.h });
    const tileset = map.addTilesetImage(key, key, T, T, 0, 0)!;
    const floor = map.createBlankLayer('floor', tileset)!;
    const faces = map.createBlankLayer('faces', tileset)!;
    const walls = map.createBlankLayer('walls', tileset)!;
    const idx = (name: string) => TILESET_FRAMES.indexOf(name);
    const isWall = (x: number, y: number) => grid.isWall(x, y);
    for (let y = 0; y < grid.h; y++) {
      for (let x = 0; x < grid.w; x++) {
        if (isWall(x, y)) {
          const mask = (isWall(x, y - 1) ? 1 : 0) | (isWall(x + 1, y) ? 2 : 0) | (isWall(x, y + 1) ? 4 : 0) | (isWall(x - 1, y) ? 8 : 0);
          walls.putTileAt(idx(`wall_top_${mask}`), x, y);
          continue;
        }
        const r = hash(x, y);
        floor.putTileAt(idx(r < 0.7 ? 'floor_0' : r < 0.8 ? 'floor_1' : r < 0.9 ? 'floor_2' : 'floor_3'), x, y);
        if (isWall(x, y - 1)) faces.putTileAt(idx(WALL_FACE[Math.floor(hash(y, x) * 3)]!), x, y);
      }
    }
    for (const [layer, depth] of [
      [floor, DEPTH.floor],
      [faces, DEPTH.floorFx],
      [walls, DEPTH.walls],
    ] as const) {
      layer.setScale(1 / RES).setDepth(depth);
    }
  }

  private buildObjects() {
    const w = this.world;
    const c = (s: Spawn) => ({ x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 });
    const occupied = new Set(w.level.spawns.map((s) => `${s.tx},${s.ty}`));

    for (const s of w.safes) {
      const p = c(s);
      this.img(p.x, p.y, 'safe_pad', 0x2de2ff).setDepth(DEPTH.floorObjects);
    }
    for (const t of w.traps) {
      const p = c(t.spawn);
      this.spikes.set(t.spawn.id, this.img(p.x, p.y, 'spike_0', 0xff7a1a).setDepth(DEPTH.floorObjects));
    }
    for (const s of w.level.spawns.filter((x) => x.kind === 'pillar')) {
      const p = c(s);
      this.img(p.x, p.y - 8, 'light_pillar_off', 0x666688).setDepth(DEPTH.actors + p.y);
    }
    for (const s of w.exits) {
      const p = c(s);
      this.img(p.x, p.y, 'exit_open', 0x9bff3c).setDepth(DEPTH.actors + p.y);
    }
    for (const s of w.doors) {
      const p = c(s);
      const vertical = w.grid.isWall(s.tx, s.ty - 1) && w.grid.isWall(s.tx, s.ty + 1) && !w.grid.isWall(s.tx - 1, s.ty);
      const d = this.img(p.x, p.y, 'door_locked', 0x2de2ff).setDepth(DEPTH.actors + p.y);
      if (vertical) d.setAngle(90);
      this.doors.set(s.id, d);
    }
    for (const ch of w.chests) {
      const p = c(ch.spawn);
      this.chests.set(ch.spawn.id, this.img(p.x, p.y, ch.opened ? 'chest_open' : 'chest_closed', 0xffd23f).setDepth(DEPTH.actors + p.y));
    }
    for (const k of w.keysOnGround) {
      const p = c(k);
      const img = this.img(p.x, p.y, 'key', 0x9bff3c).setDepth(DEPTH.actors + p.y);
      this.scene.tweens.add({ targets: img, y: p.y - 6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.keys.set(k.id, img);
    }
    // Trang trí thưa, không đặt lên ô có vật thể.
    for (let y = 1; y < w.grid.h - 1; y++) {
      for (let x = 1; x < w.grid.w - 1; x++) {
        if (w.grid.get(x, y) !== Tile.Floor || occupied.has(`${x},${y}`)) continue;
        const r = hash(x + 101, y + 7);
        if (r > 0.07) continue;
        const px = x * TILE + 16 + hash(x, y + 3) * 32;
        const py = y * TILE + 16 + hash(x + 9, y) * 32;
        this.img(px, py, `deco_${Math.floor(hash(y, x + 5) * 6)}`, 0x3a6b3a).setDepth(DEPTH.floorObjects + 1).setAlpha(0.95);
      }
    }
  }

  setFrame(img: Phaser.GameObjects.Image | undefined, frame: string) {
    if (!img) return;
    const src = frameSource(this.scene, this.tileGroup, frame);
    if (src && img.frame.name !== frame) img.setTexture(src.key, src.frame);
  }

  /** Đồng bộ trạng thái vật thể với mô phỏng (gọi mỗi khung hình). */
  sync() {
    const w = this.world;
    for (const t of w.traps) {
      const frame = { hidden: 'spike_0', warn: 'spike_1', active: 'spike_2', retract: 'spike_3' }[t.phase];
      this.setFrame(this.spikes.get(t.spawn.id), frame);
    }
  }

  openDoor(id: string) {
    const d = this.doors.get(id);
    this.setFrame(d, 'door_open');
    if (d) d.setDepth(DEPTH.floorObjects);
  }

  openChest(id: string) {
    this.setFrame(this.chests.get(id), 'chest_open');
  }

  takeKey(id: string) {
    const k = this.keys.get(id);
    if (!k) return;
    this.scene.tweens.killTweensOf(k);
    this.scene.tweens.add({ targets: k, y: k.y - 40, alpha: 0, scale: k.scale * 1.4, duration: 350, onComplete: () => k.destroy() });
    this.keys.delete(id);
  }
}
