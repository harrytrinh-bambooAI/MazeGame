// Lớp hình riêng của Thành Cổ Bánh Răng: vạch dẫn màu theo khu (US-M4GEAR-01), đèn xưởng + đèn đỏ cảnh báo ban đêm
// (US-M4GEAR-07), trạng thái chớp vàng cho bản đồ nhỏ (US-M4GEAR-08, HudScene vẽ). Logic thuần ở gearLights.ts; ở đây chỉ vẽ.
import Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import type { SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';
import { DEPTH } from '../config';
import {
  GEAR_LIGHTS,
  WallFlashes,
  beaconLook,
  beaconOn,
  beaconsOf,
  factoryLampLevel,
  factoryLamps,
  guideStripes,
  type Beacon,
  type GuideStripe,
  type MinimapFlash,
} from './gearLights';
import { mainRoute, type Lamp } from './mineLights';
import { gateShapes, gearQuestKey, gearQuestLayout, trapMechShapes, waveArrow, waveIdsStale, wavePips, type GearQuestLayout } from './gearProps';
import { paintShapes } from './gearPaint';

export interface GearViewState {
  stripes: number;
  zones: string[];
  lamps: number;
  bands: number[];
  beacons: { tx: number; ty: number; kind: string; on: boolean }[];
  flashes: MinimapFlash[];
  /** Vật nhiệm vụ S4-b+c (cơ cấu bẫy, cổng giữ + đợt). */
  quest: GearQuestLayout;
}

export class GearView {
  private readonly stripes: GuideStripe[];
  private readonly lamps: Lamp[];
  private readonly beacons: Beacon[];
  private readonly flashes = new WallFlashes();
  private readonly lampG: Phaser.GameObjects.Graphics;
  private readonly glowG: Phaser.GameObjects.Graphics;
  private readonly beaconG: Phaser.GameObjects.Graphics;
  /** Cơ cấu bẫy + cổng giữ (dưới nhân vật) và mũi tên đợt quái (trên lớp tối, đêm vẫn thấy). */
  private readonly propG: Phaser.GameObjects.Graphics;
  private readonly arrowG: Phaser.GameObjects.Graphics;
  private quest: GearQuestLayout = { mechs: [], gates: [] };
  private questKey = '';
  private waveIds = new Set<string>();
  private levels: number[] = [];
  private on: boolean[] = [];
  private lastKey = '';

  constructor(
    scene: Phaser.Scene,
    private readonly world: World,
    private readonly reduce: () => boolean,
  ) {
    const level = world.level;
    const route = mainRoute(level);
    this.stripes = guideStripes(level, route);
    this.lamps = factoryLamps(level, route);
    this.beacons = beaconsOf(level);
    // Vạch dẫn: dải màu khu giữa lối + mép sáng, nằm trên sàn dưới mọi vật.
    const g = scene.add.graphics().setDepth(DEPTH.floor + 1);
    for (const s of this.stripes) {
      const x = s.tx * TILE;
      const y = s.ty * TILE;
      const W = 8;
      if (s.dir === 'h') {
        g.fillStyle(s.color, 0.55).fillRect(x + 6, y + TILE / 2 - W / 2, TILE - 12, W);
        g.lineStyle(1, s.color, 0.9).lineBetween(x + 6, y + TILE / 2 - W / 2, x + TILE - 6, y + TILE / 2 - W / 2);
      } else {
        g.fillStyle(s.color, 0.55).fillRect(x + TILE / 2 - W / 2, y + 6, W, TILE - 12);
        g.lineStyle(1, s.color, 0.9).lineBetween(x + TILE / 2 - W / 2, y + 6, x + TILE / 2 - W / 2, y + TILE - 6);
      }
    }
    this.lampG = scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
    // Quầng đèn xưởng: trên lớp tối (cộng màu) để đêm thấy rõ 2,5 ô; ngày đèn tắt nên không vẽ.
    this.glowG = scene.add.graphics().setDepth(DEPTH.fog + 1).setBlendMode(Phaser.BlendModes.ADD);
    // Đèn đỏ cảnh báo: TRÊN lớp tối (phủ đêm không che, M4-DESIGN-NOTES GEAR-07).
    this.beaconG = scene.add.graphics().setDepth(DEPTH.fog + 2);
    this.propG = scene.add.graphics().setDepth(DEPTH.floorObjects + 2);
    this.arrowG = scene.add.graphics().setDepth(DEPTH.fog + 3);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => [g, this.lampG, this.glowG, this.beaconG, this.propG, this.arrowG].forEach((o) => o.destroy()));
  }

  /** Sự kiện sim (MazeScene chuyển vào): `wallShift` → bản đồ nhỏ chớp vàng. */
  onEvent(ev: SimEvent) {
    this.flashes.onEvent(ev);
  }

  /** Cho HudScene: các đoạn tường đang chớp trên bản đồ nhỏ (giờ sim). */
  minimapFlashes(): MinimapFlash[] {
    return this.flashes.list(this.world.time, this.reduce());
  }

  private blocked(b: Beacon): boolean {
    if (b.kind === 'gwall') {
      const gear = this.world.mechs.find((m) => m.id === 'gear')?.inst as { walls?: { tx: number; ty: number; anchored?: boolean }[] } | undefined;
      return !!gear?.walls?.find((c) => c.tx === b.tx && c.ty === b.ty)?.anchored;
    }
    const hz = this.world.mechs.find((m) => m.id === 'hazard')?.inst as { list?: { id: string; off: boolean }[] } | undefined;
    return !!hz?.list?.find((x) => x.id === b.id)?.off;
  }

  update(now: number) {
    const clock = this.world.clock;
    const reduce = this.reduce();
    this.levels = Array.from({ length: GEAR_LIGHTS.bands }, (_, b) => factoryLampLevel(clock, b));
    this.on = this.beacons.map((b) => beaconOn(b, this.world.time, this.blocked(b)));
    const key = `${this.levels.map((v) => v.toFixed(2)).join(',')}`;
    if (key !== this.lastKey) {
      this.lastKey = key;
      this.drawLamps();
    }
    this.drawBeacons(now, reduce);
    this.drawQuest();
  }

  private drawLamps() {
    const g = this.lampG.clear();
    const glow = this.glowG.clear();
    const R = GEAR_LIGHTS.lampRadius * TILE;
    for (const l of this.lamps) {
      const v = this.levels[l.band] ?? 0;
      const x = l.tx * TILE + TILE / 2;
      const y = l.ty * TILE + 10;
      g.fillStyle(0x2c3240, 1).fillRect(x - 7, y - 7, 14, 6); // chụp đèn xưởng
      g.fillStyle(v > 0.01 ? GEAR_LIGHTS.lampColor : 0x5b6478, v > 0.01 ? 0.4 + 0.6 * v : 1).fillCircle(x, y + 2, 5);
      if (v <= 0.01) continue;
      // Quầng vàng 2,5 ô: vòng đồng tâm mờ dần ra mép (rẻ, không cần shader).
      const a = 0.45 * v;
      for (let i = 6; i >= 1; i--) glow.fillStyle(GEAR_LIGHTS.lampColor, (a / 6) * 0.9).fillCircle(x, y + 2, (R * i) / 6);
    }
  }

  private drawBeacons(now: number, reduce: boolean) {
    const g = this.beaconG.clear();
    const { angle, alpha } = beaconLook(now, reduce);
    const C = GEAR_LIGHTS.beaconColor;
    this.beacons.forEach((b, i) => {
      if (!this.on[i]) return;
      // Góc trên-trái của ô cơ cấu (điểm đặt khớp vị trí tường/bẫy).
      const x = b.tx * TILE + 10;
      const y = b.ty * TILE + 10;
      g.fillStyle(C, 0.22 * alpha).fillCircle(x, y, 22);
      if (!reduce) {
        // Tia quay: hình quạt 40° dài 1 ô.
        const L = TILE;
        const s = 0.35;
        g.fillStyle(C, 0.45).fillTriangle(x, y, x + Math.cos(angle - s) * L, y + Math.sin(angle - s) * L, x + Math.cos(angle + s) * L, y + Math.sin(angle + s) * L);
      }
      g.fillStyle(0x2c3240, 1).fillCircle(x, y, 7);
      g.fillStyle(C, alpha).fillCircle(x, y, 5);
    });
  }

  /** US-M4GEAR-20/21: vẽ lại khi trạng thái nhiệm vụ đổi (tĩnh, không nhấp nháy). */
  private drawQuest() {
    const w = this.world;
    // Khóa rẻ (chỉ cờ xong + quái đợt còn sống); dựng layout + vẽ lại chỉ khi khóa đổi.
    if (waveIdsStale(this.waveIds, w.waveSpawns)) this.waveIds = new Set(w.waveSpawns.map((s) => s.id));
    const key = gearQuestKey(w.questObjects, w.questDone, w.waveSpawns, w.enemies, this.waveIds);
    if (key === this.questKey) return;
    this.questKey = key;
    const alive = new Set(w.enemies.filter((e) => e.alive).map((e) => e.spawnId));
    this.quest = gearQuestLayout(w.questObjects, w.questDone, w.waveSpawns, alive);
    const g = this.propG.clear();
    const a = this.arrowG.clear();
    const mid = (t: number) => t * TILE + TILE / 2;
    for (const m of this.quest.mechs) paintShapes(g, trapMechShapes(mid(m.tx), mid(m.ty), m.mark, m.done));
    for (const gt of this.quest.gates) {
      const c = { x: mid(gt.tx), y: mid(gt.ty) };
      paintShapes(g, gateShapes(c.x, c.y, gt.reached));
      if (!gt.waves) continue;
      paintShapes(a, wavePips(c.x, c.y - 42, gt.waves));
      for (const cell of gt.waves.nextCells) paintShapes(a, waveArrow({ x: mid(cell.tx), y: mid(cell.ty) }, c));
    }
  }

  /** Trạng thái cho test/nhật ký (không Phaser). */
  state(): GearViewState {
    return {
      stripes: this.stripes.length,
      zones: [...new Set(this.stripes.map((s) => s.zone))],
      lamps: this.lamps.length,
      bands: this.levels.map((v) => Math.round(v * 100) / 100),
      beacons: this.beacons.map((b, i) => ({ tx: b.tx, ty: b.ty, kind: b.kind, on: !!this.on[i] })),
      flashes: this.minimapFlashes(),
      quest: this.quest,
    };
  }
}
