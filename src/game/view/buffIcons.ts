// Hình riêng cho 8 vật bổ trợ (K-251229-397, AC-093-7-6): vẽ một lần bằng Graphics → texture `buff_<loại>` (96 px, đĩa màu + hình trắng),
// dùng chung cho vật trên map (CombatFeel) và hàng icon trên HUD (HudScene). Màu theo loại để bé nhận ra từ xa.
import type Phaser from 'phaser';
import { BUFF_IDS, type BuffId } from '@/sim/buffs';

/** Tên đọc cho aria-label. */
export const BUFF_LABEL: Readonly<Record<BuffId, string>> = {
  invincible: 'Vô địch',
  atkSpeed: 'Tốc đánh',
  speed: 'Tốc chạy',
  regen: 'Hồi máu',
  damage: 'Sát thương',
  cdReset: 'Hồi chiêu ngay',
  shield: 'Khiên',
  lantern: 'Đèn lồng',
};

const DISC: Readonly<Record<BuffId, number>> = {
  invincible: 0xe6a800,
  atkSpeed: 0xf0661a,
  speed: 0x14a9c9,
  regen: 0xe0447a,
  damage: 0xc42b2b,
  cdReset: 0x8f56e0,
  shield: 0x2f6be0,
  lantern: 0x2f9e55,
};

const S = 96;
const C = S / 2;

export const buffTexKey = (k: BuffId) => `buff_${k}`;

/** Sao n cánh (đỉnh ngoài R, đỉnh trong r). */
function star(n: number, R: number, r: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const d = i % 2 === 0 ? R : r;
    pts.push({ x: C + Math.cos(a) * d, y: C + Math.sin(a) * d });
  }
  return pts;
}

function glyph(g: Phaser.GameObjects.Graphics, k: BuffId) {
  g.fillStyle(0xffffff, 1).lineStyle(9, 0xffffff, 1);
  switch (k) {
    case 'invincible':
      g.fillPoints(star(5, 31, 13), true);
      break;
    case 'atkSpeed': // kiếm chéo
      g.fillPoints([{ x: 70, y: 20 }, { x: 76, y: 26 }, { x: 46, y: 58 }, { x: 38, y: 50 }], true);
      g.lineStyle(7, 0xffffff, 1).lineBetween(30, 58, 46, 74).lineBetween(34, 70, 24, 80);
      break;
    case 'speed': // hai mũi tên >>
      g.beginPath().moveTo(26, 28).lineTo(46, 48).lineTo(26, 68).strokePath();
      g.beginPath().moveTo(50, 28).lineTo(70, 48).lineTo(50, 68).strokePath();
      break;
    case 'regen': // chiếc lá + cuống (PD-819: không trái tim)
      g.fillPoints([{ x: 72, y: 22 }, { x: 72, y: 44 }, { x: 64, y: 62 }, { x: 48, y: 68 }, { x: 34, y: 62 }, { x: 30, y: 48 }, { x: 38, y: 34 }, { x: 54, y: 24 }], true);
      g.lineStyle(7, 0xffffff, 1).lineBetween(38, 60, 24, 76);
      g.lineStyle(4, DISC.regen, 1).lineBetween(38, 60, 64, 32);
      break;
    case 'damage': // nổ gai
      g.fillPoints(star(8, 33, 17), true);
      break;
    case 'cdReset': { // vòng mũi tên xoay
      const a0 = 0.7;
      const a1 = a0 + 4.5;
      g.beginPath().arc(C, C, 22, a0, a1, false).strokePath();
      const px = C + Math.cos(a1) * 22;
      const py = C + Math.sin(a1) * 22;
      const tx = -Math.sin(a1);
      const ty = Math.cos(a1);
      const nx = Math.cos(a1);
      const ny = Math.sin(a1);
      g.fillTriangle(px + tx * 15, py + ty * 15, px + nx * 12, py + ny * 12, px - nx * 12, py - ny * 12);
      break;
    }
    case 'shield':
      g.fillPoints([{ x: 48, y: 17 }, { x: 72, y: 26 }, { x: 72, y: 46 }, { x: 62, y: 64 }, { x: 48, y: 76 }, { x: 34, y: 64 }, { x: 24, y: 46 }, { x: 24, y: 26 }], true);
      break;
    case 'lantern':
      g.lineStyle(5, 0xffffff, 1).beginPath().arc(C, 30, 10, Math.PI, Math.PI * 2, false).strokePath();
      g.fillStyle(0xffe07a, 1).fillRoundedRect(33, 36, 30, 34, 7);
      g.fillStyle(0xffffff, 1).fillRect(31, 31, 34, 7).fillRect(31, 68, 34, 7);
      break;
  }
}

/** Tạo texture 8 loại (gọi lại an toàn). */
export function ensureBuffTextures(scene: Phaser.Scene) {
  for (const k of BUFF_IDS) {
    const key = buffTexKey(k);
    if (scene.textures.exists(key)) continue;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(DISC[k], 1).fillCircle(C, C, 44);
    g.lineStyle(4, 0x14122b, 1).strokeCircle(C, C, 44);
    glyph(g, k);
    g.generateTexture(key, S, S);
    g.destroy();
  }
}
