// Tầng ứng dụng: giữ GameService, nhân vật đang chơi, màn hình hiện tại, và điều phối giữa game ↔ UI.
// Game (Phaser) và UI (Preact) không gọi nhau trực tiếp — chỉ qua App (store + bus).
import type { Content } from '@/content';
import { EventBus } from '@/core/eventBus';
import { newRequestId } from '@/core/ids';
import type { NewCharacterInput } from '@/domain/character/character';
import type { RewardResult, RewardSource } from '@/domain/commands/rewardCommands';
import type { CharacterRecord } from '@/domain/records';
import type { GameService } from '@/services/GameService';
import { createStore, type Store } from './store';

export type Screen = 'loading' | 'title' | 'playing' | 'paused' | 'victory';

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
}

export interface AppEvents extends Record<string, unknown> {
  /** Game bắt đầu chạy màn. */
  startLevel: { charId: string; levelId: string };
  pause: undefined;
  resume: undefined;
  quitToTitle: undefined;
  /** Nhân vật đổi (vàng, cấp…) — HUD đọc lại. */
  characterChanged: CharacterRecord;
  levelUp: { level: number };
}

let toastSeq = 1;

export class App {
  readonly store: Store<AppState>;
  readonly bus = new EventBus<AppEvents>();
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
    });
    service.onEvent((e) => {
      if (e.type === 'save.restored') this.toast('Dữ liệu lỗi đã được khôi phục từ bản sao lưu.', 'warn');
      if (e.type === 'save.error') this.store.set({ error: e.message });
      if (e.type === 'domain' && e.event.type === 'character.levelUp') {
        const to = Number(e.event['to']);
        this.toast(`Lên cấp ${to}!`, 'level');
        this.bus.emit('levelUp', { level: to });
      }
      if (e.type === 'domain' && e.event.type === 'character.unlock' && e.event['unlock'] === 'skill_k_intro') {
        this.toast('Mở khóa kỹ năng K!', 'level');
      }
    });
  }

  get character(): CharacterRecord | undefined {
    const id = this.store.get().charId;
    return id ? this.service.view(id)?.character : undefined;
  }

  async boot() {
    await this.service.init();
    await this.refreshCharacters();
    this.store.set({ screen: 'title' });
  }

  async refreshCharacters() {
    const characters = (await this.service.listCharacters()).sort((a, b) => b.updatedAt - a.updatedAt);
    this.store.set({ characters });
  }

  async createCharacter(input: NewCharacterInput) {
    const c = await this.service.createCharacter(input);
    await this.refreshCharacters();
    return c;
  }

  async play(charId: string, levelId = 'forest_01') {
    await this.service.openCharacter(charId);
    const level = this.content.levels.get(levelId);
    this.run = { levelName: level?.name ?? levelId, timeMs: 0, exp: 0, gold: 0, defeated: 0, chests: 0, rescues: 0 };
    this.runStart = performance.now();
    this.store.set({ screen: 'playing', charId, levelId, summary: null });
    this.bus.emit('startLevel', { charId, levelId });
  }

  pause() {
    if (this.store.get().screen !== 'playing') return;
    this.store.set({ screen: 'paused' });
    this.bus.emit('pause', undefined);
  }

  resume() {
    if (this.store.get().screen !== 'paused') return;
    this.store.set({ screen: 'playing' });
    this.bus.emit('resume', undefined);
  }

  async quitToTitle() {
    this.bus.emit('quitToTitle', undefined);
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
    if (!out.value.duplicate && this.run) {
      this.run.exp += out.value.exp;
      this.run.gold += out.value.gold;
      if (source.kind === 'enemy') this.run.defeated++;
      if (source.kind === 'chest') this.run.chests++;
    }
    this.emitCharacter();
    return out.value;
  }

  /** Vào điểm an toàn: hồi phục + lưu bản sao (Input 9.2). */
  async atSafePoint() {
    const charId = this.store.get().charId;
    if (!charId) return;
    await this.service.dispatch({ type: 'character.rest', charId, requestId: newRequestId() });
    await this.service.backupNow().catch(() => {});
    this.emitCharacter();
  }

  noteRescue() {
    if (this.run) this.run.rescues++;
  }

  async completeLevel() {
    if (!this.run) return;
    this.run.timeMs = performance.now() - this.runStart;
    await this.service.backupNow().catch(() => {});
    this.store.set({ screen: 'victory', summary: { ...this.run } });
  }

  /** Grant đã cấp (rương đã mở) — để vào lại màn thấy rương mở sẵn. */
  grantedKeys(): Set<string> {
    const charId = this.store.get().charId;
    const view = charId ? this.service.view(charId) : undefined;
    return new Set(view ? view.grants.keys() : []);
  }

  private emitCharacter() {
    const c = this.character;
    if (c) this.bus.emit('characterChanged', c);
  }

  toast(text: string, tone: Toast['tone'] = 'info') {
    const t = { id: toastSeq++, text, tone };
    this.store.set((s) => ({ toasts: [...s.toasts.slice(-3), t] }));
    setTimeout(() => this.store.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 3200);
  }
}
