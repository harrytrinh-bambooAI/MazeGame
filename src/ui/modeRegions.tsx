// US-102 AC-102A-2-6 / K-260101-181: màn B chọn vùng theo mẫu CHON-CHE-DO-102 (lưới trái, hình to phải). Sảnh mở ở `lobbyModes.tsx`.
// Câu của vùng không in trên màn: nằm sau 🔊; chạm hình to (hoặc 🔇) thì mở màn phóng to có chữ. Người gọi giữ `value`, đưa danh sách vùng bé đã mở và hai nút dưới.
import { useEffect, useRef } from 'preact/hooks';
import { getContent, type ModeDef, type RegionDef } from '@/content';
import { lockAttrs } from './lockNote';
import { ModeZoom, regionLines, SayButton, sayLines, useZoom } from './modeHow';
import { ModePic, type ModePickerProps } from './modePicker';

/** Chữ ngắn dưới ô vùng (tên đầy đủ nằm ở `aria-label` và câu đọc). */
const SHORT: Record<string, string> = { forest: 'Rừng', crystal_mine: 'Mỏ', mist_swamp: 'Đầm Lầy', gear_citadel: 'Thành Cổ', sun_moon_castle: 'Lâu Đài', village: 'Làng' };

export { regionLines };

export function ModeRegions({
  regions,
  value,
  readAloud,
  onPick,
  footStart,
  footEnd,
  testid = 'region-',
  zoomMode,
  locks,
}: Pick<ModePickerProps, 'footStart' | 'footEnd'> & { regions: readonly RegionDef[]; value: string; readAloud: boolean; onPick: (r: RegionDef) => void; /** Đầu testid của ô vùng (sảnh giữ `lobby-region-`). */ testid?: string; /** Nhiệm vụ đội: màn phóng to của trò đội ở vùng đó thay cho 🌀. */ zoomMode?: ((r: RegionDef) => ModeDef) | undefined; /** US-103-PHAN-KHOA: vùng khoá → câu khi bấm; không chọn được. */ locks?: ReadonlyMap<string, string> | undefined }) {
  const { zoom, root, open, close } = useZoom<RegionDef>('[data-testid=region-zoom]');
  const stop = useRef(() => {});
  const say = (r: RegionDef) => {
    stop.current();
    stop.current = sayLines(regionLines(r));
  };
  useEffect(() => () => stop.current(), []);
  const shown = [...regions].sort((a, b) => (a.index || 99) - (b.index || 99)); // Làng (0) xuống cuối
  const usable = shown.filter((r) => !locks?.has(r.id));
  const picked = usable.find((r) => r.id === value) ?? usable[0];
  // Màn phóng to của trò chọn vùng (🌀): ba hình cách chơi + hình và câu của vùng.
  const free = getContent().modes.find((m) => m.region)!;
  const zoomIn = (r: RegionDef) => {
    stop.current();
    open(r);
  };
  return (
    <div class={`mp-board${zoom ? ' zoomed' : ''}`} ref={root}>
      <div class="mp">
        <div class="mp-reg">
          <div class="mp-rg" role="radiogroup" aria-label="Chọn bản đồ cho cả đội">
            {shown.map((r) => locks?.has(r.id) ? (
              <button key={r.id} type="button" data-nav role="radio" class="mp-card is-locked" data-testid={`${testid}${r.id}`} aria-label={`${r.name}, chưa mở`} aria-checked={false} {...lockAttrs(locks.get(r.id)!)}>
                <ModePic art={r.id} dir="regions" icon="🗺" />
                <span class="mp-lb">{SHORT[r.id] ?? r.name}</span>
                <i class="mp-badge lock">🔒</i>
              </button>
            ) : (
              <button
                key={r.id}
                type="button"
                data-nav
                role="radio"
                class={`mp-card${r === picked ? ' on' : ''}`}
                data-testid={`${testid}${r.id}`}
                aria-label={r.name}
                aria-checked={r === picked}
                onClick={() => {
                  onPick(r);
                  if (readAloud) say(r);
                  else stop.current();
                }}
              >
                <ModePic art={r.id} dir="regions" icon={r.id === 'village' ? '🏡' : '🗺'} />
                <span class="mp-lb">{SHORT[r.id] ?? r.name}</span>
                {r === picked && <i class="mp-badge">✓</i>}
              </button>
            ))}
          </div>
          {picked && (
            <div class="mp-big">
              <button type="button" data-nav class="mp-step mp-view" data-testid="region-zoom" aria-label="Xem to" onClick={() => zoomIn(picked)}>
                <ModePic art={picked.modeArt ?? picked.id} dir={picked.modeArt ? 'modes' : 'regions'} icon="🗺" />
              </button>
              <SayButton lines={regionLines(picked)} onSay={() => say(picked)} onMuted={() => zoomIn(picked)} />
            </div>
          )}
        </div>
        <div class="mp-foot">
          <div class="mp-side">{footStart}</div>
          <div class="mp-side end">{footEnd}</div>
        </div>
      </div>
      {zoom && <ModeZoom mode={zoomMode?.(zoom) ?? free} region={zoom} readAloud={readAloud} onClose={close} />}
    </div>
  );
}
