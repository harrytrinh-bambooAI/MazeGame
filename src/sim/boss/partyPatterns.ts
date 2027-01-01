// Mẫu đòn PHỐI HỢP thêm cho đội ≥ 2 (Docs/platform/MULTIPLAYER.md §A.3): mỗi boss có đúng MỘT mẫu riêng chạy song song với bộ đòn của nó,
// theo hẹn giờ riêng, KHÔNG dùng `world.rng` (không đổi dòng ngẫu nhiên của các đòn khác). Luôn báo trước ~1,2 s bằng vùng cam,
// chỉ bắt đầu khi boss không đang báo một đòn khác, sát thương ≤ `maxHitPct` máu tối đa (bảo hiểm trong `World.damageHero`).
// n = 1: `bossExtraPatterns` = 0 nên module này không bao giờ được tạo (giống bit hôm nay).
import { TILE, type Vec } from '../grid';
import { inShape } from '../shapes';
import type { TelegraphShape } from '../types';
import type { World } from '../world';
import type { BossBase } from './base';

/** `split`: vòng cam khóa dưới chân MỖI bé (phải mỗi bé tự rời chỗ; đứng dồn thì cả cụm ăn). `star`: 2k tia từ boss, an toàn ở khe giữa tia.
 *  `ring`: sóng vành có k khe (mỗi bé chọn một khe, hoặc đứng sát boss). */
export type ExtraKind = 'split' | 'star' | 'ring';

export const EXTRA_BY_BOSS: Readonly<Record<string, ExtraKind>> = {
  moss_bear: 'split', // bào tử nổ dưới chân từng bé
  crystal_crab: 'star', // tia pha lê tỏa ra
  giant_mushroom: 'ring', // sóng bào tử có khe
  mech_knight: 'split', // hơi nước phun dưới chân
  eclipse_dragon: 'star', // tia nhật thực
};

export const EXTRA_TELEGRAPH_MS = 1200;
const FIRST_DELAY_MS = 7000;
const INTERVAL_MS = 9500;
const INTERVAL_P2_MS = 7500;
/** Sát thương = tấn công boss × hệ số này (đòn phụ nhẹ hơn đòn chính). */
const DMG_K = 0.7;
const SPLIT_RADIUS = 2 * TILE;
const STAR_WIDTH = 1.3 * TILE;
const STAR_LENGTH = 13 * TILE;
const RING_INNER = 2.2 * TILE;
const RING_OUTER = 9 * TILE;
const RING_GAP_DEG = 55;

export class PartyExtra {
  private nextAt = 0;
  private pending: { at: number; shapes: TelegraphShape[]; origin: Vec } | null = null;
  /** Số lần đã nện (cho test/đo). */
  fired = 0;

  constructor(readonly kind: ExtraKind) {}

  /** Bỏ đòn đang chờ (boss đổi pha, bị đặt lại): vùng cam đã bị `clearDangers` nên không được nện "ma". */
  cancel() {
    this.pending = null;
    this.nextAt = 0;
  }

  update(w: World, boss: BossBase) {
    const now = w.time;
    if (this.pending) {
      if (now < this.pending.at) return;
      const { shapes, origin } = this.pending;
      this.pending = null;
      for (const h of w.heroes) {
        if (!w.isUp(h)) continue;
        if (shapes.some((s) => inShape(s, h.pos, h.radius * 0.5))) w.damageHero(Math.round(boss.atk * DMG_K), origin, 300, h);
      }
      w.emit({ type: 'bossFx', fx: 'party_extra', x: origin.x, y: origin.y });
      this.fired++;
      this.nextAt = now + (boss.phase >= 2 ? INTERVAL_P2_MS : INTERVAL_MS);
      return;
    }
    if (!this.nextAt) this.nextAt = now + FIRST_DELAY_MS;
    if (now < this.nextAt || boss.state.startsWith('telegraph') || boss.state === 'lunge' || boss.state === 'charge') return;
    const up = w.heroes.filter((h) => w.isUp(h));
    if (up.length < 2) return;
    const shapes = this.shapes(w, boss, up.length);
    for (const s of shapes) boss.warn(w, s, EXTRA_TELEGRAPH_MS);
    this.pending = { at: now + EXTRA_TELEGRAPH_MS, shapes, origin: { ...boss.pos } };
  }

  private shapes(w: World, boss: BossBase, k: number): TelegraphShape[] {
    // X-1: tia và khe tính tối đa như đội 3, kẻo đội đông hết chỗ né (tia) hoặc vòng gần như vô hại. `split` vẫn một vòng mỗi bé.
    const n = Math.min(3, k);
    const t = boss.target(w);
    const dx = t.pos.x - boss.pos.x;
    const dy = t.pos.y - boss.pos.y;
    const len = Math.hypot(dx, dy) || 1;
    const dir = { x: dx / len, y: dy / len };
    const from = { ...boss.pos };
    switch (this.kind) {
      case 'split':
        return w.heroes.filter((h) => w.isUp(h)).map((h) => ({ type: 'circle', from: { ...h.pos }, radius: SPLIT_RADIUS }));
      case 'star': {
        const lanes = 2 * n;
        const base = Math.atan2(dir.y, dir.x) + Math.PI / lanes; // khe an toàn nằm đúng hướng bé đang bị nhắm
        return Array.from({ length: lanes }, (_, i) => {
          const a = base + (i * 2 * Math.PI) / lanes;
          return { type: 'lane', from, dir: { x: Math.cos(a), y: Math.sin(a) }, length: STAR_LENGTH, width: STAR_WIDTH } as TelegraphShape;
        });
      }
      case 'ring':
        return [{ type: 'ring', from, inner: RING_INNER, radius: RING_OUTER, gap: { dir, deg: RING_GAP_DEG, count: n } }];
    }
  }
}
