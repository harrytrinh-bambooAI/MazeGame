// Vật của bước nhiệm vụ có cơ chế (xoay / theo thứ tự / cổng sinh quái / điểm neo) — hình khối tạm, vẽ lại mỗi khung.
// Cổng sinh quái: art riêng vùng (Mỏ: portal_on/off) nếu có, không thì vòm cổng chung props_echo (spawner / spawner_off).
// Không dựa vào màu để giải đố: hướng đích là vạch + chấm, thứ tự là chữ số.
import type Phaser from 'phaser';
import type { Spawn } from '@/sim/level';
import { center, type World } from '@/sim/world';
import { DEPTH, FONT, RES } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { MechFrames } from './mech/frames';
import { isNewCoopObject } from './coopProps';
import { isQuizLevel } from '@/domain/race';

const LIME = 0x9bff3c;
const CYAN = 0x2de2ff;

export class QuestPropsView {
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly labels = new Map<string, Phaser.GameObjects.Text>();
  private readonly objs: Spawn[];
  private readonly F: MechFrames;
  private readonly portals = new Map<string, Phaser.GameObjects.Image>();
  private readonly gates = new Map<string, Phaser.GameObjects.Sprite>();
  /** Đố Vui: đèn dùng cột sáng của gạch vùng (ART-103-DO-VUI), không vẽ ô vuông dưới chân. */
  private readonly lamps = new Map<string, Phaser.GameObjects.Image>();
  private readonly quiz: boolean;
  private seen: string | null = null;
  private seenDone = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly world: World,
    /** Giảm chuyển động: gương, neo, cổng quái của nhiệm vụ đội 1.0.3 đứng yên (AC-103N-2-10). */
    private readonly reduceMotion: () => boolean = () => false,
    /** Đố Vui: gương vừa xoay / đèn vừa bật (tiếng sẵn có; nấc chưa trúng không có sự kiện sim). */
    private readonly onTurn: () => void = () => {},
  ) {
    this.quiz = isQuizLevel(world.level.id);
    this.g = scene.add.graphics().setDepth(DEPTH.floorObjects + 4);
    this.objs = world.questObjects.filter((o) => ['rotor', 'node', 'spawner', 'anchor'].includes(o.kind));
    this.F = new MechFrames(scene, world);
    // Cổng sinh quái có art (Mỏ: portal_on/off) thì dùng ảnh.
    for (const o of this.objs) {
      if (o.kind !== 'spawner') continue;
      const c = center(o);
      const im = this.F.img('portal_on', c.x, c.y, DEPTH.floorObjects + 3);
      if (im) {
        this.portals.set(o.id, im);
        continue;
      }
      const src = frameSource(scene, 'props_echo', 'spawner_side/00');
      if (src) this.gates.set(o.id, scene.add.sprite(c.x, c.y + 16, src.key, src.frame).setScale(0.8 / RES).setDepth(DEPTH.actors + c.y));
    }
    for (const o of this.quiz ? this.objs : []) {
      if (o.kind !== 'node') continue;
      const c = center(o);
      const im = this.F.img('light_pillar_off', c.x, c.y - 8, DEPTH.actors + c.y);
      if (im) this.lamps.set(o.id, im);
    }
    for (const o of this.objs) {
      const c = center(o);
      let text = '';
      if (o.kind === 'node') text = String(o.data?.order ?? '');
      if (o.kind === 'rotor' && Number(o.data?.states) > 4) text = `→${o.data?.target}`;
      if (!text) continue;
      const t = scene.add
        .text(c.x, c.y - (this.quiz ? 50 : 34), text, { fontFamily: FONT, fontSize: this.quiz ? '32px' : '18px', fontStyle: '800', color: '#FFFFFF', stroke: '#14122B', strokeThickness: this.quiz ? 7 : 4 })
        .setOrigin(0.5)
        .setResolution(RES)
        .setDepth(DEPTH.fx);
      this.labels.set(o.id, t);
    }
  }

  update(time: number) {
    const w = this.world;
    const g = this.g.clear();
    const reduce = this.reduceMotion();
    for (const o of this.objs) {
      const still = reduce && (this.quiz || isNewCoopObject(w, o));
      const now = still ? 0 : time;
      const blink = still ? 1 : 0.55 + 0.45 * Math.sin(now / 160);
      const c = center(o);
      const done = w.questDone.has(o.id);
      switch (o.kind) {
        case 'rotor': {
          const n = Number(o.data?.states ?? 4);
          const q = w.quests.find((x) => x.id === o.questId);
          const cur = q?.vals?.[o.id] ?? Number(o.data?.start ?? 0);
          const target = Number(o.data?.target ?? 0);
          const ang = (k: number) => -Math.PI / 2 + (k / n) * Math.PI * 2;
          g.fillStyle(0x232a45, 1).fillCircle(c.x, c.y, 22);
          g.lineStyle(3, done ? LIME : 0x8c97ad, 1).strokeCircle(c.x, c.y, 22);
          // Vạch đích (ký hiệu chấm ngoài vòng) — luôn hiện để biết cần xoay tới đâu.
          const ta = ang(target);
          g.fillStyle(LIME, done ? 1 : blink).fillCircle(c.x + Math.cos(ta) * 30, c.y + Math.sin(ta) * 30, 5);
          // Kim hiện tại.
          const a = ang(done ? target : cur);
          g.lineStyle(5, done ? LIME : CYAN, 1).lineBetween(c.x, c.y, c.x + Math.cos(a) * 20, c.y + Math.sin(a) * 20);
          break;
        }
        case 'node': {
          const lamp = this.lamps.get(o.id);
          if (lamp) {
            this.F.set(lamp, done ? 'light_pillar_on' : 'light_pillar_off');
            break;
          }
          g.fillStyle(0x232a45, 1).fillRoundedRect(c.x - 20, c.y - 20, 40, 40, 8);
          g.lineStyle(3, done ? LIME : CYAN, done ? 1 : blink).strokeRoundedRect(c.x - 20, c.y - 20, 40, 40, 8);
          if (done) g.fillStyle(LIME, 0.8).fillCircle(c.x, c.y, 8);
          break;
        }
        case 'spawner': {
          const pim = this.portals.get(o.id);
          if (pim) {
            this.F.set(pim, done ? 'portal_off' : 'portal_on');
            break;
          }
          const gate = this.gates.get(o.id);
          if (gate) {
            if (done) {
              const off = frameSource(gate.scene, 'props_echo', 'spawner_off_side/00');
              if (off && gate.frame.name !== off.frame) gate.stop().setTexture(off.key, off.frame);
            } else if (still) gate.stop();
            else if (gate.scene.anims.exists('props_echo.spawner.side')) gate.play('props_echo.spawner.side', true);
            break;
          }
          if (done) {
            g.fillStyle(0x5b6478, 0.8).fillCircle(c.x, c.y, 20);
            break;
          }
          for (let i = 0; i < 3; i++) g.lineStyle(3, 0x8a2be2, 0.4 + 0.2 * i).strokeCircle(c.x, c.y, 12 + i * 7 + ((now / 90) % 7));
          g.fillStyle(0xb266ff, blink).fillCircle(c.x, c.y, 9);
          break;
        }
        case 'anchor': {
          g.fillStyle(0x8a5426, 1).fillCircle(c.x, c.y, 16);
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + (done ? 0 : now / 600);
            g.fillStyle(0xb87333, 1).fillCircle(c.x + Math.cos(a) * 18, c.y + Math.sin(a) * 18, 4);
          }
          if (done) g.lineStyle(2, LIME, 0.35).strokeCircle(c.x, c.y, 5 * 64);
          break;
        }
      }
      const t = this.labels.get(o.id);
      if (t) t.setAlpha(done && o.kind === 'rotor' ? 0.5 : 1);
    }
    if (this.quiz) this.watchTurns();
  }

  private watchTurns() {
    const w = this.world;
    const done = this.objs.filter((o) => w.questDone.has(o.id)).length;
    const sig = `${done}|${JSON.stringify(w.quests.map((q) => q.vals ?? {}))}`;
    // Đèn tắt vì bấm sai đã có tiếng «khoá»: chỉ kêu khi không tắt bớt.
    if (this.seen !== null && sig !== this.seen && done >= this.seenDone) this.onTurn();
    this.seen = sig;
    this.seenDone = done;
  }
}
