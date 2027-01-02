// S98-03 / US-098: màn bản đồ to 3 cột (trái quái · giữa bản đồ · phải nhiệm vụ). Thay lớp phủ Phaser cũ.
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { mapFull, type MapLive } from '@/app/mapFullApi';
import { controlMode, padActive } from '@/app/touch';
import type { App } from '@/app/App';
import { APP_VERSION } from '@/app/version';
import { mapCell, mapTier } from '@/domain/mapLayout';
import { useKeyboardNav, useStore } from './hooks';
import { Icon } from './icons';
import { InfoColumn, QuestColumn } from './mapColumns';
import { ReloadButton } from './reloadButton';
import './mapFull.css';

/** Đọc ván mỗi 400 ms (AC-098M-3-9: khớp dữ liệu mới trong ≤ 1 s); chỉ vẽ lại khi có gì đổi. */
function useMapLive(): MapLive | null {
  const [live, setLive] = useState(() => mapFull.read());
  useEffect(() => {
    let last = '';
    const tick = () => {
      const v = mapFull.read();
      const sig = v ? JSON.stringify({ ...v, pixels: 0 }) : '';
      if (sig === last) return;
      last = sig;
      setLive(v);
    };
    tick();
    const off = mapFull.subscribe(tick);
    const t = setInterval(tick, 400);
    return () => {
      off();
      clearInterval(t);
    };
  }, []);
  return live;
}

/** Bản đồ: ô đã khám phá (điểm ảnh bản đồ nhỏ) + chấm bé, người bán, vòng gợi ý. */
function MapCanvas({ live, cell }: { live: MapLive; cell: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = cv.current?.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(live.gw, live.gh);
    img.data.set(live.pixels);
    ctx.putImageData(img, 0, 0);
  }, [live.version, live.gw, live.gh]);
  const at = (p: { x: number; y: number }, size: number) => ({ left: `${p.x * cell - size / 2}px`, top: `${p.y * cell - size / 2}px`, width: `${size}px`, height: `${size}px` });
  const npc = Math.max(18, cell * 2.2);
  const mate = Math.max(18, cell * 2);
  return (
    <div class="mf-map" data-testid="map-canvas" data-cell={cell} data-drawn={live.version}>
      <canvas ref={cv} width={live.gw} height={live.gh} aria-label="Bản đồ màn này" role="img" style={{ width: `${live.gw * cell}px`, height: `${live.gh * cell}px` }} />
      {live.npcs.map((n, i) => (
        <span class="mf-npc" key={i} style={at(n, npc)}>
          <Icon atlas="icons_ui" frame={n.frame} size={npc} />
        </span>
      ))}
      {live.mates.map((m, i) => (
        <span class="mf-mate" key={i} data-testid="map-mate" style={{ ...at(m, mate), background: m.color }}>
          {m.frame && <Icon atlas="icons_portraits" frame={m.frame} size={mate - 4} />}
          {m.n && <b class="mf-no">{m.n}</b>}
        </span>
      ))}
      {live.goal && <span class="mf-goal" data-testid="map-goal" style={at(live.goal, cell * 2.8)} />}
      <span class="mf-dot" data-testid="map-hero" style={at(live.hero, Math.max(10, cell * 1.3))} />
    </div>
  );
}

export function MapScreen({ app, onClose, bar, autoClose }: { app: App; onClose: () => void; bar?: ComponentChildren; autoClose: boolean }) {
  const live = useMapLive();
  const parentOpen = useStore(app.store, (s) => s.parentOpen);
  const unsaved = useStore(app.store, (s) => s.unsaved);
  const ref = useKeyboardNav(parentOpen ? undefined : onClose);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e!.contentRect.width, h: e!.contentRect.height }));
    ro.observe(el);
    if (padActive()) document.documentElement.dataset['padNav'] = '1'; // AC-098M-5-9: mở bằng tay cầm thấy ngay viền sáng
    return () => ro.disconnect();
  }, []);
  const tier = mapTier(window.innerWidth, window.innerHeight);
  const cell = live && box.w ? mapCell({ w: box.w, h: box.h, gw: live.gw, gh: live.gh, dpr: window.devicePixelRatio, tier, bar: !!bar }) : 0;
  // AC-098M-1-7: chuột bấm nền tối ngoài ba cột thì đóng; cảm ứng chỉ đóng bằng ✕.
  const backdrop = (e: MouseEvent) => {
    if (autoClose && e.target === e.currentTarget && controlMode(app.store.get().settings.touchControls) !== 'touch') onClose();
  };
  return (
    <div class={`mf mf-${tier.id}${bar ? ' has-bar' : ''}`} ref={ref} role="dialog" aria-label="Bản đồ" data-testid="map-full" onClick={backdrop}>
      {bar}
      <section class="mf-col mf-info" role="region" aria-label="Thông tin map" data-testid="map-info">
        {live && <InfoColumn app={app} data={live.data} tier={tier.id} />}
      </section>
      <div class="mf-center" onClick={backdrop}>{live && cell > 0 && <MapCanvas live={live} cell={cell} />}</div>
      <section class="mf-col mf-quests" role="region" aria-label="Nhiệm vụ" data-testid="map-quests">
        <div class="mf-head">
          {!live?.data.hold && <h3>Nhiệm vụ</h3>}
          {!bar && unsaved && <ReloadButton app={app} class="upd-chip mf-unsaved" testId="update-chip" />}
          {bar ? (
            <small class="mf-ver" data-testid="pause-version">v{APP_VERSION}</small>
          ) : (
            <button type="button" class="mf-x" data-nav data-autofocus data-pad-map data-testid="map-close" aria-label="Đóng bản đồ" onClick={onClose}>
              <span aria-hidden="true">✖</span>
            </button>
          )}
        </div>
        {live && <QuestColumn data={live.data} tier={tier.id} />}
      </section>
    </div>
  );
}

/** Mở bằng M / R2 / bản đồ nhỏ (HUD gọi `mapFull.show`). */
export function MapFullHost({ app }: { app: App }) {
  const [open, setOpen] = useState(mapFull.isOpen());
  useEffect(() => mapFull.subscribe(() => setOpen(mapFull.isOpen())), []);
  return open ? <MapScreen app={app} onClose={mapFull.close} autoClose /> : null;
}
