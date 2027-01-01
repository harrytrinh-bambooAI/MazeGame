// Khung icon (atlas icons_*) cho giao diện DOM: nạp một lần từ manifest, dùng chung cho <Icon> (ui) và nút cảm ứng (game).
import type { AssetManifest } from '@/assets/types';
import { ATLAS_RES } from '@/assets/atlasRes';
import { ensurePair, PAIR_PORTRAITS, pairUrl, withPairs } from '@/assets/pairs';

export interface IconFrame {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sheetW: number;
  sheetH: number;
}

const scale = ATLAS_RES; // cùng luật với atlas Phaser (IN-53)
export const iconFrames = new Map<string, IconFrame>();
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function onIconsLoaded(l: () => void): () => void {
  listeners.add(l);
  return () => void listeners.delete(l);
}

/** Tờ hình của game cần vẽ trong DOM (hình trong ván «Giữ Cổng»): nạp thêm theo nhóm, tra chung `nhóm/khung`. */
export async function loadAtlasFrames(groups: readonly string[]): Promise<void> {
  try {
    const m = (await (await fetch('assets/manifest.json')).json()) as AssetManifest;
    await addSheets(m.atlases.filter((a) => groups.includes(a.group ?? a.key)), (rel) => `assets/${rel}`);
    for (const l of listeners) l();
  } catch (e) {
    console.warn('Không tải được hình', e);
  }
}

/** Đọc khung của các trang vào `iconFrames`; `as` = tên nhóm dùng khi tra (mặc định tên của trang). */
async function addSheets(atlases: AssetManifest['atlases'], url: (rel: string) => string, as?: string) {
  await Promise.all(
    atlases.map(async (a) => {
      const json = (await (await fetch(url(a.json[scale]))).json()) as {
        frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
        meta: { size: { w: number; h: number } };
      };
      for (const [name, f] of Object.entries(json.frames)) {
        iconFrames.set(`${as ?? a.group ?? a.key}/${name}`, { url: url(a.png[scale]), ...f.frame, sheetW: json.meta.size.w, sheetH: json.meta.size.h });
      }
    }),
  );
}

let pairFaces: Promise<void> | null = null;

/** Chân dung cặp "bé + nghề khác" nằm ở tờ riêng: tải khi có nơi cần vẽ, tra chung tên `icons_portraits/…`. Hỏng thì lần sau thử lại. */
export function loadPairPortraits(): Promise<void> {
  return (pairFaces ??= (async () => {
    try {
      if (!(await ensurePair(PAIR_PORTRAITS))) {
        pairFaces = null;
        return;
      }
      const m = withPairs({ version: 1, atlases: [], clips: [], bundles: {} } as unknown as AssetManifest);
      await addSheets(m.atlases.filter((a) => (a.group ?? a.key) === PAIR_PORTRAITS), pairUrl, 'icons_portraits');
      for (const l of listeners) l();
    } catch (e) {
      pairFaces = null;
      console.warn('Không tải được chân dung', e);
    }
  })());
}

export function loadIconFrames(): Promise<void> {
  return (loading ??= (async () => {
    try {
      const m = (await (await fetch('assets/manifest.json')).json()) as AssetManifest;
      await addSheets(m.atlases.filter((a) => (a.group ?? a.key).startsWith('icons_')), (rel) => `assets/${rel}`);
    } catch (e) {
      console.warn('Không tải được icon', e);
    }
    for (const l of listeners) l();
  })());
}

export function iconStyle(f: IconFrame, size: number) {
  const k = size / Math.max(f.w, f.h);
  // K-893: khung không vuông để hở hai mép ô → xén, không thì lộ vệt của hình kề bên trong atlas.
  const cut = (side: number) => `${((size - side * k) / 2 / size) * 100}%`;
  return {
    clipPath: `inset(${cut(f.h)} ${cut(f.w)})`,
    backgroundImage: `url(${f.url})`,
    backgroundPosition: `${-f.x * k + (size - f.w * k) / 2}px ${-f.y * k + (size - f.h * k) / 2}px`,
    backgroundSize: `${f.sheetW * k}px ${f.sheetH * k}px`,
  };
}

/** Phần tử `.icon` thuần DOM (không preact) cho nút cảm ứng; tự điền ảnh khi atlas tải xong. */
export function domIcon(atlas: string, frame: string, size: number): HTMLSpanElement {
  const el = document.createElement('span');
  el.className = 'icon ph';
  el.style.width = el.style.height = `${size}px`;
  const apply = () => {
    const f = iconFrames.get(`${atlas}/${frame}`);
    if (!f) return false;
    el.className = 'icon';
    Object.assign(el.style, iconStyle(f, size));
    return true;
  };
  if (!apply()) {
    const off = onIconsLoaded(() => (apply(), off()));
    void loadIconFrames();
  }
  return el;
}
