// Màn ngắn Đợt 2 trong Phaser: đồng hồ (theo tick sim), ghi bóng ma lượt này, vẽ bóng ma kỷ lục của mình + anh em cùng máy (E1).
// Chỉ đọc World — không đổi sim. Chơi chung không bật (màn ngắn là chơi một mình).
import { baseAtlas } from '@/assets/pairs';
import type { ClassId } from '@/content';
import { charAtlas, heroAtlas, kidOf } from '@/domain/character/look';
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { clearCartLane, ghostRivals, raceLive, raceRecords, recordRaceFinish, takeCartLane } from '@/app/raceStore';
import type { CharacterRecord } from '@/domain/records';
import { raceKindOf, type RaceKind } from '@/domain/race';
import { decodeGhost, ghostAt, GhostRecorder, type GhostTrack } from '@/sim/ghost';
import { generateRaceTrack } from '@/sim/maze/race';
import { CARTRUN_ID, type CartRunInstance } from '@/sim/mechanisms/cartrun';
import type { HeroInput } from '@/sim/types';
import { Sfx } from '../audio/Sfx';
import { STEP_MS, type World } from '@/sim/world';
import { DEPTH, RES } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { CLASS_GLYPH } from './partyMarks';
import { CLASS_ICON } from '@/domain/character/packReveal';

interface GhostSprite {
  track: GhostTrack;
  sprite: Phaser.GameObjects.Sprite;
  tag: Phaser.GameObjects.Text | Phaser.GameObjects.Image;
  atlas: string | null;
  mine: boolean;
}

/** Tối đa bóng ma cùng lúc: của mình + 2 anh em nhanh nhất. */
/** Hình của bóng ma: nghề + giới lúc chạy, bé theo nhân vật đó bây giờ. */
export const ghostAtlas = (r: { id: string; cls?: string | undefined; g?: 'm' | 'f' | undefined }, characters: readonly CharacterRecord[]): string => {
  const c = characters.find((x) => x.id === r.id);
  return heroAtlas((r.cls ?? 'guardian') as ClassId, r.g ?? 'm', c && kidOf(c));
};
export const MAX_GHOSTS = 3;

export class RaceView {
  private readonly rec: GhostRecorder | null;
  private readonly ghosts: GhostSprite[] = [];
  private readonly parMs: number;
  private done = false;
  /** Tick bắt đầu tính giờ = bước đầu tiên anh hùng rời chỗ xuất phát (bé đọc thẻ / chưa chạm thì chưa tính). -1 = chưa chạy. */
  private startTick = -1;
  private readonly startPos: { x: number; y: number };
  /** 🛤️ Xe mỏ: cơ chế xe (đọc pha lê / lần đụng đá) — null ở đường khác. */
  private readonly cart: CartRunInstance | null;
  private lastBump = -1;
  private lastGems = 0;
  private readonly sfx: Sfx;

  static create(scene: Phaser.Scene, world: World, levelId: string, app: App, char: CharacterRecord, party: boolean): RaceView | null {
    const kind = raceKindOf(levelId);
    if (!kind || party) return null;
    return new RaceView(scene, world, levelId, kind, app, char);
  }

  private constructor(
    private scene: Phaser.Scene,
    private world: World,
    private levelId: string,
    private kind: RaceKind | 'quick',
    private app: App,
    private char: CharacterRecord,
  ) {
    const m = /^race:([a-z_]+):([1-9])/.exec(levelId);
    this.parMs = m && kind !== 'quick' ? generateRaceTrack({ id: levelId, regionId: m[1]!, track: m[2]!, level: 1, kind }).parMs : 0;
    this.rec = kind === 'quick' ? null : new GhostRecorder();
    this.startPos = { ...world.hero.pos };
    this.cart = kind === 'cart' ? ((world.mechs.find((m) => m.id === CARTRUN_ID)?.inst as CartRunInstance | undefined) ?? null) : null;
    this.sfx = new Sfx(scene);
    clearCartLane();
    if (this.cart) document.body.classList.add('cart-run');
    // 🏁 / ⚡ không quái (BUG-J-03): ẩn nút kỹ năng/bình/E như xe mỏ; E chỉ hiện khi tới đích.
    else if (kind === 'race' || kind === 'trap') document.body.classList.add('race-run');
    const records = raceRecords(levelId);
    const mine = records[char.id];
    if (kind !== 'quick') {
      const alive = new Set(app.store.get().characters.map((c) => c.id));
      const rivals = ghostRivals(records, char.id, alive, MAX_GHOSTS);
      if (mine?.ghost) this.addGhost(mine.ghost, charAtlas(char), char.classId, true);
      for (const r of rivals) this.addGhost(r.ghost!, ghostAtlas(r, app.store.get().characters), r.cls ?? 'guardian', false);
    }
    raceLive.set({ levelId, kind, ms: 0, goalMs: kind === 'quick' ? 180_000 : (mine?.ms ?? 0), ghosts: this.ghosts.length, result: null, gems: 0 });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  private addGhost(data: number[], name: string, cls: string, mine: boolean) {
    const track = decodeGhost(data);
    if (!track) return;
    const s = this.scene;
    // HP-5: cặp chưa tải xong thì bóng ma mang hình nghề (cuộc đua sau sẽ đúng bé).
    const atlas = [name, `${name}-0`, baseAtlas(name), `${baseAtlas(name)}-0`].find((k) => s.textures.exists(k)) ?? null;
    const sprite = (atlas ? s.add.sprite(track.xs[0]!, track.ys[0]!, atlas) : s.add.sprite(track.xs[0]!, track.ys[0]!, 'ph_actor').setOrigin(0.5, 0.9))
      .setScale(1 / RES)
      .setAlpha(0.42)
      .setTint(mine ? 0x9be7ff : 0xffe08a)
      .setDepth(DEPTH.fog + 10); // bóng ma phát sáng: thấy cả trong bóng tối
    const icon = !mine && CLASS_ICON[cls] ? frameSource(s, 'icons_skills', CLASS_ICON[cls]) : null;
    const tag = icon
      ? s.add.image(0, 0, icon.key, icon.frame).setDisplaySize(26, 26)
      : s.add.text(0, 0, mine || CLASS_ICON[cls] ? '👻' : (CLASS_GLYPH[cls] ?? '👻'), { fontSize: '22px' }).setOrigin(0.5).setResolution(2);
    tag.setAlpha(0.8).setDepth(DEPTH.fog + 11);
    this.ghosts.push({ track, sprite, tag, atlas: atlas?.replace(/-\d+$/, '') ?? null, mine });
  }

  /** Gọi SAU `startFollow` (startFollow đặt lại độ lệch): 🛤️ xe chạy sang phải → anh hùng ở ~1/4 trái màn, thấy đá phía trước sớm hơn. */
  applyCamera(cam: Phaser.Cameras.Scene2D.Camera) {
    if (this.cart) cam.setFollowOffset(-(cam.width / cam.zoom) * 0.22, 30);
  }

  /** Input của bước sim: 🛤️ xe mỏ thêm lệnh đổi làn từ nút ▲/▼ (DOM); đường khác giữ nguyên. */
  input(i: HeroInput): HeroInput {
    if (!this.cart) return i;
    const lane = takeCartLane();
    return lane ? { ...i, my: lane } : i;
  }

  /** Sau mỗi bước sim: ghi mẫu bóng ma, cập nhật đồng hồ cho giao diện (≈ 10 lần/giây). */
  afterStep() {
    if (this.done) return;
    const w = this.world;
    const c = this.cart;
    if (c) {
      if (c.bumpAt !== this.lastBump) {
        // Đụng đá: rung nhẹ (giảm chuyển động: không rung) + tiếng "cạch"; không mất máu.
        this.lastBump = c.bumpAt;
        if (!this.app.store.get().settings.reduceMotion) this.scene.cameras.main.shake(160, 0.004);
        this.sfx.clang();
      }
      if (c.gemCount !== this.lastGems) {
        this.lastGems = c.gemCount;
        this.sfx.coin();
        raceLive.set({ gems: c.gemCount });
      }
    }
    if (this.startTick < 0) {
      if (Math.hypot(w.hero.pos.x - this.startPos.x, w.hero.pos.y - this.startPos.y) < 0.5) return;
      this.startTick = w.tick - 1; // mẫu 0 = chỗ xuất phát ngay trước bước chạy đầu tiên
      this.rec?.record(0, this.startPos.x, this.startPos.y);
    }
    const t = w.tick - this.startTick;
    this.rec?.record(t, w.hero.pos.x, w.hero.pos.y);
    if (t % 6 === 0) raceLive.set({ ms: this.elapsed() });
  }

  /** Thời gian đã chạy (ms) tính bằng tick mô phỏng. */
  private elapsed(): number {
    return this.startTick < 0 ? 0 : (this.world.tick - this.startTick) * STEP_MS;
  }

  /** Tới cổng: lưu kỷ lục/bóng ma. Trả true = đường đua (MazeScene dừng màn, bảng kết quả riêng); false = "Nhanh" (đi tiếp màn thắng thường). */
  onExit(): boolean {
    if (this.done) return this.kind !== 'quick';
    this.done = true;
    const w = this.world;
    if (this.startTick < 0) this.startTick = w.tick; // về đích bằng cheat khi chưa chạy
    this.rec?.finish(w.tick - this.startTick, w.hero.pos.x, w.hero.pos.y);
    const result = recordRaceFinish({
      levelId: this.levelId,
      kind: this.kind,
      charId: this.char.id,
      ms: Math.round(this.elapsed()),
      parMs: this.parMs,
      ...(this.rec ? { ghost: this.rec.encode() } : {}),
      cls: this.char.classId,
      g: this.char.gender === 'male' ? 'm' : 'f',
      ...(this.cart ? { gems: this.cart.gemCount } : {}),
    });
    raceLive.set({ ms: result.ms, result });
    this.app.logs.log.event('race.finish', { level: this.levelId, ms: result.ms, medal: result.medal, best: result.newBest ? 1 : 0 }, w.time);
    return this.kind !== 'quick';
  }

  /** Vẽ bóng ma ở cùng thời điểm với anh hùng (nội suy như HeroView: giữa tick trước và tick này). */
  update(alpha: number) {
    if (!this.ghosts.length) return;
    const t = this.startTick < 0 ? 0 : this.elapsed() - STEP_MS + alpha * STEP_MS;
    const reduce = !!this.app.store.get().settings.reduceMotion;
    for (const gs of this.ghosts) {
      const p = ghostAt(gs.track, t);
      const moving = !p.done && (p.dx !== 0 || p.dy !== 0);
      gs.sprite.setPosition(p.x, p.y + (gs.atlas ? 16 : 0));
      gs.tag.setPosition(p.x, p.y - (gs.atlas ? 78 : 52));
      if (Math.abs(p.dx) > Math.abs(p.dy) * 0.5 && p.dx !== 0) gs.sprite.setFlipX(p.dx < 0);
      const facing = Math.abs(p.dx) >= Math.abs(p.dy) ? 'side' : p.dy < 0 ? 'up' : 'down';
      if (gs.atlas && !reduce) {
        const key = [`${gs.atlas}.${moving ? 'run' : 'idle'}.${facing}`, `${gs.atlas}.${moving ? 'run' : 'idle'}.side`, `${gs.atlas}.idle.down`].find((k) => this.scene.anims.exists(k));
        if (key && gs.sprite.anims.currentAnim?.key !== key) gs.sprite.play(key);
      }
      const a = p.done ? 0.22 : 0.42;
      if (gs.sprite.alpha !== a) (gs.sprite.setAlpha(a), gs.tag.setAlpha(a + 0.3));
    }
  }

  destroy() {
    for (const g of this.ghosts) (g.sprite.destroy(), g.tag.destroy());
    this.ghosts.length = 0;
    // Giữ `result` cho bảng kết quả / tem "Nhanh" trên màn thắng; chỉ tắt đồng hồ.
    raceLive.set({ levelId: null, kind: null, ghosts: 0 });
    clearCartLane();
    document.body.classList.remove('cart-run', 'race-run');
  }
}
