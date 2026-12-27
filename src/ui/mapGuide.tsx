// Cẩm nang đi map (K-251227-191): lớp phủ hai tab (🗺️ Map · 👾 Quái) mở từ menu Tạm dừng; số lấy từ ảnh chụp world (app.mapGuide).
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { speedBand, type GuideFoe, type MapGuide } from '@/domain/mapGuide';
import { AtlasSprite } from './atlasSprite';
import { CloseX } from './closeX';
import { useKeyboardNav } from './hooks';
import { mapBadge } from './mapBadge';
import './mapGuide.css';

const ROLE_ICON: Record<string, string> = { melee: '⚔️', ranged: '🏹', shield: '🛡️', support: '💚', elite: '👑', boss: '💀' };
const ROLE_TEXT: Record<string, string> = { melee: 'Cận chiến', ranged: 'Bắn xa', shield: 'Giáp', support: 'Hỗ trợ', elite: 'Tinh anh', boss: 'Boss' };
const PHASE_ICON: Record<string, string> = { day: '☀️', dawn: '🌅', dusk: '🌇', night: '🌙' };
const SPEED_TXT = { slow: '🐢 Chậm', mid: '🚶 Vừa', fast: '🐇 Nhanh' } as const;
const IDLE = ['idle_down'];
const fmt = (n: number) => n.toLocaleString('vi-VN');
const secs = (ms: number) => `${Math.round(ms / 1000)}s`;

function MapTab({ g }: { g: MapGuide }) {
  const badge = mapBadge({ index: g.regionIndex, levelRange: g.levelRange });
  return (
    <div class="mg-map" data-testid="guide-map">
      <h3 data-testid="guide-map-name">🗺️ {g.regionName || 'Làng'}</h3>
      {badge && <div class="mg-sub" data-testid="guide-map-badge">{badge}</div>}
      <div class="mg-stats">
        <span data-testid="guide-map-level">⭐ Cấp quái <b>{g.level}</b></span>
        <span data-testid="guide-map-total">👾 <b>{g.total}</b></span>
        <span data-testid="guide-map-elite">👑 <b>{g.elites}</b></span>
        <span data-testid="guide-map-boss">💀 <b>{g.bosses}</b></span>
        {g.partyN > 1 && <span data-testid="guide-map-party">👥 <b>{g.partyN}</b></span>}
      </div>
      <div class="mg-goal" data-testid="guide-map-goal">🏁 {g.objective}</div>
      {g.hasDayNight && (
        <div class="mg-sub" data-testid="guide-map-clock">
          {PHASE_ICON[g.phase]} ☀️ {secs(g.dayMs)} · 🌙 {secs(g.nightMs)}
        </div>
      )}
    </div>
  );
}

function FoeTab({ g }: { g: MapGuide }) {
  const [sel, setSel] = useState(0);
  const f: GuideFoe | undefined = g.foes[Math.min(sel, g.foes.length - 1)];
  if (!f) return <div class="mg-empty" data-testid="guide-empty">Không có quái ở đây 🌿</div>;
  return (
    <div class="mg-foes" data-testid="guide-foes">
      <div class="mg-thumbs" role="tablist">
        {g.foes.map((x, i) => (
          <button key={x.key} class={`btn mg-thumb ${i === sel ? 'sel' : ''} ${x.kind}`} data-nav role="tab" aria-selected={i === sel} aria-label={x.name} data-testid={`guide-foe-${x.key}`} onClick={() => setSel(i)}>
            <AtlasSprite group={x.atlas} names={IDLE} size={44} fps={5} />
            <span class="mg-n" aria-hidden="true">{x.count > 1 ? `×${x.count}` : ''}</span>
          </button>
        ))}
      </div>
      <div class="mg-detail" data-testid="guide-detail" data-foe={f.key}>
        <div class="mg-id">
          <AtlasSprite group={f.atlas} names={IDLE} size={72} fps={5} />
          <div>
            <div class="mg-name" data-testid="guide-name">{f.name}</div>
            <div class="mg-tags">
              <span>{ROLE_ICON[f.role]} {ROLE_TEXT[f.role]}</span>
              {f.kind === 'elite' && <span>👑 {ROLE_TEXT.elite}</span>}
              <span>×{f.count}</span>
            </div>
          </div>
        </div>
        <div class="mg-nums">
          <span data-testid="guide-lv">⭐ <b>{f.level}</b></span>
          <span data-testid="guide-hp">❤️ <b>{fmt(f.hp)}</b></span>
          <span data-testid="guide-atk">⚔️ <b>{fmt(f.atk)}</b></span>
          <span data-testid="guide-def">🛡️ <b>{fmt(f.def)}</b></span>
          {f.kind !== 'boss' && <span data-testid="guide-spd" data-band={speedBand(f.speed)}><b>{SPEED_TXT[speedBand(f.speed)]}</b> <small>{f.speed}</small></span>}
          <span data-testid="guide-power">⚡ <b>{fmt(f.power)}</b></span>
        </div>
        <div class="mg-text">
          {f.moves.map((m) => (
            <div key={m.name} data-testid="guide-move">✨ <b>{m.name}</b> · {m.line}</div>
          ))}
          <div class="mg-tip" data-testid="guide-tip">💡 {f.tip}</div>
        </div>
      </div>
    </div>
  );
}

export function MapGuideOverlay({ app, onClose }: { app: App; onClose: () => void }) {
  const [tab, setTab] = useState<'map' | 'foe'>('map');
  const ref = useKeyboardNav(onClose);
  const g = app.mapGuide;
  return (
    <div class="overlay center dim mg-overlay" ref={ref} data-testid="map-guide">
      <div class="panel mg-panel">
        <CloseX onClose={onClose} label="Đóng cẩm nang" testid="guide-close" />
        <div class="mg-tabs" role="tablist">
          <button class={`btn ${tab === 'map' ? 'primary' : 'ghost'}`} data-nav role="tab" aria-selected={tab === 'map'} aria-label="Map" data-testid="guide-tab-map" onClick={() => setTab('map')}>🗺️ Map</button>
          <button class={`btn ${tab === 'foe' ? 'primary' : 'ghost'}`} data-nav role="tab" aria-selected={tab === 'foe'} aria-label="Quái" data-testid="guide-tab-foe" onClick={() => setTab('foe')}>👾 Quái</button>
        </div>
        {g ? tab === 'map' ? <MapTab g={g} /> : <FoeTab g={g} /> : <div class="mg-empty">…</div>}
      </div>
    </div>
  );
}
