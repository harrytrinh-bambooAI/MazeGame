// Vùng 5 · Lâu Đài Nhật Nguyệt: đường nhiều lớp (Docs/product/M4-REGIONS.md mục 5) — cầu tầng trên lan can vàng + cầu thang.
// Mỗi cầu là một dải thẳng `path` (ô đầu và ô cuối là cầu thang `lstair`, giữa là mặt cầu) vắt qua tường thành.
// Luật tầng (chỉ áp cho anh hùng, theo ô chứa TÂM nhân vật):
//  - Đứng trên cầu thang → tầng 1 (bậc thang cao); va chạm = hợp của hai tầng (bước xuống sàn hay lên cầu đều được).
//  - Từ cầu thang bước lên mặt cầu → tầng 1; từ ô mặt cầu đi tiếp dọc cầu giữ nguyên tầng.
//  - Tầng 1: chỉ mặt cầu + cầu thang đi được (không bước ra mép cầu); rời cầu chỉ qua cầu thang.
//  - Tầng 0: mặt cầu "không tồn tại" — ô dưới là gì thì là nấy (sàn → đi chui dưới cầu; tường → vẫn là tường).
// Quái, đạn, pet luôn ở tầng 0 (dùng lưới thường). Anh hùng đứng trên mặt cầu (tầng 1) không bị đòn tầng dưới
// (heroSafe). Cầu chỉ là lối tắt thêm vào, tầng dưới không đổi gì → màn luôn giải được kể cả khi bỏ qua cầu.
import { Grid } from '../grid';
import type { Hero } from '../hero';
import type { Spawn } from '../level';
import type { World } from '../world';
import { decodeRail } from './minecart';
import { registerMechanism, type MechanismInstance } from './registry';

export const LAYERS_ID = 'layers';

export interface LayerBridge {
  id: string;
  /** Toàn bộ dải ô, gồm 2 cầu thang ở hai đầu. */
  path: [number, number][];
  stairs: Spawn[];
  horizontal: boolean;
}

/** Loại ô theo tầng: 0 thường, 1 mặt cầu, 2 cầu thang. */
export type LayerTile = 0 | 1 | 2;

export interface LayersInstance extends MechanismInstance {
  bridges: LayerBridge[];
  /** K-260101-46: tầng từng chỗ chủ phòng gửi theo ảnh mạng; đứng giữa cầu thì ô không đủ để suy ra. null = chưa ai lên cầu. */
  up: number[] | null;
  /** Tầng hiện tại của anh hùng chỗ 0 (0 dưới, 1 trên) — giữ cho mã/giao diện cũ; mỗi bé có tầng riêng: `layerOf`. */
  readonly layer: number;
  layerOf(seat: number): number;
  kindAt(tx: number, ty: number): LayerTile;
  /** Bot: từ ô (fx,fy) ở tầng `layer` bước sang ô kề (tx,ty) → tầng mới, hoặc −1 nếu không đi được. */
  step(fx: number, fy: number, layer: number, tx: number, ty: number): number;
}

registerMechanism({
  id: LAYERS_ID,
  kinds: ['lstair'],
  create(w: World, spawns): LayersInstance {
    const W = w.grid.w;
    const H = w.grid.h;
    const kinds = new Uint8Array(W * H);
    const bridges: LayerBridge[] = [];
    const ids = [...new Set(spawns.map((s) => String(s.data?.bridge ?? s.id)))];
    for (const id of ids) {
      const stairs = spawns.filter((s) => String(s.data?.bridge ?? s.id) === id);
      const path = decodeRail(stairs[0]?.data?.path);
      if (path.length < 3) continue;
      bridges.push({ id, path, stairs, horizontal: path[0]![1] === path[1]![1] });
      path.forEach(([x, y], i) => {
        if (x >= 0 && y >= 0 && x < W && y < H) kinds[y * W + x] = i === 0 || i === path.length - 1 ? 2 : 1;
      });
    }
    const idx = (tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? -1 : ty * W + tx);
    const kOf = (i: number): LayerTile => (i < 0 ? 0 : (kinds[i] as LayerTile));
    /** Tầng khi tâm đi từ ô `from` (tầng L) sang ô `to`; −1 = bước không hợp lệ (rời mép cầu). */
    const next = (from: number, L: number, to: number): number => {
      if (to === from) return L;
      const kt = kOf(to);
      const kf = kOf(from);
      if (kt === 2) return 1;
      if (kt === 1) return kf === 2 ? 1 : L;
      if (L === 1 && kf !== 2 && from >= 0) return -1;
      return 0;
    };
    /** Ô (tx,ty) có chắn khi tâm đang ở ô loại `kc`, tầng L. */
    const solidAt = (kc: LayerTile, L: number, tx: number, ty: number): boolean => {
      const k = kOf(idx(tx, ty));
      if (kc === 2) return k === 0 && w.grid.isSolid(tx, ty);
      if (L === 1) return k === 0;
      return w.grid.isSolid(tx, ty);
    };
    // Tầng theo TỪNG anh hùng (chỉ số = chỗ): bé này trên cầu, bé kia dưới sàn là bình thường (quái/đạn luôn ở tầng 0).
    const layer: number[] = [];
    const last: number[] = [];
    const heroTile = (h: Hero) => idx(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y));
    /** Cập nhật tầng theo ô chứa tâm (gọi trong lúc va chạm → lướt nhanh/lao vẫn đúng luật). */
    const sync = (h: Hero) => {
      const s = h.seat;
      const c = heroTile(h);
      if (c === last[s]) return;
      const e = next(last[s]!, layer[s]!, c);
      if (e < 0) return; // đang bị đẩy về mặt cầu
      last[s] = c;
      layer[s] = e;
    };
    const reset = (h: Hero) => {
      const s = h.seat;
      layer[s] = 0;
      last[s] = heroTile(h);
      if (kOf(last[s]!) === 2) layer[s] = 1;
    };
    for (const h of w.heroes) reset(h);
    /** Bám theo bước đi; bị dịch chuyển (kịch bản, hồi sinh, ảnh mạng nhảy) ra ngoài cầu khi đang ở tầng 1 → về tầng 0. */
    const follow = (h: Hero) => {
      sync(h);
      const c = heroTile(h);
      if (c !== last[h.seat] && kOf(c) === 0) reset(h);
    };
    const inst: LayersInstance = {
      bridges,
      up: null,
      get layer() {
        return layer[0]!;
      },
      layerOf: (seat) => layer[seat] ?? 0,
      kindAt: (tx, ty) => kOf(idx(tx, ty)),
      step(fx, fy, L, tx, ty) {
        const from = idx(fx, fy);
        const to = idx(tx, ty);
        if (to < 0) return -1;
        const e = next(from, L, to);
        if (e < 0 || solidAt(kOf(from), L, tx, ty)) return -1;
        return e;
      },
      heroSolid(_w, tx, ty, h) {
        sync(h);
        return solidAt(kOf(last[h.seat]!), layer[h.seat]!, tx, ty);
      },
      heroLayer: (_w, h) => layer[h.seat]!,
      heroSafe: (_w, h) => layer[h.seat] === 1 && kOf(last[h.seat]!) === 1,
      update(world) {
        for (const h of world.heroes) follow(h);
        const now = world.heroes.map((h) => layer[h.seat] ?? 0);
        if (now.join() !== (inst.up ?? now.map(() => 0)).join()) inst.up = now;
      },
      // Máy khách không chạy `update`: tự bám bước đi; trên mặt cầu (hai tầng cùng ô) thì lấy tầng của chủ phòng.
      netRefresh(world) {
        for (const h of world.heroes) {
          follow(h);
          const up = inst.up?.[h.seat];
          const c = heroTile(h);
          if (up !== undefined && kOf(c) === 1) {
            layer[h.seat] = up;
            last[h.seat] = c;
          }
        }
      },
      onRespawn: (world, h) => {
        if (h) reset(h);
        else for (const x of world.heroes) reset(x);
      },
      // Vào lại màn luôn ở điểm an toàn (sàn tầng 0) → chỉ cần lưu để biết đặt lại.
      snapshot: () => 0,
      restore: (world) => {
        for (const h of world.heroes) reset(h);
      },
    };
    return inst;
  },
});
