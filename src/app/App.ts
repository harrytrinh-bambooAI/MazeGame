// Tầng ứng dụng: giữ GameService, nhân vật đang chơi, màn hình hiện tại, và điều phối giữa game ↔ UI.
// Game (Phaser) và UI (Preact) không gọi nhau trực tiếp — chỉ qua App (store + bus).
import type { Content, QuestDifficulty } from '@/content';
import { Rng } from '@/core/rng';
import { EventBus } from '@/core/eventBus';
import { newRequestId } from '@/core/ids';
import type { NewCharacterInput } from '@/domain/character/character';
import type { RewardResult, RewardSource } from '@/domain/commands/rewardCommands';
import type { CharacterRecord } from '@/domain/records';
import { encodeQuests, pickQuests } from '@/domain/quest/specs';
import type { GameService } from '@/services/GameService';
import { loadSettings, saveSettings, type Settings } from './settings';
import { createStore, type Store } from './store';
import { Telemetry } from './telemetry';
import { TUTORIALS } from './tutorials';

export type Screen = 'loading' | 'title' | 'playing' | 'paused' | 'victory' | 'base' | 'bag' | 'settings' | 'journeys' | 'help';
export type BaseTab = 'bag' | 'shop' | 'craft' | 'pet';

export interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'reward' | 'warn' | 'level';
}

export interface RunSummary {
  levelName: string;
  timeMs: number;
  exp: number;
  gold: number;
  defeated: number;
  chests: number;
  rescues: number;
}

export interface AppState {
  screen: Screen;
  /** 'memory' = trình duyệt chặn IndexedDB → chơi được nhưng không lưu. */
  saveMode: 'idb' | 'memory';
  characters: CharacterRecord[];
  charId: string | null;
  levelId: string | null;
  toasts: Toast[];
  summary: RunSummary | null;
  error: string | null;
  /** Tăng sau mỗi lệnh thành công — UI đọc lại view của nhân vật. */
  rev: number;
  baseTab: BaseTab;
  /** Độ khó nhiệm vụ phụ người chơi chọn (Input 11.1: Trung bình / Khó / Rất khó). */
  questDifficulty: QuestDifficulty;
  /** Vùng đang chọn ở màn Hành trình (null = vùng mới nhất đã mở). */
  journeyRegion: string | null;
  settings: Settings;
  /** Màn hình trước khi mở Cài đặt (để quay lại). */
  settingsReturn: Screen;
  /** Đang ở làng (menu đóng lại thì về làng, không về màn tiêu đề). */
  inVillage: boolean;
  /** Thẻ hướng dẫn đang hiện (id trong TUTORIALS). */
  tutorial: string | null;
}

export interface AppEvents extends Record<string, unknown> {
  /** Game bắt đầu chạy màn. */
  startLevel: { charId: string; levelId: string; resume?: { runId: string; state: unknown } };
  pause: undefined;
  /** Yêu cầu game lưu mê cung đang chơi ngay (tạm dừng, rời tab, về màn chính). */
  saveNow: undefined;
  resume: undefined;
  quitToTitle: undefined;
  /** Nhân vật đổi (vàng, cấp…) — HUD đọc lại. */
  characterChanged: CharacterRecord;
  levelUp: { level: number };
}

let toastSeq = 1;
const ACTIVE_MAZE = 'active';

export class App {
  readonly store: Store<AppState>;
  readonly bus = new EventBus<AppEvents>();
  readonly telemetry = new Telemetry();
  private run: RunSummary | null = null;
  private runStart = 0;

  constructor(
    readonly service: GameService,
    readonly content: Content,
    saveMode: AppState['saveMode'],
    readonly devMode: boolean,
  ) {
    this.store = createStore<AppState>({
      screen: 'loading',
      saveMode,
      characters: [],
      charId: null,
      levelId: null,
      toasts: [],
      summary: null,
      error: null,
      rev: 0,
      baseTab: 'bag',
      questDifficulty: 'medium',
      journeyRegion: null,
      settings: loadSettings(),
      settingsReturn: 'title',
      inVillage: false,
      tutorial: null,
    });
    service.onEvent((e) => {
      if (e.type === 'save.restored') this.toast('Dữ liệu lỗi đã được khôi phục từ bản sao lưu.', 'warn');
      if (e.type === 'save.error') this.store.set({ error: e.message });
      if (e.type === 'domain' && e.event.type === 'character.levelUp') {
        const to = Number(e.event['to']);
        this.toast(`Lên cấp ${to}!`, 'level');
        this.bus.emit('levelUp', { level: to });
        if (to >= 10) setTimeout(() => this.tutorial('pet'), 1500);
      }
      if (e.type === 'domain' && e.event.type === 'character.unlock' && e.event['unlock'] === 'skill_k_intro') {
        this.toast('Mở khóa kỹ năng K!', 'level');
        setTimeout(() => this.tutorial('skillK'), 1200);
      }
    });
  }

  get character(): CharacterRecord | undefined {
    const id = this.store.get().charId;
    return id ? this.service.view(id)?.character : undefined;
  }

  async boot() {
    this.startBreakTimer();
    await this.service.init();
    await this.refreshCharacters();
    this.store.set({ screen: 'title' });
  }

  async refreshCharacters() {
    const characters = (await this.service.listCharacters()).sort((a, b) => b.updatedAt - a.updatedAt);
    this.store.set({ characters });
  }

  async createCharacter(input: NewCharacterInput) {
    const c = await this.service.createCharacter(input, { starterKit: true });
    await this.refreshCharacters();
    return c;
  }

  /** Mê cung đang chơi dở của nhân vật (1 lượt / nhân vật). */
  activeMaze(charId: string) {
    return this.service.view(charId)?.mazes.get(ACTIVE_MAZE);
  }

  async saveMaze(levelId: string, runId: string, state: unknown) {
    const charId = this.store.get().charId;
    if (!charId) return;
    await this.service.dispatch({ type: 'maze.save', charId, requestId: newRequestId(), mazeKey: ACTIVE_MAZE, levelId, seed: levelId, runId, state });
  }

  async endMaze() {
    const charId = this.store.get().charId;
    if (charId) await this.service.dispatch({ type: 'maze.end', charId, requestId: newRequestId(), mazeKey: ACTIVE_MAZE });
  }

  async resumeMaze(charId: string) {
    await this.service.openCharacter(charId);
    const m = this.activeMaze(charId);
    if (!m) return this.play(charId);
    return this.play(charId, m.levelId, { runId: m.runId, state: m.state });
  }

  async play(charId: string, levelId = 'forest_01', resume?: { runId: string; state: unknown }) {
    await this.service.openCharacter(charId);
    this.store.set({ inVillage: false });
    // Bắt đầu màn mới thì bỏ lượt dở cũ (người chơi đã chọn hành trình khác). Vào làng thì giữ lượt dở.
    if (!resume && levelId !== 'village' && this.activeMaze(charId)) {
      await this.service.dispatch({ type: 'maze.end', charId, requestId: newRequestId(), mazeKey: ACTIVE_MAZE });
    }
    const level = this.content.levels.get(levelId);
    this.run = { levelName: level?.name ?? 'Mê cung', timeMs: 0, exp: 0, gold: 0, defeated: 0, chests: 0, rescues: 0 };
    this.runStart = performance.now();
    this.store.set({ screen: 'playing', charId, levelId, summary: null });
    this.telemetry.startRun(levelId);
    this.bus.emit('startLevel', { charId, levelId, resume });
  }

  /** Gửi lệnh của nhân vật đang chọn; lỗi → thông báo tiếng Việt. Trả kết quả hoặc null. */
  async cmd<R = unknown>(type: string, params: Record<string, unknown> = {}): Promise<R | null> {
    const charId = this.store.get().charId;
    if (!charId) return null;
    const out = await this.service.dispatch<R>({ type, charId, requestId: newRequestId(), ...params });
    if (!out.ok) {
      this.toast(out.error.message, 'warn');
      return null;
    }
    this.bump();
    return out.value;
  }

  bump() {
    this.store.set((s) => ({ rev: s.rev + 1 }));
    this.emitCharacter();
  }

  /** Căn cứ (giữa các hành trình): balo, cửa hàng, xưởng. Làng thật ở E12. */
  async openBase(charId: string, tab: BaseTab = 'bag') {
    await this.service.openCharacter(charId);
    if (tab === 'shop') {
      this.telemetry.bump('shopOpens');
      setTimeout(() => this.tutorial('shop'), 300);
    }
    if (tab === 'craft') setTimeout(() => this.tutorial('workshop'), 300);
    if (this.store.get().inVillage) this.bus.emit('pause', undefined);
    this.store.set({ screen: 'base', charId, baseTab: tab });
  }

  closeBase() {
    this.backToVillageOr('title');
  }

  /** Đóng menu: đang ở làng thì quay lại làng (chạy tiếp), không thì về `fallback`. */
  backToVillageOr(fallback: Screen) {
    if (this.store.get().inVillage) {
      this.store.set({ screen: 'playing' });
      this.emitCharacter();
      this.bus.emit('resume', undefined);
    } else this.store.set({ screen: fallback });
  }

  /** Vào làng (hub giữa các hành trình). */
  async enterVillage(charId: string) {
    await this.play(charId, 'village');
    this.store.set({ inVillage: true });
  }

  openJourneys(regionId?: string) {
    this.bus.emit('pause', undefined);
    this.store.set({ screen: 'journeys', ...(regionId ? { journeyRegion: regionId } : {}) });
  }

  openHelp() {
    if (this.store.get().screen === 'playing') this.bus.emit('pause', undefined);
    this.store.set({ screen: 'help' });
  }

  /** NPC làng → dịch vụ (map-0 + npcs). */
  async npcTalk(npcId: string) {
    const c = this.character;
    if (!c) return;
    switch (npcId) {
      case 'bao':
        return this.openBase(c.id, 'shop');
      case 'thiet':
        if (!c.flags['workshop_unlocked']) {
          this.toast('Bác Thiết: "Lò rèn tắt lửa rồi… Thanh tẩy Gấu Rêu ở cuối Rừng Đom Đóm giúp bác nhé!"', 'info');
          return;
        }
        return this.openBase(c.id, 'craft');
      case 'bin':
        return this.openBase(c.id, 'bag');
      case 'pedestal':
        return this.openBase(c.id, 'pet');
      case 'lan':
        return this.openHelp();
      case 'hai':
        this.toast(`Trưởng làng Hải: "${this.nextStoryStep()}"`, 'level');
        return;
      case 'da':
        this.toast(
          this.character?.unlockedRegions.includes('crystal_mine')
            ? 'Thợ mỏ Đá: "Trong Mỏ Pha Lê, giẫm lên công tắc để mở cửa pha lê cùng màu. Coi chừng xe mỏ chạy trên ray!"'
            : 'Thợ mỏ Đá: "Mỏ Pha Lê còn bị Bóng Tối phong tỏa. Thắp sáng lại Rừng trước đã!"',
          'info',
        );
        return;
    }
  }

  /** Bước tiếp theo của tuyến chính (nhiệm vụ mốc luôn hiện, không chờ ngẫu nhiên — Input 11.4). */
  nextStoryStep(): string {
    const c = this.character;
    if (!c) return '';
    // Vùng cao nhất đã mở mà boss chưa bị thanh tẩy.
    const open = this.content.regions.filter((r) => r.bossId && c.unlockedRegions.includes(r.id));
    const cur = open.find((r) => !c.flags[`boss:${r.bossId}`]);
    if (c.level >= 10 && !c.petId) return 'Tới Bệ Đồng Hành cạnh Trạm sạc để chọn bạn đồng hành!';
    if (c.flags['craft_tutorial:available'] && !c.flags['craft_tutorial:done']) return 'Bác Thiết đã sửa xong lò — vào Xưởng chế tạo món đầu tiên miễn phí!';
    if (cur?.levelRange) {
      const ready = Math.max(1, cur.levelRange[1] - 2);
      if (c.level < ready) return `Luyện tập ở ${cur.name} tới cấp ${ready} (bạn đang cấp ${c.level}), rồi vào ${cur.lairName}.`;
      return `Bạn đã đủ mạnh! Vào ${cur.lairName} (cổng ${cur.name}) để thanh tẩy ${cur.bossName}.`;
    }
    if (open.length > 0 && !cur) return 'Cả năm Đèn Trụ đã sáng! Làng Đom Đóm bình yên. Hãy tiếp tục săn đồ Thần thoại và luyện tới cấp 50.';
    return 'Hãy lên đường qua cổng Rừng!';
  }

  /** Mở balo khi đang chơi (Tab) — tạm dừng mô phỏng, đồng hồ ngày đêm dừng. */
  openBag() {
    if (this.store.get().screen !== 'playing') return;
    this.bus.emit('saveNow', undefined);
    this.bus.emit('pause', undefined);
    this.store.set({ screen: 'bag', baseTab: 'bag' });
  }

  closeBag() {
    if (this.store.get().screen !== 'bag') return;
    this.store.set({ screen: 'playing' });
    this.emitCharacter();
    this.bus.emit('resume', undefined);
  }

  private playMs = 0;
  private breakTimer: ReturnType<typeof setInterval> | null = null;

  /** Nhắc nghỉ sau N phút chơi liên tục (đếm khi đang chơi; nghỉ ở menu > 5 phút thì đếm lại). */
  private startBreakTimer() {
    if (this.breakTimer) return;
    let idleMs = 0;
    this.breakTimer = setInterval(() => {
      const { screen, settings } = this.store.get();
      if (screen === 'playing') {
        this.playMs += 10_000;
        idleMs = 0;
      } else if ((idleMs += 10_000) > 5 * 60_000) this.playMs = 0;
      const limit = settings.breakReminderMin * 60_000;
      if (limit > 0 && this.playMs >= limit && screen === 'playing') {
        this.playMs = 0;
        this.pause();
        this.toast(`Đã chơi ${settings.breakReminderMin} phút rồi — nghỉ mắt một chút nhé! Tiến trình đã được lưu.`, 'level');
      }
    }, 10_000);
  }

  /** Hiện thẻ hướng dẫn lần đầu gặp tình huống. Đang chơi thì tạm dừng tới khi bấm "Đã hiểu". */
  tutorial(id: string) {
    const st = this.store.get();
    if (st.settings.tutorialSeen.includes(id) || st.tutorial || !TUTORIALS[id]) return;
    if (st.screen === 'playing') this.bus.emit('pause', undefined);
    this.telemetry.bump('tutorialsShown');
    this.store.set({ tutorial: id });
  }

  dismissTutorial() {
    const st = this.store.get();
    if (!st.tutorial) return;
    this.updateSettings({ tutorialSeen: [...st.settings.tutorialSeen, st.tutorial] });
    this.store.set({ tutorial: null });
    if (st.screen === 'playing') this.bus.emit('resume', undefined);
  }

  updateSettings(patch: Partial<Settings>) {
    const settings = { ...this.store.get().settings, ...patch };
    saveSettings(settings);
    this.store.set({ settings });
  }

  openSettings() {
    const from = this.store.get().screen;
    if (from === 'playing') this.pause();
    this.store.set({ settingsReturn: this.store.get().screen, screen: 'settings' });
  }

  closeSettings() {
    this.store.set({ screen: this.store.get().settingsReturn });
  }

  pause() {
    if (this.store.get().screen !== 'playing') return;
    this.bus.emit('saveNow', undefined);
    this.store.set({ screen: 'paused' });
    this.bus.emit('pause', undefined);
  }

  resume() {
    if (this.store.get().screen !== 'paused') return;
    this.store.set({ screen: 'playing' });
    this.bus.emit('resume', undefined);
  }

  async quitToTitle() {
    this.bus.emit('saveNow', undefined);
    this.bus.emit('quitToTitle', undefined);
    this.telemetry.endRun(false);
    this.store.set({ inVillage: false });
    await this.service.backupNow().catch(() => {});
    await this.refreshCharacters();
    this.store.set({ screen: 'title', levelId: null, summary: null });
  }

  /** Nhận thưởng từ nguồn trong màn — domain tính số, chống nhận trùng theo key. */
  async claim(source: RewardSource): Promise<RewardResult | null> {
    const charId = this.store.get().charId;
    if (!charId) return null;
    const out = await this.service.dispatch<RewardResult>({ type: 'reward.claim', charId, requestId: newRequestId(), source });
    if (!out.ok) {
      this.toast('Không nhận được thưởng: ' + out.error.message, 'warn');
      return null;
    }
    if (!out.value.duplicate && out.value.summary.autoSold) this.telemetry.bump('autoSold', out.value.summary.autoSold);
    if (!out.value.duplicate && source.kind === 'chest') this.telemetry.count('chests');
    if (!out.value.duplicate && source.kind === 'quest') this.telemetry.count('questsDone');
    if (!out.value.duplicate && out.value.items.length > 0) {
      this.toast(out.value.summary.text, 'reward');
      this.tutorial('loot');
      const v = this.service.view(charId);
      const commons = v ? [...v.items.values()].filter((i) => i.state === 'OWNED' && i.rarity === 'common').length : 0;
      if (commons >= 8 && !this.character?.autosell.enabled) setTimeout(() => this.tutorial('autosell'), 800);
    }
    if (!out.value.duplicate && this.run) {
      this.run.exp += out.value.exp;
      this.run.gold += out.value.gold;
      if (source.kind === 'enemy') this.run.defeated++;
      if (source.kind === 'chest') this.run.chests++;
    }
    this.emitCharacter();
    return out.value;
  }

  /** Thanh tẩy boss: nhận thưởng boss (nguyên liệu bảo đảm…) rồi mốc nhiệm vụ "Ánh Lửa Trong Xưởng" (mở xưởng). */
  async bossDefeated(src: { bossId: string; key: string; regionId: string; level: number }): Promise<RewardResult | null> {
    const r = await this.claim({ kind: 'boss', ...src });
    const charId = this.store.get().charId;
    if (r?.unlockedRegion) {
      const next = this.content.regionById.get(r.unlockedRegion);
      if (next) this.toast(`Cổng ${next.name} đã mở! Về làng, đi qua cổng để lên đường.`, 'reward');
    }
    if (charId && src.bossId === 'moss_bear') {
      const out = await this.service.dispatch<{ alreadyUnlocked: boolean }>({ type: 'quest.workshopUnlock', charId, requestId: newRequestId() });
      if (out.ok && !out.value.alreadyUnlocked) this.toast('Xưởng chế tạo đã mở! Về Căn cứ để rèn đồ từ Mảnh Rêu Sáng.', 'reward');
    }
    return r;
  }

  /** Vào điểm an toàn: hồi phục + lưu bản sao (Input 9.2). */
  async atSafePoint() {
    const charId = this.store.get().charId;
    if (!charId) return;
    await this.service.dispatch({ type: 'character.rest', charId, requestId: newRequestId() });
    await this.service.backupNow().catch(() => {});
    this.emitCharacter();
  }

  setRunName(name: string) {
    if (this.run) this.run.levelName = name;
  }

  /** Mê cung ngẫu nhiên mới của vùng (seed mới mỗi lần) kèm 1–2 nhiệm vụ phụ theo độ khó đã chọn. */
  newMazeId(regionId = 'forest') {
    const seed = newRequestId().slice(0, 8);
    const avoid = Object.keys(this.character?.flags ?? {})
      .filter((f) => f.startsWith('qlast:'))
      .map((f) => f.slice(6));
    const count = 1 + (Number.parseInt(seed.slice(0, 2), 16) % 2);
    const specs = pickQuests(this.content, regionId, new Rng(seed), this.store.get().questDifficulty, count, avoid);
    return `gen:${regionId}:${seed}${encodeQuests(specs)}`;
  }

  /** Hoàn thành nhiệm vụ phụ: thưởng theo mẫu × độ khó (rương nhiệm vụ). */
  async questComplete(src: { key: string; templateId: string; difficulty: string; regionId: string; level: number; name: string }) {
    const r = await this.claim({ kind: 'quest', key: src.key, templateId: src.templateId, difficulty: src.difficulty as QuestDifficulty, regionId: src.regionId, level: src.level });
    if (r && !r.duplicate) this.toast(`Hoàn thành "${src.name}"! +${r.exp} EXP · +${r.gold} vàng`, 'reward');
    return r;
  }

  noteRescue() {
    this.telemetry.count('downs');
    if (this.run) this.run.rescues++;
  }

  async completeLevel() {
    if (!this.run) return;
    await this.endMaze();
    this.run.timeMs = performance.now() - this.runStart;
    this.telemetry.endRun(true, this.run.timeMs);
    await this.service.backupNow().catch(() => {});
    this.store.set({ screen: 'victory', summary: { ...this.run } });
  }

  /** Grant đã cấp (rương đã mở) — để vào lại màn thấy rương mở sẵn. */
  grantedKeys(): Set<string> {
    const charId = this.store.get().charId;
    const view = charId ? this.service.view(charId) : undefined;
    return new Set(view ? view.grants.keys() : []);
  }

  emitCharacter() {
    const c = this.character;
    if (c) this.bus.emit('characterChanged', c);
  }

  toast(text: string, tone: Toast['tone'] = 'info') {
    const t = { id: toastSeq++, text, tone };
    this.store.set((s) => ({ toasts: [...s.toasts.slice(-3), t] }));
    setTimeout(() => this.store.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 3200);
  }
}
