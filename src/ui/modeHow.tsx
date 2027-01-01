// US-102 / K-260101-84 M2: ba hình cách chơi, nút 🔊, màn phóng to. `ModeBoard` = bảng thẻ (M1) + phần này, dùng cho màn A.
// Giọng chỉ gọi `speech.speak` / `stop` có sẵn: không có tệp giọng hay giọng máy thì speak trả false, không treo.
import { useEffect, useRef, useState } from 'preact/hooks';
import { speech, type Speech } from '@/app/speech';
import type { ModeDef, RegionDef } from '@/content';
import { appModes } from '@/party/modes';
import { useKeyboardNav } from './hooks';
import { ModePic, ModePicker, pickedMode, seatText, type ModePickerProps } from './modePicker';

/** Đọc lần lượt từng câu (mỗi câu có tệp giọng riêng). Chỗ khác đọc chen vào hoặc gọi hàm trả về thì thôi, không chồng tiếng. */
export function sayLines(lines: string[], sp: Speech = speech): () => void {
  let dead = false;
  let off = () => {};
  const next = (i: number) => {
    const line = lines[i];
    if (dead || line === undefined) return;
    if (!sp.speak(line)) return next(i + 1);
    if (i === lines.length - 1) return;
    off = sp.onChange(() => {
      if (sp.speaking && sp.text === line) return;
      off();
      // Chờ một nhịp: speak() của chỗ khác gọi stop() trước rồi mới nói câu của nó.
      queueMicrotask(() => {
        if (!sp.speaking && !(typeof document !== 'undefined' && document.hidden)) next(i + 1);
      });
    });
  };
  next(0);
  return () => {
    dead = true;
    off();
    if (lines.includes(sp.text)) sp.stop();
  };
}

/** Nút 🔊 chỉ hiện khi đọc được: bố mẹ bật đọc và máy có giọng (hoặc tệp giọng). */
function useCanSay(readAloud: boolean): boolean {
  const [status, setStatus] = useState(speech.status);
  useEffect(() => {
    setStatus(speech.status); // giọng có thể nạp xong trước khi kịp nghe (máy chậm)
    return speech.onChange(() => setStatus(speech.status));
  }, []);
  return readAloud && status === 'ready';
}

const SayButton = (onSay: () => void) => (
  <button type="button" data-nav class="mp-say" data-testid="mode-say" aria-label="Nghe" onClick={onSay}>
    🔊
  </button>
);

const steps = (mode: ModeDef) =>
  mode.steps.flatMap((art, i) => [
    i > 0 && (
      <span key={`ar${i}`} class="mp-ar" aria-hidden="true">
        ▶
      </span>
    ),
    <span key={art} class="mp-step">
      <ModePic art={art} icon={mode.icon} />
      <b>{i + 1}</b>
    </span>,
  ]);

/** Ba hình dưới hàng thẻ; chạm hình thì phóng to. Không có `onSay` = không đọc được, ẩn 🔊. */
export function ModeHow({ mode, onSay, onZoom }: { mode: ModeDef; onSay?: () => void; onZoom: () => void }) {
  return (
    <>
      {onSay && SayButton(onSay)}
      <button type="button" data-nav class="mp-steps" data-testid="mode-how" aria-label="Xem to cách chơi" onClick={onZoom}>
        {steps(mode)}
      </button>
    </>
  );
}

/** Màn C: khách chạm thẻ 👑 hoặc chạm ba hình. Trò chọn vùng thì thêm hình «điểm riêng» + câu của vùng (Làng không có). */
export function ModeZoom({ mode, region, readAloud, onClose }: { mode: ModeDef; region?: RegionDef | null; readAloud: boolean; onClose: () => void }) {
  const extra = mode.region && region?.modeArt && region.modeLine ? { art: region.modeArt, line: region.modeLine, name: region.name } : null;
  const lines = extra ? [mode.line, extra.line] : [mode.line];
  const stop = useRef(() => {});
  const say = () => {
    stop.current();
    stop.current = sayLines(lines);
  };
  const canSay = useCanSay(readAloud);
  // Mở màn hoặc đổi trò / vùng thì đọc lại từ đầu; đóng thì dừng.
  useEffect(() => {
    if (readAloud) say();
    return () => stop.current();
  }, [mode.id, extra?.art, readAloud]);
  const ref = useKeyboardNav(onClose);
  return (
    <div class="mp-zoom" ref={ref} data-testid="mode-zoom">
      <h3>
        <span aria-hidden="true">{mode.icon}</span> {mode.name} <em>👤 {seatText(mode)}</em>
      </h3>
      <div class="mp-zoom-row">
        {steps(mode)}
        {extra && (
          <figure class="mp-region" data-testid="mode-zoom-region">
            <span class="mp-step">
              <ModePic art={extra.art} icon="🗺" />
            </span>
            <figcaption>{extra.line}</figcaption>
          </figure>
        )}
      </div>
      <div class="mp-zoom-foot">
        {canSay && SayButton(say)}
        <p>{mode.line}</p>
        <button type="button" data-nav data-autofocus class="lb-btn big primary" data-testid="mode-zoom-ok" aria-label="Xong" onClick={onClose}>
          ✔
        </button>
      </div>
    </div>
  );
}

/** Màn A: hàng thẻ + ba hình + phóng to. Người gọi giữ `value` và đưa `readAloud` từ Cài đặt. */
export function ModeBoard({ readAloud, region, onPick, ...picker }: ModePickerProps & { readAloud: boolean; region?: RegionDef | null }) {
  const [zoom, setZoom] = useState<ModeDef | null>(null);
  const stop = useRef(() => {});
  const say = (m: ModeDef) => {
    stop.current();
    if (readAloud) stop.current = sayLines([m.line]);
  };
  useEffect(() => () => stop.current(), []);
  const canSay = useCanSay(readAloud);
  // Đóng màn phóng to: đưa focus về ba hình (lúc màn mở, phần dưới bị ẩn nên trình duyệt đã bỏ focus).
  const root = useRef<HTMLDivElement>(null);
  const closed = useRef(false);
  useEffect(() => {
    if (!zoom && closed.current) {
      closed.current = false;
      root.current?.querySelector<HTMLElement>('.mp-steps')?.focus();
    }
  }, [zoom]);
  const shown = appModes(picker.modes, picker.on);
  const picked = pickedMode(shown, picker.value);
  return (
    <div class={`mp-board${zoom ? ' zoomed' : ''}`} ref={root}>
      <ModePicker
        {...picker}
        onPick={(m) => {
          onPick(m);
          say(m);
        }}
      >
        {picked && (
          <ModeHow
            mode={picked}
            onSay={canSay ? () => say(picked) : undefined}
            onZoom={() => {
              stop.current();
              setZoom(picked);
            }}
          />
        )}
      </ModePicker>
      {zoom && (
        <ModeZoom
          mode={zoom}
          region={region}
          readAloud={readAloud}
          onClose={() => {
            closed.current = true;
            setZoom(null);
          }}
        />
      )}
    </div>
  );
}
