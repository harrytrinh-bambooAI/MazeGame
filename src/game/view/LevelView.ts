// Vẽ bố cục màn: nền + tường (tilemap từ tileset dựng lúc chạy) và vật thể (cửa, rương, chìa, bẫy, lối thoát…).
import Phaser from 'phaser';
import { Tile, TILE } from '@/sim/grid';
import type { Spawn } from '@/sim/level';
import type { World } from '@/sim/world';
import { CLASS_PROPS } from '@/assets/pairs';
import { frameSource, whenLazy } from '../assets/AssetLoader';
import { pickupFrame } from './pickupLook';
import { floorFrame } from './floorPattern';
import { CART_BAR, cartBar } from './swampMechs';
import { coopBridgeFrame, coopBridgeSpot, coopCartOf, coopPropOf } from './coopProps';
import { DEPTH, FONT, RES } from '../config';
import { towerSegments, type TowerSegment } from '@/domain/story/progress';
import { npcCoreLook, NPC_CORE } from './npcCore';
import { VillageView } from './villageView';
import { decoBlocked, FIXED_DECOS, GATE_OPEN_TINT, HIDDEN_DECOS, regionCell, regionOpen } from './villageArt';
import { npcIcon } from './npcIcons';
import { CLASS_PAD } from '@/app/classPad';
import { isQuizLevel } from '@/domain/race';
import { knightNpcShapes, questMarkerBob, questMarkerLook, QUEST_MARKER_BOB } from './gearProps';
import { paintShapes } from './gearPaint';

const FLOOR = ['floor_0', 'floor_1', 'floor_2', 'floor_3', 'floor_path'];
const WALL_TOP = Array.from({ length: 16 }, (_, i) => `wall_top_${i}`);
const WALL_FACE = ['wall_face_0', 'wall_face_1', 'wall_face_2'];
const TILESET_FRAMES = [...FLOOR, ...WALL_TOP, ...WALL_FACE];

/** Hình chìa khóa trên sàn (mọi vùng dùng chung) — hook test `mapDump().keyKind` đọc từ đây. */
export const KEY_SPRITE = { frame: 'key', tint: 0x9bff3c } as const;

/** Lớp trang trí đã vẽ (chỉ ghi lại để test đo bằng log, không ảnh hưởng gì): khung nền từng ô + đồ trang trí sàn. */
export interface DecorDump {
  tileset: string;
  /** Mỗi hàng: '0'..'3' = khung nền `floor_N` của ô sàn, ' ' = ô không vẽ nền (tường…). */
  floor: string[];
  items: { tx: number; ty: number; x: number; y: number; frame: string }[];
}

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
  private questImgs = new Map<string, Phaser.GameObjects.Image>();
  /** Bản ghi lớp trang trí (test đo A-04 bằng log). */
  readonly decor: DecorDump;
  /** #60: thảm, biển, lối sáng, nhãn NPC — chỉ có ở Làng. */
  village: VillageView | undefined;

  constructor(
    private scene: Phaser.Scene,
    readonly world: World,
    private tileGroup = 'tiles_forest',
    /** Giảm chuyển động: dấu "!" / manh mối đứng yên (đọc lúc dựng màn). */
    private reduceMotion: () => boolean = () => false,
    /** US-090: nhóm tile Gốc của vùng; khung bộ map thiếu thì lấy khung Gốc cùng tên. */
    private baseGroup = tileGroup,
  ) {
    this.decor = { tileset: tileGroup, floor: Array.from({ length: world.grid.h }, () => ' '.repeat(world.grid.w)), items: [] };
    this.buildTilemap();
    this.buildObjects();
  }

  /** Nhấp nhô lên-xuống; amp 0 (giảm chuyển động) → không tạo tween. */
  private bob(img: Phaser.GameObjects.Image, y: number, amp: number, duration: number) {
    if (amp > 0) this.scene.tweens.add({ targets: img, y: y - amp, duration, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  private fs(frame: string) {
    return frameSource(this.scene, this.tileGroup, frame) ?? (this.baseGroup !== this.tileGroup ? frameSource(this.scene, this.baseGroup, frame) : null);
  }

  private img(x: number, y: number, frame: string, fallbackColor = 0x888888): Phaser.GameObjects.Image {
    const src = this.fs(frame) ?? frameSource(this.scene, 'props_quest', frame);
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
        const src = this.fs(name);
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
        const ff = floorFrame(this.world.level.regionId, x, y);
        floor.putTileAt(idx(ff), x, y);
        const row = this.decor.floor[y]!;
        this.decor.floor[y] = row.slice(0, x) + ff.slice('floor_'.length) + row.slice(x + 1);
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
      this.safeImgs.set(s.id, this.img(p.x, p.y, 'safe_pad', 0x2de2ff).setDepth(DEPTH.floorObjects));
      if (w.usedSafes.has(s.id)) this.markSafeUsed(s.id, false);
    }
    for (const t of w.traps) {
      const p = c(t.spawn);
      this.spikes.set(t.spawn.id, this.img(p.x, p.y, 'spike_0', 0xff7a1a).setDepth(DEPTH.floorObjects));
    }
    // Làng: NPC (hình tạm + tên), cổng vùng màu theo vùng, tháp Đèn Trụ 5 đoạn.
    if (w.level.id === 'village') this.village = new VillageView(this.scene, w, this.tileGroup);
    for (const n of w.npcs) {
      const p = c(n);
      if (n.kind === 'tower') {
        if (this.village?.hasPlaza) continue; // bệ biểu tượng thay tháp và cột 5 màu (PD-1167)
        for (let i = 0; i < 9; i++) {
          const src = this.fs(`tower_${i}`);
          if (src) this.scene.add.image(p.x + ((i % 3) - 1) * TILE, p.y + (Math.floor(i / 3) - 1) * TILE, src.key, src.frame).setScale(1 / RES).setDepth(DEPTH.walls + 1);
        }
        this.tower = this.scene.add.graphics().setDepth(DEPTH.actors + p.y + 40);
        this.towerPos = p;
        this.drawTower(towerSegments(this.world.content, {}));
        continue;
      }
      if (n.kind === 'gate') {
        const region = this.world.content.regionById.get(n.regionId ?? '');
        const color = Phaser.Display.Color.HexStringToColor(region?.gateColor ?? '#9BFF3C').color;
        const open = regionOpen(n.regionId ?? '', []); // vùng mở thêm của bé: `setGates`
        const g = this.img(p.x, p.y, open ? 'exit_open' : 'exit_closed', color).setTint(color).setDepth(DEPTH.actors + p.y);
        this.label(p.x, p.y - 46, region?.name ?? '', region?.gateColor ?? '#FFFFFF');
        this.gates.set(n.regionId ?? '', g);
        continue;
      }
      // DN-10: Bệ Đổi Nghề (hình props_class, neo chân như nhân vật). Khoá thì tắt cột sáng.
      if (n.npcId === CLASS_PAD) {
        // Hình tải khi cần (K-260101-117): chưa tới thì chỉ có nhãn, tới nơi thì Bệ hiện ra.
        whenLazy(this.scene, CLASS_PROPS, () => {
          const locked = !!n.data?.['locked'];
          const pad = this.scene.add.sprite(p.x, p.y + 16, 'props_class', locked ? 'class_pad_locked_side/00' : 'class_pad_side/00').setScale(1 / RES).setDepth(DEPTH.actors + p.y);
          if (!locked && !this.reduceMotion() && this.scene.anims.exists('props_class.class_pad.side')) pad.play('props_class.class_pad.side');
        });
        this.npcLabel(p, 90, 'Đổi nghề', '#2DE2FF');
        continue;
      }
      // Tên + nhãn đọc từ npcs.json (đổi tên trong file cấu hình, không sửa code).
      const def = this.world.content.npcs.get(n.npcId ?? '');
      const npcLabel = def ? `${npcIcon(def)} ${def.label ? `${def.name} · ${def.label}` : def.name}`.trim() : '';
      if (n.npcId === 'pedestal' && this.fs('pedestal')) {
        this.img(p.x, p.y, 'pedestal').setDepth(DEPTH.actors + p.y);
        this.npcLabel(p, 50, npcLabel, '#C08BFF');
        continue;
      }
      // Trạm nhiệm vụ vùng: cột trạm tô màu cổng vùng cạnh NPC (khung `outpost` nếu có).
      const region = def?.region ? this.world.content.regionById.get(def.region) : undefined;
      if (def?.service === 'region' && region && this.fs('outpost')) {
        this.img(p.x + 34, p.y - 6, 'outpost', Phaser.Display.Color.HexStringToColor(region.gateColor).color)
          .setTint(Phaser.Display.Color.HexStringToColor(region.gateColor).color)
          .setDepth(DEPTH.actors + p.y - 1);
      }
      const atlas = `npc_${n.npcId}`;
      // Hiệp Sĩ Máy (US-M4GEAR-19): có atlas npc_knight (PD-455) → sprite như NPC khác; thiếu → vẽ hình đồng + mắt cyan (dự phòng).
      if (n.npcId === 'knight' && !this.scene.textures.exists(atlas)) {
        paintShapes(this.scene.add.graphics().setDepth(DEPTH.actors + p.y), knightNpcShapes(p.x, p.y + 16));
        this.npcLabel(p, 60, npcLabel, region?.gateColor ?? '#FFFFFF');
        continue;
      }
      const spr = this.scene.textures.exists(atlas)
        ? this.scene.add.sprite(p.x, p.y + 16, atlas).setScale(1 / RES)
        : this.scene.add.sprite(p.x, p.y + 10, 'ph_actor').setOrigin(0.5, 0.9).setScale(1 / RES).setTint(n.npcId === 'pedestal' ? 0xc08bff : 0xffc857);
      spr.setDepth(DEPTH.actors + p.y);
      if (this.scene.anims.exists(`${atlas}.idle.down`)) spr.play(`${atlas}.idle.down`);
      // Lõi ngực (US-M4X-23/24): xám khi mắc kẹt, sáng màu cổng vùng khi đã cứu; tĩnh, không nhấp nháy.
      const core = npcCoreLook(n, region?.gateColor);
      if (core) {
        const g = this.scene.add.graphics().setDepth(DEPTH.actors + p.y + 1);
        if (core.glowAlpha > 0) g.fillStyle(core.color, core.glowAlpha).fillCircle(p.x, p.y + NPC_CORE.chestDy, NPC_CORE.glowRadius);
        g.fillStyle(core.color, core.alpha).fillCircle(p.x, p.y + NPC_CORE.chestDy, NPC_CORE.radius);
        g.lineStyle(1, 0x1a1c22, 0.9).strokeCircle(p.x, p.y + NPC_CORE.chestDy, NPC_CORE.radius);
      }
      this.npcLabel(p, 60, npcLabel, region?.gateColor ?? '#FFFFFF');
    }
    // Trang trí làng (phần thưởng nhiệm vụ): khung `<deco>` nếu có, thiếu thì bỏ qua.
    for (const d of w.level.spawns.filter((x) => x.kind === 'deco')) {
      const p = c(d);
      const frame = String(d.data?.['deco'] ?? '');
      if (this.fs(frame)) this.img(p.x, p.y, frame).setDepth(DEPTH.actors + p.y);
    }
    for (const s of w.level.spawns.filter((x) => x.kind === 'pillar')) {
      const p = c(s);
      this.pillarImgs.push([s, this.img(p.x, p.y - 8, 'light_pillar_off', 0x666688).setDepth(DEPTH.actors + p.y)]);
    }
    for (const s of w.exits) {
      const p = c(s);
      // Đố Vui: cổng đóng tới khi giải xong, `sync()` đổi hình.
      const img = this.img(p.x, p.y, w.exitSealed ? 'exit_closed' : 'exit_open', 0x9bff3c).setDepth(DEPTH.actors + p.y);
      if (isQuizLevel(w.level.id)) this.quizExit = img;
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
      const treasure = ch.spawn.kind === 'treasure';
      const hasProp = treasure && !!frameSource(this.scene, 'props_quest', 'treasure_chest_closed');
      const frame = treasure && hasProp ? (ch.opened ? 'treasure_chest_open' : 'treasure_chest_closed') : ch.opened ? 'chest_open' : 'chest_closed';
      const img = this.img(p.x, p.y, frame, 0xffd23f).setDepth(DEPTH.actors + p.y);
      if (treasure) {
        // Rương kho báu: ẩn tới khi đủ mảnh bản đồ.
        if (!hasProp) img.setTint(0xffe28a).setScale(img.scaleX * 1.15);
        img.setVisible(!ch.hidden);
      }
      this.chests.set(ch.spawn.id, img);
    }
    // Vật thể nhiệm vụ (hình tạm dựng từ tileset/icon cho tới khi có art riêng).
    for (const o of w.questObjects) {
      const p = c(o);
      let img: Phaser.GameObjects.Image | null = null;
      // Vật của nhiệm vụ đội 1.0.3 (TECH-103 mục 4): hình tắt/bật, đứng yên, xong thì đổi hình chứ không ẩn.
      const coop = coopPropOf(w, o);
      if (coop) img = this.img(p.x, coop[0].startsWith('light_pillar') ? p.y - 8 : p.y, coop[w.questDone.has(o.id) ? 1 : 0], 0x9bff3c);
      else if (o.kind === 'light') img = this.img(p.x, p.y - 8, w.questDone.has(o.id) ? 'light_pillar_on' : 'light_pillar_off', 0x9bff3c);
      else if (o.kind === 'cage') img = frameSource(this.scene, 'props_quest', 'cage_closed') ? this.img(p.x, p.y, 'cage_closed') : this.img(p.x, p.y, 'door_locked', 0xff7a1a).setTint(0xffb36b);
      else if (o.kind === 'supply') {
        // K-251227-192: hình theo vật của bước (chìa, bản vẽ, lá thư…) / thùng vật tư theo vùng (pickupLook.ts).
        const want = pickupFrame(w.quests.find((q) => q.id === o.questId)?.goal, w.level.regionId);
        const frame = frameSource(this.scene, 'props_quest', want) ? want : 'supply_crate';
        img = frameSource(this.scene, 'props_quest', frame) ? this.img(p.x, p.y, frame) : this.img(p.x, p.y, 'chest_closed', 0x9bff3c).setTint(0xb8ff7a).setScale(0.7 / RES);
      }
      else if (o.kind === 'beacon' && o.data?.mark === 'role' && frameSource(this.scene, 'props_quest', `role_${String(o.data['role'])}`)) {
        // US-103H mục 4: vật của bước vai mang huy hiệu vai thu nhỏ của Dom (48 px thế giới), nhấp nhô như dấu nhiệm vụ.
        img = this.img(p.x, p.y, `role_${String(o.data['role'])}`).setScale(0.75 / RES);
        this.bob(img, p.y, questMarkerBob(this.reduceMotion(), QUEST_MARKER_BOB), 700);
      }
      else if (o.kind === 'beacon') {
        // Điểm tương tác của bước cốt truyện: dấu hiệu xanh ngọc nhấp nháy (hình tạm tới khi có art riêng).
        // BUG-H-13: ô cơ cấu tắt bẫy (Thành Cổ) → "!" nhỏ đỏ lệch góc, không che màu trạng thái GearView.
        const m = questMarkerLook(o.data?.mark);
        const mx = p.x + m.dx;
        const my = p.y + m.dy;
        const src = frameSource(this.scene, 'icons_core', 'quest_marker');
        img = src ? this.scene.add.image(mx, my, src.key, src.frame).setScale(m.scale / RES).setTint(m.tint) : this.img(mx, my, 'key', m.tint);
        this.bob(img, my, questMarkerBob(this.reduceMotion(), QUEST_MARKER_BOB), 700);
      } else if (o.kind === 'clue' && frameSource(this.scene, 'props_quest', 'clue')) {
        img = this.img(p.x, p.y, 'clue');
        this.bob(img, p.y, questMarkerBob(this.reduceMotion(), 6), 800);
      } else if (o.kind === 'clue') {
        const src = frameSource(this.scene, 'icons_core', 'quest_marker');
        img = src ? this.scene.add.image(p.x, p.y, src.key, src.frame).setScale(0.8 / RES) : this.img(p.x, p.y, 'key', 0xff7a1a);
        this.bob(img, p.y, questMarkerBob(this.reduceMotion(), 8), 800);
      }
      if (!img) continue;
      if (!coop && o.kind !== 'light' && w.questDone.has(o.id)) img.setVisible(false);
      img.setDepth(DEPTH.actors + p.y);
      this.questImgs.set(o.id, img);
    }
    // Điểm dừng của xe hộ tống (cờ nhỏ) và chiếc xe.
    for (const sp of w.level.spawns.filter((x) => x.kind === 'stop')) {
      const p = c(sp);
      const src = frameSource(this.scene, 'icons_core', 'quest_marker');
      const flag = frameSource(this.scene, 'props_quest', 'stop_flag')
        ? this.img(p.x, p.y, 'stop_flag')
        : src ? this.scene.add.image(p.x, p.y, src.key, src.frame).setScale(0.7 / RES).setTint(0x9bff3c).setAlpha(0.7) : this.img(p.x, p.y, 'key', 0x9bff3c);
      flag.setDepth(DEPTH.floorObjects);
      this.questImgs.set(sp.id, flag);
    }
    const bridge = coopBridgeSpot(w);
    if (bridge) {
      const p = c({ tx: bridge.tx, ty: bridge.ty } as Spawn);
      this.bridgeImg = this.img(p.x, p.y, coopBridgeFrame(w), 0x8a5426).setDepth(DEPTH.floorObjects);
    }
    if (w.cart) {
      const p = w.cart.pos;
      const mirror = coopCartOf(w);
      this.cartImg = mirror
        ? this.img(p.x, p.y, mirror, 0xd0a050)
        : frameSource(this.scene, 'props_quest', 'supply_crate')
        ? this.img(p.x, p.y, 'supply_crate').setScale(1.5 / RES)
        : this.img(p.x, p.y, 'chest_closed', 0xd0a050).setTint(0xd0a050);
      this.cartImg.setDepth(DEPTH.actors + p.y);
    }
    for (const k of w.keysOnGround) {
      const p = c(k);
      const img = this.img(p.x, p.y, KEY_SPRITE.frame, KEY_SPRITE.tint).setDepth(DEPTH.actors + p.y);
      this.bob(img, p.y, this.reduceMotion() ? 0 : 6, 700);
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
        if (this.village && decoBlocked(x, y)) continue; // Làng: không đồ nào trên thảm / lối
        let frame = `deco_${Math.floor(hash(y, x + 5) * 6)}`;
        const own = this.village && regionCell(x, y);
        if (own && HIDDEN_DECOS.has(`${own.region}_${frame}`)) continue;
        const src = own ? frameSource(this.scene, 'props_village_floor', `${own.region}_${frame}`) : null;
        if (src) frame = `${own!.region}_${frame}`;
        (src ? this.scene.add.image(px, py, src.key, src.frame).setScale(1 / RES) : this.img(px, py, frame, 0x3a6b3a)).setDepth(DEPTH.floorObjects + 1).setAlpha(0.95);
        this.decor.items.push({ tx: x, ty: y, x: Math.round(px * 10) / 10, y: Math.round(py * 10) / 10, frame });
      }
    }
    if (!this.village) return;
    for (const [region, tx, ty, n] of FIXED_DECOS) {
      const src = frameSource(this.scene, 'props_village_floor', `${region}_deco_${n}`);
      if (src) this.scene.add.image(tx * TILE, ty * TILE, src.key, src.frame).setScale(1 / RES).setDepth(DEPTH.floorObjects + 1);
    }
  }

  private gates = new Map<string, Phaser.GameObjects.Image>();

  /** Cổng ở Làng: vùng đã mở vẽ hình mở, cùng điều kiện với lối sáng (K-373 S2). */
  setGates(unlocked: readonly string[]) {
    for (const [region, img] of this.gates) {
      const open = regionOpen(region, unlocked);
      this.setFrame(img, open ? 'exit_open' : 'exit_closed');
      const bright = GATE_OPEN_TINT[region];
      if (open && bright !== undefined) img.setTint(bright);
    }
  }

  private tower?: Phaser.GameObjects.Graphics;
  private towerPos?: { x: number; y: number };

  /** Nhãn NPC / Bệ: đứng trên đầu `up` đơn vị; ở Làng được dời xuống chân khi bị HUD che. */
  private npcLabel(p: { x: number; y: number }, up: number, text: string, color: string) {
    const t = this.label(p.x, p.y - up, text, color);
    if (t) this.village?.labels.push({ text: t, x: p.x, y: p.y - up, footY: p.y, side: 'above' });
  }

  private label(x: number, y: number, text: string, color: string) {
    if (!text) return;
    return this.scene.add
      .text(x, y, text, { fontFamily: FONT, fontSize: '14px', fontStyle: '800', color, stroke: '#14122B', strokeThickness: 4 })
      .setOrigin(0.5)
      .setResolution(RES)
      .setDepth(DEPTH.fx - 2);
  }

  /** Tháp Đèn Trụ: 5 đoạn năng lượng = 5 vùng; đoạn sáng (màu cổng vùng) = vùng đã thanh tẩy (US-M4X-04, `towerSegments`). */
  drawTower(segments: readonly TowerSegment[]) {
    this.towerLit = segments.filter((s) => s.lit).map((s) => s.regionId);
    this.village?.setLit(this.towerLit);
    const g = this.tower;
    const p = this.towerPos;
    if (!g || !p) return;
    g.clear();
    // Cột năng lượng mọc lên từ lõi tháp (thanh tiến trình của cả game).
    g.fillStyle(0x14122b, 0.85).fillRoundedRect(p.x - 20, p.y - 190, 40, 176, 10);
    g.lineStyle(3, 0x9ea3d6).strokeRoundedRect(p.x - 20, p.y - 190, 40, 176, 10);
    segments.forEach((s, i) => {
      const y = p.y - 36 - i * 32;
      g.fillStyle(s.lit ? Phaser.Display.Color.HexStringToColor(s.color).color : 0x2f3566, 1).fillRoundedRect(p.x - 13, y - 12, 26, 24, 6);
    });
  }

  /** Vùng đang sáng trên tháp (đọc trong test/hook). */
  towerLit: string[] = [];

  setFrame(img: Phaser.GameObjects.Image | undefined, frame: string) {
    if (!img) return;
    const src = this.fs(frame) ?? frameSource(this.scene, 'props_quest', frame);
    if (src && img.frame.name !== frame) img.setTexture(src.key, src.frame);
  }

  private safeImgs = new Map<string, Phaser.GameObjects.Image>();

  /** Dấu an toàn đã hồi phục: phai màu + vòng/đỉnh đỏ báo "đã dùng" (làng không đổi màu). */
  markSafeUsed(id: string, village = false) {
    const img = this.safeImgs.get(id);
    if (!img || village || img.getData('used')) return;
    img.setData('used', true).setTint(0x7a5a60);
    const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 0.1);
    const x = img.x;
    const y = img.y;
    g.lineStyle(3, 0xff4d2e, 0.9).strokeEllipse(x, y + 10, 52, 34);
    g.fillStyle(0xff4d2e, 1).fillPoints([new Phaser.Geom.Point(x, y - 26), new Phaser.Geom.Point(x + 7, y - 17), new Phaser.Geom.Point(x, y - 8), new Phaser.Geom.Point(x - 7, y - 17)], true);
    g.lineStyle(2, 0x3a0d06, 1).strokePoints([new Phaser.Geom.Point(x, y - 26), new Phaser.Geom.Point(x + 7, y - 17), new Phaser.Geom.Point(x, y - 8), new Phaser.Geom.Point(x - 7, y - 17)], true);
  }

  private readonly pillarImgs: [Spawn, Phaser.GameObjects.Image][] = [];

  private bridgeImg?: Phaser.GameObjects.Image;
  private quizExit?: Phaser.GameObjects.Image;

  /** Đồng bộ trạng thái vật thể với mô phỏng (gọi mỗi khung hình). */
  sync() {
    const w = this.world;
    for (const [s, img] of this.pillarImgs) img.setVisible(w.isPillar(s.tx, s.ty)); // cột vỡ / dựng lại (boss Mỏ)
    if (this.bridgeImg) this.setFrame(this.bridgeImg, coopBridgeFrame(w));
    if (this.quizExit) this.setFrame(this.quizExit, w.exitSealed ? 'exit_closed' : 'exit_open');
    for (const t of w.traps) {
      const frame = { hidden: 'spike_0', warn: 'spike_1', active: 'spike_2', retract: 'spike_3' }[t.phase];
      this.setFrame(this.spikes.get(t.spawn.id), frame);
    }
  }

  /** Vật thể nhiệm vụ đã xong: đèn bật sáng, lồng mở, mảnh bản đồ/thùng biến mất. */
  questDone(id: string, kind: string) {
    const img = this.questImgs.get(id);
    if (!img) return;
    const o = this.world.questObjects.find((x) => x.id === id);
    const coop = o && coopPropOf(this.world, o);
    if (coop) this.setFrame(img, coop[1]);
    // Xe Mỏ, giảm chuyển động: cờ ga ẩn ngay, không trôi lên (AC-103M-2-10).
    else if (kind === 'stop' && coopCartOf(this.world) && this.reduceMotion()) img.setVisible(false);
    else if (kind === 'light') this.setFrame(img, 'light_pillar_on');
    else if (kind === 'cage' && frameSource(this.scene, 'props_quest', 'cage_open')) this.setFrame(img, 'cage_open');
    else this.scene.tweens.add({ targets: img, alpha: 0, y: img.y - 30, duration: 350, onComplete: () => img.setVisible(false) });
  }

  /** N8: bé bấm vào vật vai của bạn — vật rung nhẹ, chỉ vẽ ở máy này; giảm chuyển động thì đứng yên. */
  nudge(id: string) {
    const img = this.questImgs.get(id);
    const o = this.world.questObjects.find((x) => x.id === id);
    if (!img || !o || this.reduceMotion()) return;
    const home = (o.tx + 0.5) * TILE;
    this.scene.tweens.killTweensOf(img);
    img.x = home - 4;
    this.scene.tweens.add({ targets: img, x: home + 4, duration: 60, yoyo: true, repeat: 2, onComplete: () => (img.x = home) });
  }

  private cartImg: Phaser.GameObjects.Image | null = null;
  private cartLabel: Phaser.GameObjects.Text | null = null;

  /** Tên tự đặt cho xe hàng (thẻ tên xe) — hiện trên xe hộ tống. */
  setCartName(name: string | undefined) {
    this.cartLabel?.destroy();
    this.cartLabel = null;
    if (!name || !this.world.cart) return;
    this.cartLabel = this.scene.add
      .text(0, 0, `🏷 ${name}`, { fontFamily: FONT, fontSize: '13px', fontStyle: '800', color: '#FFD23F', stroke: '#14122B', strokeThickness: 4 })
      .setOrigin(0.5)
      .setResolution(RES)
      .setDepth(DEPTH.fx - 2);
  }

  /** Xe hộ tống: nội suy vị trí giữa hai bước mô phỏng. */
  updateCart(alpha: number) {
    const cart = this.world.cart;
    if (!cart || !this.cartImg) return;
    const x = cart.prev.x + (cart.pos.x - cart.prev.x) * alpha;
    const y = cart.prev.y + (cart.pos.y - cart.prev.y) * alpha;
    this.cartImg.setPosition(x, y).setDepth(DEPTH.actors + y);
    this.cartLabel?.setPosition(x, y - 40);
    // Xe hợp đồng có máu (US-M4SWAMP-19): thanh nhỏ trên xe, chỉ vẽ (không tương tác, không chặn thao tác).
    const bar = cartBar(cart);
    if (!bar) return;
    const g = (this.cartBarG ??= this.scene.add.graphics().setDepth(DEPTH.fx - 3));
    const { w, h, dy } = CART_BAR;
    g.clear();
    g.fillStyle(0x14122b, 0.85).fillRect(x - w / 2 - 2, y + dy - 2, w + 4, h + 4);
    g.fillStyle(bar.color, 1).fillRect(x - w / 2, y + dy, w * bar.ratio, h);
  }

  private cartBarG: Phaser.GameObjects.Graphics | null = null;

  private syncedDoors = new Set<string>();
  private syncedChests = new Set<string>();
  private syncedReveal = new Set<string>();
  private syncedSafes = new Set<string>();
  /**
   * Client chơi chung: đưa hình về đúng trạng thái World phản chiếu (cửa mở, rương mở/hiện, chìa đã nhặt, dấu an toàn đã dùng) — dùng khi nối lại
   * giữa ván hoặc lỡ sự kiện. Các hàm gọi lại an toàn (đã làm rồi thì bỏ qua), chỉ xử lý id mới nên rẻ.
   */
  syncFromWorld() {
    const w = this.world;
    for (const d of w.doors) {
      if (w.grid.get(d.tx, d.ty) === Tile.Door || this.syncedDoors.has(d.id)) continue;
      this.syncedDoors.add(d.id);
      this.openDoor(d.id);
    }
    for (const c of w.chests) {
      const id = c.spawn.id;
      if (c.opened && !this.syncedChests.has(id)) {
        this.syncedChests.add(id);
        this.openChest(id);
      }
      if (c.spawn.kind === 'treasure' && !c.hidden && !this.syncedReveal.has(id)) {
        this.syncedReveal.add(id);
        this.revealChest(id);
      }
    }
    if (this.keys.size) {
      const on = new Set(w.keysOnGround.map((k) => k.id));
      for (const id of [...this.keys.keys()]) if (!on.has(id)) this.takeKey(id);
    }
    for (const id of w.usedSafes) {
      if (this.syncedSafes.has(id)) continue;
      this.syncedSafes.add(id);
      this.markSafeUsed(id, false);
    }
  }

  private shownDone = new Set<string>();
  /** Đồng bộ mọi vật thể nhiệm vụ đã xong (gọi mỗi khung, rẻ: chỉ xử lý id mới). */
  questDoneAll(done: ReadonlySet<string>) {
    if (done.size === this.shownDone.size) return;
    for (const id of done) {
      if (this.shownDone.has(id)) continue;
      this.shownDone.add(id);
      const o = this.world.questObjects.find((x) => x.id === id) ?? this.world.level.spawns.find((x) => x.id === id && x.kind === 'stop');
      if (o) this.questDone(id, o.kind);
    }
  }

  revealChest(id: string) {
    const img = this.chests.get(id);
    if (!img) return;
    img.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: img, alpha: 1, duration: 600 });
  }

  openDoor(id: string) {
    const d = this.doors.get(id);
    this.setFrame(d, 'door_open');
    if (d) d.setDepth(DEPTH.floorObjects);
  }

  openChest(id: string) {
    const treasure = this.world.chests.find((c) => c.spawn.id === id)?.spawn.kind === 'treasure';
    this.setFrame(this.chests.get(id), treasure && frameSource(this.scene, 'props_quest', 'treasure_chest_open') ? 'treasure_chest_open' : 'chest_open');
  }

  takeKey(id: string) {
    const k = this.keys.get(id);
    if (!k) return;
    this.scene.tweens.killTweensOf(k);
    this.scene.tweens.add({ targets: k, y: k.y - 40, alpha: 0, scale: k.scale * 1.4, duration: 350, onComplete: () => k.destroy() });
    this.keys.delete(id);
  }
}
