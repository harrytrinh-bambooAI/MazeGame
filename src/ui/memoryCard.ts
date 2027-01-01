// Thẻ kỷ niệm 📸: vẽ một ảnh tĩnh PNG bằng canvas (nhân vật + boss + 3 đom đóm + tên + ngày). Hoàn toàn cục bộ, không mạng.
import { portraitFrame } from '@/domain/character/look';
import { baseAtlas, ensurePair, PAIR_PORTRAITS, pairUrl, withPairs } from '@/assets/pairs';
import type { AssetManifest } from '@/assets/types';

export interface MemoryCardInput {
  name: string;
  classId: string;
  gender: string;
  /** Khung chân dung (`portraitFrame`); vắng = theo nghề + giới. */
  portrait?: string;
  bossName: string;
  bossEmoji: string;
  /** Mỗi mục tiêu đạt (true) = một đom đóm sáng. */
  fireflies: boolean[];
  color: string;
  date: Date;
}

export const BOSS_EMOJI: Record<string, string> = { moss_bear: '🐻', crystal_crab: '🦀', giant_mushroom: '🍄', mech_knight: '🤖', eclipse_dragon: '🐲' };
export const CARD_W = 1200;
export const CARD_H = 675;

export const memoryFileName = (name: string, date: Date) => {
  const safe = name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') || 'anh-hung';
  return `ky-niem-${safe}-${date.toISOString().slice(0, 10)}.png`;
};

async function loadPortrait(name: string): Promise<{ img: HTMLImageElement; x: number; y: number; w: number; h: number } | null> {
  try {
    const m = (await (await fetch('assets/manifest.json')).json()) as AssetManifest;
    const frames = async (a: AssetManifest['atlases'][number], url: (rel: string) => string) => {
      const json = (await (await fetch(url(a.json['2']))).json()) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
      return { png: url(a.png['2']), frames: json.frames };
    };
    // Bé đổi nghề: khung nằm ở tờ chân dung cặp; không tải được thì khung nghề.
    const pair = name !== baseAtlas(name) && (await ensurePair(PAIR_PORTRAITS)) ? withPairs(m).atlases.find((x) => (x.group ?? x.key) === PAIR_PORTRAITS) : undefined;
    let sheet = pair && (await frames(pair, pairUrl));
    let f = sheet?.frames[name]?.frame;
    if (!f) {
      const a = m.atlases.find((x) => (x.group ?? x.key) === 'icons_portraits');
      if (!a) return null;
      sheet = await frames(a, (rel) => `assets/${rel}`);
      f = (sheet.frames[name] ?? sheet.frames[baseAtlas(name)])?.frame;
    }
    if (!f) return null;
    const img = new Image();
    img.src = sheet!.png;
    await img.decode();
    return { img, ...f };
  } catch {
    return null;
  }
}

function firefly(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lit: boolean) {
  ctx.save();
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, 'rgba(214,255,90,0.9)');
    g.addColorStop(1, 'rgba(214,255,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#f4ff7a' : '#3a3f70';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#2b3a10' : '#1c2045';
  ctx.beginPath();
  ctx.arc(x - r * 0.9, y - r * 0.2, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export async function renderMemoryCard(c: MemoryCardInput): Promise<HTMLCanvasElement> {
  const cv = document.createElement('canvas');
  cv.width = CARD_W;
  cv.height = CARD_H;
  const ctx = cv.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, '#2a2f66');
  bg.addColorStop(1, '#14122b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  // sao nhỏ
  ctx.fillStyle = '#ffffff55';
  for (let i = 0; i < 40; i++) ctx.fillRect((i * 389) % CARD_W, (i * 211) % CARD_H, 3, 3);
  ctx.lineWidth = 14;
  ctx.strokeStyle = c.color;
  ctx.strokeRect(20, 20, CARD_W - 40, CARD_H - 40);

  // nhân vật (trái)
  const p = await loadPortrait(c.portrait ?? portraitFrame(c.classId, c.gender));
  ctx.fillStyle = '#ffffff14';
  ctx.beginPath();
  ctx.arc(300, 300, 190, 0, Math.PI * 2);
  ctx.fill();
  if (p) {
    const k = 330 / Math.max(p.w, p.h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(p.img, p.x, p.y, p.w, p.h, 300 - (p.w * k) / 2, 300 - (p.h * k) / 2, p.w * k, p.h * k);
  }
  // boss (phải)
  ctx.font = '230px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(c.bossEmoji, 900, 300);
  ctx.font = '90px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.fillText('✨', 700, 300);
  // 3 đom đóm
  c.fireflies.slice(0, 3).forEach((on, i) => firefly(ctx, 510 + i * 90, 560, 24, on));
  // chữ
  ctx.fillStyle = '#f4f1e8';
  ctx.font = '800 64px "Baloo 2", "Trebuchet MS", sans-serif';
  ctx.fillText(c.name, CARD_W / 2, 90);
  ctx.font = '700 40px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillStyle = '#ffc857';
  ctx.fillText(`Thanh tẩy ${c.bossName}!`, CARD_W / 2, 505);
  ctx.fillStyle = '#c9c6e0';
  ctx.font = '600 30px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(c.date.toLocaleDateString('vi-VN'), CARD_W - 60, CARD_H - 50);
  ctx.textAlign = 'left';
  ctx.fillText('Mê Cung Ánh Sáng', 60, CARD_H - 50);
  return cv;
}

export const canvasToBlob = (cv: HTMLCanvasElement) => new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'));

/** Chia sẻ bằng Web Share (có file) nếu máy hỗ trợ, không thì tải xuống. Trả 'shared' | 'downloaded' | 'cancelled'. */
export async function shareOrSave(blob: Blob, fileName: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([blob], fileName, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'Mê Cung Ánh Sáng' });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
