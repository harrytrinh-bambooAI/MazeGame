// US-090-3: chọn bộ trang trí map ở Căn cứ. 6 nút vùng 52 px, hàng ≤ 3 thẻ 140×120 (Gốc, Neon, rồi bộ riêng của vùng), bấm là đổi, không hộp xác nhận.
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { skinFlag, skinFailed, skinsOfRegion, skinUnlocked } from '@/domain/mapSkin';
import { bossLine } from '@/domain/lockLines';
import { useStore } from './hooks';
import { showLock } from './lockNote';
import { RegionBadge } from './regionBadge';

const REGION_ICON: Record<string, string> = { village: '🏠', forest: '🌲', crystal_mine: '💎', mist_swamp: '🍄', gear_citadel: '⚙️', sun_moon_castle: '🏰' };

export function MapSkinTab({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const view = app.service.view(app.store.get().charId ?? '');
  const [region, setRegion] = useState('forest');
  if (!view) return null;
  const c = view.character;
  const R = app.content.regions.find((r) => r.id === region)!;
  const skins = skinsOfRegion(app.content, region);
  const chosen = skins.find((s) => c.flags[skinFlag(region, s.id)] === true && skinUnlocked(s, c.flags))?.id ?? null;
  const pick = (skinId: string | null) => void app.cmd('mapskin.choose', { regionId: region, skinId });
  const cards = [{ id: 'orig', name: 'Gốc', icon: '✓', open: true, warn: false, how: '' }, ...skins.map((s) => ({ id: s.id, name: s.name, icon: s.icon, open: skinUnlocked(s, c.flags), warn: skinFailed(region, s.id), how: bossLine(app.content.regions.find((x) => `boss:${x.bossId}` === s.unlock?.flag)?.bossName ?? 'boss') }))];
  return (
    <div class="base-body single mapskin" data-testid="mapskin">
      <h3 class="ms-title">
        <span aria-hidden="true">🎨</span> Trang trí map
      </h3>
      <div class="ms-regions" role="tablist" aria-label="Vùng">
        {app.content.regions.map((r) => (
          <button key={r.id} class={`chip ms-region ${r.id === region ? 'selected' : ''}`} role="tab" aria-selected={r.id === region} aria-label={`Vùng ${r.name}`} data-nav data-testid={`mapskin-region-${r.id}`} onClick={() => setRegion(r.id)}>
            <RegionBadge region={r.id} icon={REGION_ICON[r.id] ?? '🗺️'} size={34} />
          </button>
        ))}
      </div>
      <div class="ms-cards" role="radiogroup" aria-label={`Bộ map vùng ${R.name}`}>
        {cards.map((k) => {
          const on = (chosen ?? 'orig') === k.id;
          return (
            <button
              key={k.id}
              class={`ms-card ${on ? 'selected' : ''} ${k.open ? '' : 'locked'}`}
              role="radio"
              aria-checked={on}
              aria-label={`Bộ map ${k.name}, vùng ${R.name}, ${on ? 'đang chọn' : k.open ? 'chọn' : 'chưa mở'}`}
              data-nav
              data-testid={`mapskin-card-${k.id}`}
              aria-disabled={!k.open}
              onClick={(e) => (k.open ? pick(k.id === 'orig' ? null : k.id) : showLock(k.how, e?.currentTarget))}
            >
              <span class="ms-ico" aria-hidden="true">{k.open ? k.icon : '🔒'}</span>
              <span class="ms-name">{k.name}</span>
              {on && <span class="ms-tick" aria-hidden="true">✓</span>}
              {k.warn && <span class="ms-warn" data-testid={`mapskin-warn-${k.id}`} aria-label="Không tải được hình">⚠</span>}
            </button>
          );
        })}
        {cards.length < 3 && <span class="ms-card ms-empty" aria-hidden="true">✨</span>}
      </div>
    </div>
  );
}
