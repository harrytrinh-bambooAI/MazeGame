// HP-3: hình cặp "bé + nghề" trong một cảnh (TECH-100-PAIR-LOAD 3.3, 3.4). Chưa có cặp thì vẽ hình gốc đúng nghề,
// tải ở nền, giải nén xong mới gắn; hình không bé nào dùng nữa thì trả. Chỉ hình, không đụng World.
import type Phaser from 'phaser';
import { baseAtlas, ensurePair, isLateHero, isPair, PAIR_PORTRAITS, pairReady } from '@/assets/pairs';
import { guardianLike } from '@/domain/character/look';
import { attachLateHero, attachPair, createAnimations, dropHeroGroups, loadedPairs, queueHeroAtlases } from '../assets/AssetLoader';

/** Hỏng hết lượt thử nhanh: hỏi lại thưa, mỗi 30 s, để có mạng lại thì thay đúng hình ngay trong ván. */
export const ART_SLOW_MS = 30_000;

export class HeroArt {
  /** Mỗi cảnh xin mỗi cặp một lần (`ensurePair` tự thử lại 2 lần, cách 3 s; hỏng thì để cảnh sau). */
  private asked = new Set<string>();
  private busy = new Set<string>();
  private failed = new Set<string>();
  private askedBase = new Set<string>();
  /** Hình gốc đã được cặp thay, chờ trả. */
  private spare = new Set<string>();
  private names: readonly string[] = [];
  /** Hình cũ của chính bé, giữ tới khi hình mới vào bộ nhớ. */
  private held: readonly string[] = [];
  private dead = false;
  /** PD-1045: số lần mạng đã trở lại, hình nghề đang xin dở, hình đang chờ hết nhịp chậm. */
  private nets = 0;
  private flying = new Set<string>();
  private slow = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly back = () => this.online();

  /** `undress`: đổi mọi hình đang vẽ các nhóm sắp trả sang hình khác. */
  constructor(
    private scene: Phaser.Scene,
    private undress: (groups: readonly string[]) => void,
    private onBack?: () => void,
  ) {
    globalThis.addEventListener?.('online', this.back);
  }

  /** PD-1045: có mạng lại → hỏi lại ngay mọi hình chưa có, không chờ nhịp `ART_SLOW_MS`. */
  private online() {
    this.nets++;
    this.asked.clear();
    this.failed.clear();
    for (const b of this.askedBase) if (!this.flying.has(b) && !this.has(b)) this.askedBase.delete(b);
    for (const [base, timer] of this.slow) {
      clearTimeout(timer);
      this.fetchLate(base);
    }
    this.slow.clear();
    this.onBack?.();
  }

  private has(k: string) {
    return this.scene.textures.exists(k) || this.scene.textures.exists(`${k}-0`);
  }

  /** Còn sprite nào (anh hùng, bóng ma, bóng phân thân…) đang vẽ nhóm này. */
  private drawn(group: string) {
    return this.scene.children.list.some((o) => (o as Phaser.GameObjects.Sprite).texture?.key.replace(/-\d+$/, '') === group);
  }

  /** Tên hình để vẽ ngay bây giờ cho bé muốn `want`; `mine` = hình của mình, lùi cuối. `mate` = bé này là bạn. */
  pick(want: string, mine: string, mate = false): string {
    // K-260101-168: hình mình cũng chưa tải được (nghề thêm sau, mất mạng) → Hộ Vệ cùng giới.
    // K-260101-223: bạn chưa có hình thì Hộ Vệ cùng giới với bạn đứng trước hình của mình (AC-100-9-4).
    return [want, baseAtlas(want), ...(mate ? [guardianLike(baseAtlas(want))] : []), mine, baseAtlas(mine), ...this.held, guardianLike(baseAtlas(mine))].find((k) => this.has(k)) ?? baseAtlas(mine);
  }

  /** Đang chờ tải thì vẽ hình cũ của chính bé (trước Hộ Vệ); hết cần thì trả. */
  hold(names: readonly string[]) {
    this.held = names;
    for (const n of names) this.spare.add(n);
  }

  /** K-260101-189: nghề thêm sau chưa có trong bộ nhớ → tải ở nền rồi gắn; `sync` của khung sau thay hình tại chỗ. */
  fetchLate(name: string) {
    const base = baseAtlas(name);
    // K-260101-225: cảnh đã nạp sẵn đúng cặp thì không cần hình gốc; nạp vào là không ai trả.
    if (!isLateHero(base) || this.has(name) || this.has(base) || this.askedBase.has(base)) return;
    this.askedBase.add(base);
    this.flying.add(base);
    const at = this.nets;
    const again = () => {
      this.slow.delete(base);
      this.askedBase.delete(base);
      if (!this.dead) this.fetchLate(base);
    };
    ensurePair(base)
      .then((ok) => {
        this.flying.delete(base);
        if (this.dead) return;
        if (ok) return attachLateHero(this.scene, base, () => !this.dead);
        if (at !== this.nets) again(); // lượt này xin từ trước khi có mạng lại
        else this.slow.set(base, setTimeout(again, ART_SLOW_MS));
      })
      .catch((e) => console.warn(`[hình] không gắn được ${base}`, e));
  }

  /** Gọi mỗi khung. `names` = hình mong muốn của các bé đang có mặt. */
  sync(names: readonly string[]) {
    this.names = names;
    // Bạn đã đổi nghề vào giữa ván: gắn thêm tờ chân dung cặp cho HUD.
    if (pairReady(PAIR_PORTRAITS) && !this.asked.has(PAIR_PORTRAITS) && names.some(isPair)) {
      this.asked.add(PAIR_PORTRAITS);
      if (!this.has(PAIR_PORTRAITS)) void attachPair(this.scene, PAIR_PORTRAITS, () => !this.dead).catch((e) => console.warn('[hình cặp] không gắn được chân dung', e));
    }
    for (const n of names) {
      if (!isPair(n) || this.has(n)) continue;
      const ready = pairReady(n);
      if (!ready && !this.asked.has(n)) {
        this.asked.add(n);
        const at = this.nets;
        void ensurePair(n).then((ok) => { if (!ok && at !== this.nets) this.asked.delete(n); });
      }
      if (ready && !this.busy.has(n) && !this.failed.has(n)) this.attach(n);
      const base = baseAtlas(n);
      if ((!ready || this.failed.has(n)) && !this.has(base) && !this.askedBase.has(base)) this.loadBase(base);
    }
    for (const b of this.spare) {
      // Chưa nạp xong (đang trong hàng đợi của cảnh) thì chờ, để tới nơi còn trả được.
      if (!this.has(b) || names.some((n) => n === b || (baseAtlas(n) === b && !this.has(n))) || this.drawn(b)) continue;
      // Hình cũ đang giữ: còn bé chưa vẽ được bằng hình của mình thì chưa trả.
      if (this.held.includes(b) && names.some((n) => !this.has(n) && !this.has(baseAtlas(n)))) continue;
      dropHeroGroups(this.scene, [b]);
      this.spare.delete(b);
      this.askedBase.delete(b);
    }
  }

  private loadBase(base: string) {
    this.askedBase.add(base);
    queueHeroAtlases(this.scene, [base], null, true);
    this.scene.load.once('complete', () => createAnimations(this.scene));
    if (!this.scene.load.isLoading()) this.scene.load.start();
  }

  private attach(name: string) {
    this.busy.add(name);
    // Trước khi nạp thêm: trả cặp của bé đã rời, để số cặp trong bộ nhớ không vượt số chỗ trong phòng.
    const gone = loadedPairs(this.scene).filter((g) => !this.names.includes(g));
    if (gone.length) {
      this.undress(gone);
      dropHeroGroups(this.scene, gone.filter((g) => !this.drawn(g)));
    }
    attachPair(this.scene, name, () => !this.dead && this.names.includes(name)).then(
      (ok) => {
        this.busy.delete(name);
        if (ok) this.spare.add(baseAtlas(name));
      },
      (e) => {
        this.busy.delete(name);
        this.failed.add(name);
        console.warn(`[hình cặp] không gắn được ${name}, dùng hình nghề`, e);
      },
    );
  }

  /** Đổi cảnh: việc tải đang dở không được gắn vào cảnh đã đóng. */
  dispose() {
    this.dead = true;
    globalThis.removeEventListener?.('online', this.back);
    for (const t of this.slow.values()) clearTimeout(t);
    this.slow.clear();
  }
}
