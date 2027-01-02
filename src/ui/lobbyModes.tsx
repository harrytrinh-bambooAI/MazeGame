// US-102 / K-260101-84 M3: phần chọn trò trong phòng. Đội trưởng: hai nút ảnh ở thanh dưới mở màn A (trò) / màn B (vùng);
// khách: thẻ 👑 của đội trưởng, chạm thì phóng to (màn C). Chỉ vẽ; lựa chọn do `lobby.tsx` giữ và gửi.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ModeDef, RegionDef } from '@/content';
import { appModes } from '@/party/modes';
import { VILLAGE_REGION } from '@/net/protocol';
import { ModeBoard, ModeZoom, regionLines, sayLines } from './modeHow';
import { ModePic } from './modePicker';
import { ModeRegions } from './modeRegions';
import './lobbyModes.css';

export type Panel = 'mode' | 'place' | 'zoom' | null;

/** Nhãn số bé không hứa quá trần phòng thật. */
export const capModes = (modes: readonly ModeDef[], cap: number): ModeDef[] => modes.map((m) => ({ ...m, min: Math.min(m.min, cap), max: Math.min(m.max, cap) }));

const regionPic = (r: RegionDef | undefined, id: string | undefined) =>
  r && r.id !== VILLAGE_REGION ? <ModePic art={r.id} dir="regions" icon="🗺" /> : <span class="lm-emoji" aria-hidden="true">{id === VILLAGE_REGION ? '🏡' : '🗺'}</span>;

/** Nút ảnh trò đang chọn của đội trưởng. `mode` vắng = trò máy này chưa biết (🔄). */
export function PickButton({ mode, locked, onClick }: { mode: ModeDef | undefined; locked: boolean; onClick: () => void }) {
  return (
    <button data-nav type="button" class="lb-btn lm-pick" data-testid="lobby-pick" data-mode={mode?.id ?? ''} disabled={locked} aria-label={`Đổi cách chơi: ${mode?.name ?? 'cần cập nhật'}`} onClick={onClick}>
      {mode ? (
        <>
          <ModePic art={mode.card} icon={mode.icon} />
          <span>
            {mode.icon} {mode.name}
          </span>
        </>
      ) : (
        <span class="lm-emoji">🔄</span>
      )}
      {locked && <i class="lb-tick">🔒</i>}
    </button>
  );
}

export function PlaceButton({ region, locked, onClick }: { region: RegionDef | undefined; locked: boolean; onClick: () => void }) {
  return (
    <button data-nav type="button" class="lb-btn lm-pick lm-place" data-testid="lobby-place" data-region={region?.id ?? ''} disabled={locked} style={{ borderColor: region?.gateColor }} aria-label={`Đổi nơi chơi: ${region?.name ?? ''}`} title={region?.name} onClick={onClick}>
      {regionPic(region, region?.id)}
      <i class="lb-tick">{locked ? '🔒' : '✓'}</i>
    </button>
  );
}

/** Thẻ của khách. `mode` undefined = chưa nhận lựa chọn (⏳, không đoán); null = mã máy này chưa biết (🔄). */
export function FollowBar({ mode, story, stage, region, regionId, onZoom, onNope, onUnknown, children }: { mode: ModeDef | null | undefined; story: boolean; stage: { no: number; total: number } | null; region: RegionDef | undefined; regionId: string | undefined; onZoom: () => void; onNope: () => void; onUnknown: () => void; children?: ComponentChildren }) {
  const noMap = !!mode?.keep; // trò giữ không chọn vùng: khách không thấy ảnh vùng (AC-102A-3-5)
  const where = stage ? ` ${stage.no}/${stage.total}` : region && !noMap ? `, ${region.name}` : '';
  return (
    <>
      <button
        data-nav
        type="button"
        class="lb-btn lm-pick lb-follow"
        data-testid="lobby-follow"
        data-region={mode === undefined ? '' : (regionId ?? '')}
        data-mode={mode === undefined ? '' : story ? 's' : 'f'}
        data-pick={mode === undefined ? '' : (mode?.id ?? '?')}
        data-stage={stage ? `${stage.no}/${stage.total}` : ''}
        aria-label={mode === undefined ? 'Chờ đội trưởng' : mode ? `Theo đội trưởng: ${mode.name}${where}` : 'Cách chơi mới'}
        onClick={() => (mode ? onZoom() : mode === null ? onUnknown() : onNope())}
      >
        {mode ? (
          <>
            <ModePic art={mode.card} icon={mode.icon} />
            <span>
              👑 {mode.icon} {mode.name} {stage && <b data-testid="lobby-follow-stage">{stage.no}/{stage.total}</b>}
            </span>
          </>
        ) : (
          <span class="lm-emoji">{mode === null ? '🔄' : '⏳'}</span>
        )}
      </button>
      <span class="lm-mid">
        {mode && !noMap && regionId && (
          <button data-nav type="button" class="lb-btn lm-pick lm-place" data-testid="follow-region" style={{ borderColor: region?.gateColor }} aria-label={region?.name ?? regionId} onClick={onNope}>
            {regionPic(region, regionId)}
          </button>
        )}
        {mode && children}
      </span>
      <button data-nav type="button" class="lb-btn icon lm-lock" data-testid="follow-lock" aria-label="Chờ đội trưởng chọn" onClick={onNope}>
        🔒
      </button>
    </>
  );
}

export interface RoomPanelProps {
  panel: Exclude<Panel, null>;
  setPanel: (p: Panel) => void;
  modes: readonly ModeDef[];
  on: Parameters<typeof appModes>[1];
  modeId: string;
  onMode: (id: string) => void;
  regions: readonly RegionDef[];
  region: string;
  onRegion: (id: string) => void;
  lead: ModeDef | null;
  readAloud: boolean;
  /** Số bé đang trong phòng. */
  party: number;
  /** US-103-PHAN-KHOA: trò chưa mở (thẻ khoá ở màn A) và vùng khoá → câu khi bấm (màn B). */
  soon?: readonly (ModeDef & { lockLine?: string })[] | undefined;
  locks?: ReadonlyMap<string, string> | undefined;
  /** Nhiệm vụ đội đang chọn (`modeId` = coop): chỉ các vùng này, màn phóng to theo nhiệm vụ của vùng. */
  coopPlaces?: readonly RegionDef[] | undefined;
  coopZoom?: ((r: RegionDef) => ModeDef) | undefined;
}

/** Màn A / B trong phòng giữ lựa chọn nháp: ✔ mới áp, ✖ / Esc / ⬅ giữ cái cũ. */
export function RoomPanel({ panel, setPanel, modes, on, modeId, onMode, regions, region, onRegion, lead, readAloud, party, coopPlaces, coopZoom, soon, locks }: RoomPanelProps) {
  const [mode, setMode] = useState(modeId);
  const [place, setPlace] = useState(region);
  const at = regions.find((r) => r.id === place) ?? regions[0];
  const close = () => setPanel(null);
  // Mở màn chọn vùng: đọc luôn vùng đang chọn (AC-102A-2-7); đóng hoặc chạm vùng khác thì dừng.
  const stop = useRef(() => {});
  useEffect(() => {
    if (panel === 'place' && readAloud && at) stop.current = sayLines(regionLines(at));
    return () => stop.current();
  }, [panel]);
  let body;
  if (panel === 'zoom') {
    body = lead && <ModeZoom mode={modes.find((m) => m.id === lead.id) ?? lead} region={regions.find((r) => r.id === region) ?? at} readAloud={readAloud} onClose={close} />;
  } else if (panel === 'place') {
    body = (
      <ModeRegions
        testid="lobby-region-"
        regions={coopPlaces ?? regions}
        zoomMode={coopPlaces ? coopZoom : undefined}
        locks={locks}
        value={place}
        readAloud={readAloud}
        onPick={(r) => (stop.current(), setPlace(r.id))}
        footStart={
          <button type="button" data-nav class="lb-btn" data-testid="region-back" aria-label="Về chọn trò" onClick={() => setPanel('mode')}>
            ⬅ {coopPlaces ? modes.find((m) => m.id === modeId)?.icon : '🌀'}
          </button>
        }
        footEnd={
          <button type="button" data-nav data-autofocus class="lb-btn primary" data-testid="region-ok" onClick={() => (at && onRegion(at.id), close())}>
            ✔ Chơi ở đây
          </button>
        }
      />
    );
  } else {
    const open = appModes(modes, on);
    body = (
      <ModeBoard
        modes={modes}
        on={on}
        soon={soon}
        value={mode}
        party={party}
        onPick={(m) => setMode(m.id)}
        readAloud={readAloud}
        region={at}
        footStart={
          <button type="button" data-nav class="lb-btn icon" data-testid="mode-cancel" aria-label="Hủy" onClick={close}>
            ✖
          </button>
        }
        footEnd={
          <button type="button" data-nav data-autofocus class="lb-btn primary" data-testid="mode-ok" aria-label="Xong" onClick={() => (onMode(open.find((m) => m.id === mode)?.id ?? 'free'), close())}>
            ✔
          </button>
        }
      />
    );
  }
  return (
    <div class="lb-panel" data-testid="lobby-panel" data-panel={panel}>
      {body}
    </div>
  );
}
