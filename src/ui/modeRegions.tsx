// US-102 AC-102A-2-6 / K-260101-181: màn B chọn vùng theo mẫu CHON-CHE-DO-102 (lưới trái, hình to phải). Chưa nối vào sảnh (M3).
// Câu của vùng không in trên màn: nằm sau 🔊. Người gọi giữ `value`, đưa danh sách vùng bé đã mở và hai nút dưới.
import { useEffect, useRef } from 'preact/hooks';
import type { RegionDef } from '@/content';
import { SayButton, sayLines } from './modeHow';
import { ModePic, type ModePickerProps } from './modePicker';

/** Chữ ngắn dưới ô vùng (tên đầy đủ nằm ở `aria-label` và câu đọc). */
const SHORT: Record<string, string> = { forest: 'Rừng', crystal_mine: 'Mỏ', mist_swamp: 'Đầm Lầy', gear_citadel: 'Thành Cổ', sun_moon_castle: 'Lâu Đài', village: 'Làng' };

/** Tên vùng rồi câu vùng, mỗi câu một tệp giọng. Làng không có câu riêng: giữ câu cũ. */
export const regionLines = (r: RegionDef) => [r.name, r.modeLine ?? r.blurb];

export function ModeRegions({
  regions,
  value,
  readAloud,
  onPick,
  footStart,
  footEnd,
}: Pick<ModePickerProps, 'footStart' | 'footEnd'> & { regions: readonly RegionDef[]; value: string; readAloud: boolean; onPick: (r: RegionDef) => void }) {
  const stop = useRef(() => {});
  const say = (r: RegionDef) => {
    stop.current();
    stop.current = sayLines(regionLines(r));
  };
  useEffect(() => () => stop.current(), []);
  const shown = [...regions].sort((a, b) => (a.index || 99) - (b.index || 99)); // Làng (0) xuống cuối
  const picked = shown.find((r) => r.id === value) ?? shown[0];
  return (
    <div class="mp">
      <div class="mp-reg">
        <div class="mp-rg" role="radiogroup" aria-label="Chọn bản đồ cho cả đội">
          {shown.map((r) => (
            <button
              key={r.id}
              type="button"
              data-nav
              role="radio"
              class={`mp-card${r === picked ? ' on' : ''}`}
              data-testid={`region-${r.id}`}
              aria-label={r.name}
              aria-checked={r === picked}
              onClick={() => {
                onPick(r);
                if (readAloud) say(r);
                else stop.current();
              }}
            >
              <ModePic art={r.id} dir="regions" icon="🗺" />
              <span class="mp-lb">{SHORT[r.id] ?? r.name}</span>
              {r === picked && <i class="mp-badge">✓</i>}
            </button>
          ))}
        </div>
        {picked && (
          <div class="mp-big">
            <span class="mp-step">
              <ModePic art={picked.modeArt ?? picked.id} dir={picked.modeArt ? 'modes' : 'regions'} icon="🗺" />
            </span>
            <SayButton lines={regionLines(picked)} onSay={() => say(picked)} />
          </div>
        )}
      </div>
      <div class="mp-foot">
        <div class="mp-side">{footStart}</div>
        <div class="mp-side end">{footEnd}</div>
      </div>
    </div>
  );
}
