// Khung icon (atlas icons_*) cho giao diện DOM: nạp một lần từ manifest, dùng chung cho <Icon> (ui) và nút cảm ứng (game).
import type { AssetManifest } from '@/assets/types';
import { ATLAS_RES } from '@/assets/atlasRes';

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

export function loadIconFrames(): Promise<void> {
  return (loading ??= (async () => {
    try {
      const m = (await (await fetch('assets/manifest.json')).json()) as AssetManifest;
      await Promise.all(
        m.atlases
          .filter((a) => (a.group ?? a.key).startsWith('icons_'))
          .map(async (a) => {
            const json = (await (await fetch(`assets/${a.json[scale]}`)).json()) as {
              frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
              meta: { size: { w: number; h: number } };
            };
            for (const [name, f] of Object.entries(json.frames)) {
              iconFrames.set(`${a.group ?? a.key}/${name}`, {
                url: `assets/${a.png[scale]}`,
                ...f.frame,
                sheetW: json.meta.size.w,
                sheetH: json.meta.size.h,
              });
            }
          }),
      );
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
