// Icon trong giao diện DOM lấy thẳng từ atlas của game (manifest) — không nhân đôi ảnh.
import { useEffect, useState } from 'preact/hooks';
import type { AssetManifest } from '@/assets/types';
import type { Content, RarityId } from '@/content';
import type { ItemRecord } from '@/domain/records';

interface Frame {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sheetW: number;
  sheetH: number;
}

const scale = (window.devicePixelRatio ?? 1) >= 1.5 ? '2' : '1';
const frames = new Map<string, Frame>();
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function load(): Promise<void> {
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
              frames.set(`${a.group ?? a.key}/${name}`, {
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

export function Icon({ atlas, frame, size = 40, title }: { atlas: string; frame: string; size?: number; title?: string }) {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    void load();
    return () => void listeners.delete(l);
  }, []);
  const f = frames.get(`${atlas}/${frame}`);
  const px = `${size}px`;
  if (!f) return <span class="icon ph" style={{ width: px, height: px }} title={title} />;
  const k = size / Math.max(f.w, f.h);
  return (
    <span
      class="icon"
      title={title}
      style={{
        width: px,
        height: px,
        backgroundImage: `url(${f.url})`,
        backgroundPosition: `${-f.x * k + (size - f.w * k) / 2}px ${-f.y * k + (size - f.h * k) / 2}px`,
        backgroundSize: `${f.sheetW * k}px ${f.sheetH * k}px`,
      }}
    />
  );
}

export function itemIconFrame(content: Content, item: Pick<ItemRecord, 'templateId' | 'slot'>): string {
  const t = content.itemTemplates.get(item.templateId);
  return t?.icon ?? t?.weaponType ?? item.slot;
}

const CONSUMABLE_ICON: Record<string, string> = { hp_potion: 'potion_hp', mana_potion: 'potion_mana' };

export function stackIconFrame(content: Content, key: string): string {
  const [kind, id = ''] = key.split(':');
  if (kind === 'use') return CONSUMABLE_ICON[id] ?? id;
  if (kind === 'mat') {
    const m = content.materials.get(id);
    return m ? `mat_${m.regionId}_${m.kind}` : 'mat_forest_shard';
  }
  if (kind === 'rune') return `rune_${id}`;
  if (kind === 'book') return 'skill_book';
  if (kind === 'page') return 'book_page';
  return 'recipe_scroll';
}

export function RarityBadge({ content, rarity }: { content: Content; rarity: RarityId }) {
  const r = content.rarityById.get(rarity)!;
  return (
    <span class="rarity" style={{ color: r.color }}>
      <Icon atlas="icons_core" frame={`rarity_${rarity}`} size={16} />
      {r.name}
    </span>
  );
}

/** Icon "Chơi cùng" (DES-BAG-01 §3.1): 3 bé anh hùng cạnh nhau + sóng Wi-Fi. `portrait` = bản chân dung 256 (sảnh), mặc định glyph 96. */
export function CoopIcon({ size = 32, portrait = false }: { size?: number; portrait?: boolean }) {
  return <img class="coop-icon" src={portrait ? 'icons/icon-choi-cung-256.png' : 'icons/icon-choi-cung-96.png'} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}
