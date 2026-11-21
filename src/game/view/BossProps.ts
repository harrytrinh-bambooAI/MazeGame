// Vẽ đồ vật phòng boss từ BossBase.props() (hình khối tạm, thay bằng art khi có). Vẽ lại mỗi khung — số lượng nhỏ.
// Đồ vật hình vọng (gương CANH-02, mái nấm CANH-03, cửa + hình nhân CANH-04) có art trong atlas props_echo (bundle core):
// PropSprites giữ sprite theo thứ tự xuất hiện; Graphics chỉ vẽ phần chỉ báo (vạch vỏ, vòng vùng, thanh thời gian).
import type Phaser from 'phaser';
import type { BossProp } from '@/sim/boss';
import { frameSource } from '../assets/AssetLoader';
import { DEPTH, RES } from '../config';

const LIME = 0x9bff3c;
const CYAN = 0x2de2ff;
const STEEL = 0x8c97ad;
const DARK = 0x232a45;

/** Sprite đồ vật hình vọng (atlas props_echo). Khung `<clip>_side/NN`; clip lặp thì phát animation. */
export class PropSprites {
  private readonly pool = new Map<string, Phaser.GameObjects.Sprite>();
  private used = new Set<string>();
  constructor(private readonly scene: Phaser.Scene) {}

  begin() {
    this.used = new Set();
  }

  /**
   * Đặt sprite thứ `i` của loại `kind` tại (x,y) — y là chân trên mặt đất (như actor). `clipName` lặp (animation có sẵn)
   * thì phát, không thì đặt khung `frame`. Trả null nếu thiếu art → bên gọi vẽ hình khối.
   */
  put(kind: string, i: number, x: number, y: number, clipName: string, frame = 0, o: { scale?: number; scaleX?: number; alpha?: number; flip?: boolean; rotation?: number } = {}): Phaser.GameObjects.Sprite | null {
    const name = `${clipName}_side/${String(frame).padStart(2, '0')}`;
    const src = frameSource(this.scene, 'props_echo', name);
    if (!src) return null;
    const id = `${kind}:${i}`;
    let s = this.pool.get(id);
    if (!s) this.pool.set(id, (s = this.scene.add.sprite(x, y, src.key, src.frame)));
    this.used.add(id);
    const anim = `props_echo.${clipName}.side`;
    if (this.scene.anims.exists(anim) && this.scene.anims.get(anim).repeat === -1) s.play(anim, true);
    else {
      s.stop();
      if (s.frame.name !== src.frame || s.texture.key !== src.key) s.setFrame(src.frame);
    }
    s.setPosition(x, y + 16).setScale(((o.scale ?? 1) * (o.scaleX ?? 1)) / RES, (o.scale ?? 1) / RES).setRotation(o.rotation ?? 0).setAlpha(o.alpha ?? 1).setFlipX(!!o.flip).setVisible(true).setDepth(DEPTH.actors + y);
    return s;
  }

  end() {
    for (const [id, s] of this.pool) {
      if (this.used.has(id)) continue;
      s.destroy();
      this.pool.delete(id);
    }
  }
}

export function drawBossProps(g: Phaser.GameObjects.Graphics, props: readonly BossProp[], now: number, sprites?: PropSprites) {
  g.clear();
  sprites?.begin();
  const count = new Map<string, number>();
  const nth = (k: string) => {
    const n = count.get(k) ?? 0;
    count.set(k, n + 1);
    return n;
  };
  const blink = 0.55 + 0.45 * Math.sin(now / 120);
  for (const p of props) {
    switch (p.kind) {
      case 'rail': {
        // Hai thanh ray + tà vẹt; sáng lime khi cua đỗ trên ray.
        const len = p.w ?? 0;
        for (let x = p.x; x < p.x + len; x += 24) g.fillStyle(0x5b4636, 0.9).fillRect(x, p.y - 14, 8, 28);
        const col = p.on ? LIME : STEEL;
        g.fillStyle(col, p.on ? blink : 0.8);
        g.fillRect(p.x, p.y - 11, len, 4).fillRect(p.x, p.y + 7, len, 4);
        break;
      }
      case 'switch':
        g.fillStyle(DARK, 1).fillRoundedRect(p.x - 22, p.y - 22, 44, 44, 8);
        g.fillStyle(p.on ? LIME : 0x5b6478, p.on ? blink : 1).fillCircle(p.x, p.y, 14);
        if (p.p) g.lineStyle(4, LIME, 1).beginPath().arc(p.x, p.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.p).strokePath();
        break;
      case 'cart':
        g.fillStyle(0x6b4a2e, 1).fillRoundedRect(p.x - 26, p.y - 18, 52, 30, 6);
        g.fillStyle(CYAN, 0.9).fillRect(p.x - 20, p.y - 24, 40, 8); // quặng pha lê
        g.fillStyle(0x14122b, 1).fillCircle(p.x - 14, p.y + 14, 7).fillCircle(p.x + 14, p.y + 14, 7);
        break;
      case 'crack': {
        // Vết nứt trên cột: 1–2 vạch theo mức nứt.
        const n = Math.round((p.p ?? 0) * 3);
        g.lineStyle(3, 0xffffff, 0.9);
        if (n >= 1) g.lineBetween(p.x - 10, p.y - 30, p.x + 4, p.y - 6);
        if (n >= 2) g.lineBetween(p.x + 12, p.y - 26, p.x - 6, p.y + 4);
        break;
      }
      case 'rubble':
        g.fillStyle(0x5b6478, 0.9).fillCircle(p.x - 12, p.y + 6, 9).fillCircle(p.x + 10, p.y + 10, 7).fillCircle(p.x + 2, p.y - 6, 6);
        g.fillStyle(CYAN, 0.5).fillCircle(p.x - 4, p.y + 2, 4);
        break;
      case 'lamp':
        g.fillStyle(DARK, 1).fillCircle(p.x, p.y, 20);
        g.fillStyle(p.on ? 0xfff4c2 : 0x5b6478, p.on ? 1 : 0.9).fillCircle(p.x, p.y, 12);
        if (p.on) g.fillStyle(0xfff4c2, 0.12).fillCircle(p.x, p.y, (p.w ?? 160));
        if (p.p && !p.on) g.lineStyle(4, LIME, 1).beginPath().arc(p.x, p.y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.p).strokePath();
        break;
      case 'pad':
        // Ô sửa cầu / ô đứng: lime nhấp nháy khi cần đứng, đặc khi xong.
        g.fillStyle(LIME, p.on ? 0.55 : 0.25 + 0.2 * blink).fillRect(p.x - (p.w ?? 64) / 2, p.y - (p.h ?? 64) / 2, p.w ?? 64, p.h ?? 64);
        if (p.p && !p.on) g.lineStyle(4, LIME, 1).beginPath().arc(p.x, p.y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.p).strokePath();
        break;
      case 'water':
        g.fillStyle(0x1c3a4a, 1).fillRect(p.x - 32, p.y - 32, 64, 64);
        g.fillStyle(0x6b2a5e, 0.35 + 0.1 * Math.sin(now / 400 + p.x)).fillRect(p.x - 32, p.y - 32, 64, 64);
        break;
      case 'bridge':
        g.fillStyle(0x6b4a2e, 1).fillRect(p.x - 26, p.y - 32, 52, 64);
        g.lineStyle(2, 0x3b2a1a, 1);
        for (let y = p.y - 32; y < p.y + 32; y += 12) g.lineBetween(p.x - 26, y, p.x + 26, y);
        break;
      case 'gwall':
        // Đoạn tường đổi chỗ: đóng = khối đồng; mở = vệt ray; sắp đổi = đèn đỏ nhấp nháy 2 đầu.
        if (p.on) g.fillStyle(0x8a5426, 1).fillRect(p.x - 30, p.y - 30, 60, 60).lineStyle(3, 0xb87333, 1).strokeRect(p.x - 30, p.y - 30, 60, 60);
        else g.fillStyle(0x5b6478, 0.5).fillRect(p.x - 30, p.y - 4, 60, 8);
        if (p.p) g.fillStyle(0xff4d2e, blink).fillCircle(p.x - 22, p.y - 22, 6).fillCircle(p.x + 22, p.y + 22, 6);
        break;
      case 'spinfloor': {
        // Vành sàn xoay: các vạch mũi tên theo chiều kim đồng hồ ngoài bán kính w.
        const r = (p.w ?? 288) + 40;
        g.lineStyle(3, 0xb87333, 0.5).strokeCircle(p.x, p.y, p.w ?? 288);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + (p.p ?? 0) * Math.PI * 2;
          g.fillStyle(0xb87333, 0.45).fillTriangle(
            p.x + Math.cos(a) * r, p.y + Math.sin(a) * r,
            p.x + Math.cos(a - 0.08) * (r - 14), p.y + Math.sin(a - 0.08) * (r - 14),
            p.x + Math.cos(a - 0.08) * (r + 14), p.y + Math.sin(a - 0.08) * (r + 14),
          );
        }
        break;
      }
      case 'zone':
        g.fillStyle(p.on ? LIME : 0x8a2be2, 0.22).fillCircle(p.x, p.y, p.w ?? 64);
        break;
      case 'emirror': {
        // Gương dẫn sáng (CANH-02): khung vàng, mặt cyan; 3 lớp vỏ = 3 vạch dưới chân; vỡ = mặt xám nứt.
        const n = Math.round((p.p ?? 0) * 3);
        if (sprites?.put('emirror', nth('emirror'), p.x, p.y, !p.on ? 'emirror_broken' : n < 3 ? 'emirror_crack' : 'emirror')) {
          for (let i = 0; i < 3; i++) g.fillStyle(i < n ? LIME : 0x3a3f55, 1).fillRect(p.x - 16 + i * 12, p.y + 30, 8, 6);
          break;
        }
        g.fillStyle(0xe6b84a, 1).fillRoundedRect(p.x - 18, p.y - 30, 36, 50, 8);
        g.fillStyle(p.on ? CYAN : 0x5b6478, p.on ? 0.9 : 1).fillRoundedRect(p.x - 12, p.y - 24, 24, 38, 6);
        if (!p.on) g.lineStyle(2, 0xffffff, 0.9).lineBetween(p.x - 8, p.y - 18, p.x + 6, p.y + 8).lineBetween(p.x + 8, p.y - 14, p.x - 4, p.y + 2);
        for (let i = 0; i < 3; i++) g.fillStyle(i < n ? LIME : 0x3a3f55, 1).fillRect(p.x - 16 + i * 12, p.y + 24, 8, 6);
        break;
      }
      case 'beam':
        // Tia gương → boss (w,h = điểm đích).
        g.lineStyle(10, CYAN, 0.18 + 0.12 * blink).lineBetween(p.x, p.y - 6, p.w ?? p.x, p.h ?? p.y);
        g.lineStyle(3, 0xffffff, 0.7).lineBetween(p.x, p.y - 6, p.w ?? p.x, p.h ?? p.y);
        break;
      case 'guard':
        // Vòng "đứng đây để che gương": lime khi đã đứng trong, trắng nhấp nháy khi chưa.
        g.lineStyle(4, p.on ? LIME : 0xffffff, p.on ? 1 : blink).strokeCircle(p.x, p.y, p.w ?? 100);
        break;
      case 'shelter': {
        // Mái nấm trú mưa bào tử (CANH-03): đang báo trước = viền nhấp nháy + vòng tiến độ; đã mọc = tán đặc.
        const r = p.w ?? 84;
        g.fillStyle(0x6b2a5e, p.on ? 0.35 : 0.15).fillCircle(p.x, p.y, r);
        g.lineStyle(4, LIME, p.on ? 0.9 : blink).strokeCircle(p.x, p.y, r);
        // Tán nấm (art): mọc dần theo tiến độ báo trước; đã mọc = tán sáng. Phóng để tán ≈ vùng trú (tán rộng ~116 px trong khung).
        const stage = p.on ? 3 : Math.min(2, Math.floor((p.p ?? 0) * 3));
        if (sprites?.put('shelter', nth('shelter'), p.x, p.y - 16, 'shelter', stage, { scale: (r * 1.6) / 116, alpha: 0.92 })) {
          if (!p.on) g.lineStyle(5, LIME, 1).beginPath().arc(p.x, p.y, r - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.p ?? 0)).strokePath();
          break;
        }
        g.fillStyle(0xd94f9b, 1).fillEllipse(p.x, p.y - 10, 50, 26);
        g.fillStyle(0xfff4c2, 1).fillRect(p.x - 5, p.y - 2, 10, 18);
        if (!p.on) g.lineStyle(5, LIME, 1).beginPath().arc(p.x, p.y, r - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.p ?? 0)).strokePath();
        break;
      }
      case 'egate':
        // Cửa cho hình nhân (CANH-04): đóng = song sắt đồng; mở = khung lime + vạch thời gian còn mở.
        if (sprites?.put('egate', nth('egate'), p.x, p.y, p.on ? 'egate_open' : 'egate_closed')) {
          if (p.on) g.fillStyle(0x14122b, 0.8).fillRect(p.x - 28, p.y + 26, 56, 8).fillStyle(LIME, 0.95).fillRect(p.x - 26, p.y + 28, 52 * (p.p ?? 0), 4);
          break;
        }
        g.fillStyle(DARK, 1).fillRect(p.x - 30, p.y - 30, 60, 60);
        if (p.on) {
          g.lineStyle(4, LIME, 1).strokeRect(p.x - 28, p.y - 28, 56, 56);
          g.fillStyle(LIME, 0.9).fillRect(p.x - 26, p.y + 22, 52 * (p.p ?? 0), 5);
        } else for (let i = -2; i <= 2; i++) g.fillStyle(0xb87333, 1).fillRect(p.x + i * 11 - 3, p.y - 28, 6, 56);
        break;
      case 'dummy': {
        // Hình nhân hologram: thân tròn trong suốt cyan, đầu, chấm mắt; đang chờ cửa → dấu "…" trên đầu.
        // 4 hướng: xuống = clip `dummy`, lên = `dummy_up`, ngang = `dummy_right` (trái = lật). Thiếu clip hướng → dùng `dummy` như cũ.
        const dx = p.dir?.x ?? 0;
        const dy = p.dir?.y ?? 1;
        const vertical = Math.abs(dy) > Math.abs(dx);
        const dclip = vertical ? (dy < 0 ? 'dummy_up' : 'dummy') : 'dummy_right';
        if (sprites?.put('dummy', nth('dummy'), p.x, p.y, dclip, 0, { alpha: 0.9, flip: !vertical && dx < 0 }) || sprites?.put('dummy', nth('dummy'), p.x, p.y, 'dummy', 0, { alpha: 0.9, flip: dx < 0 })) {
          if (p.on) g.fillStyle(0xffffff, blink).fillCircle(p.x - 8, p.y - 76, 3).fillCircle(p.x, p.y - 76, 3).fillCircle(p.x + 8, p.y - 76, 3);
          break;
        }
        g.fillStyle(CYAN, 0.35).fillRoundedRect(p.x - 14, p.y - 18, 28, 36, 10);
        g.lineStyle(2, CYAN, 0.9).strokeRoundedRect(p.x - 14, p.y - 18, 28, 36, 10);
        g.fillStyle(CYAN, 0.6).fillCircle(p.x, p.y - 26, 10);
        if (p.on) g.fillStyle(0xffffff, blink).fillCircle(p.x - 8, p.y - 44, 3).fillCircle(p.x, p.y - 44, 3).fillCircle(p.x + 8, p.y - 44, 3);
        break;
      }
      case 'mirror': {
        const d = p.dir ?? { x: 0, y: 1 };
        // Gương xoay (Rồng Nhật Thực): sprite gương dẫn sáng, mặt hướng theo pháp tuyến d — nhìn thẳng (d xuống) thì rộng, nghiêng ngang thì hẹp + lật.
        if (sprites?.put('mirror', nth('mirror'), p.x, p.y + 30, 'emirror', 0, { flip: d.x < 0, scaleX: 0.4 + 0.6 * Math.abs(d.y), rotation: d.x * d.y * 0.25 })) {
          if (p.on) g.lineStyle(3, CYAN, blink).strokeCircle(p.x, p.y - 8, 36);
          break;
        }
        g.lineStyle(8, p.on ? CYAN : 0xe6e9f5, p.on ? blink : 1).lineBetween(p.x - d.y * 26, p.y + d.x * 26, p.x + d.y * 26, p.y - d.x * 26);
        g.fillStyle(0xe6b84a, 1).fillCircle(p.x, p.y, 6);
        break;
      }
    }
  }
  sprites?.end();
}
