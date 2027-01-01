// US-102 / K-260101-84 M2: ba hình cách chơi, nút 🔊, màn phóng to. `ModeBoard` = bảng thẻ (M1) + phần này, dùng cho màn A.
// Giọng chỉ gọi `speech.speak` / `stop` có sẵn: không có tệp giọng hay giọng máy thì speak trả false, không treo.
import { useEffect, useRef, useState } from 'preact/hooks';
import { speech, type Speech } from '@/app/speech';
import type { ModeDef, RegionDef } from '@/content';
import { appModes } from '@/party/modes';
import { useKeyboardNav } from './hooks';
import { ModePic, ModePicker, pickedMode, seatText, type ModePickerProps } from './modePicker';
import { SpeechNote } from './readAloud';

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

/** Trạng thái giọng, đọc lại khi bắt đầu nghe: giọng có thể nạp xong trước khi kịp nghe (máy chậm). */
function useVoice() {
  const [status, setStatus] = useState(speech.status);
  useEffect(() => {
    setStatus(speech.status);
    return speech.onChange(() => setStatus(speech.status));
  }, []);
  return status;
}

/** Nơi duy nhất còn giữ câu dài (chữ không in trên màn): `aria-label` đủ câu. Xử lý như `SpeakButton`: tắt "Đọc to" vẫn chạm nghe được;
 *  thiếu giọng Việt thì 🔇 + chỉ cách cài; máy không đọc được thì ẩn, nhưng giữ chỗ để bố cục không xê dịch. */
export function SayButton({ lines, onSay }: { lines: string[]; onSay: () => void }) {
  const status = useVoice();
  const [note, setNote] = useState(false);
  const ready = status === 'ready';
  const gone = status === 'unsupported';
  return (
    <span class="mp-say-wrap" style={gone ? { visibility: 'hidden' } : undefined}>
      <button
        type="button"
        data-nav={gone ? undefined : true}
        class={`mp-say${ready ? '' : ' off'}`}
        data-testid="mode-say"
        aria-label={`${ready ? 'Nghe:' : 'Chưa có giọng Tiếng Việt.'} ${lines.join(' ')}`}
        aria-disabled={!ready}
        onClick={() => (ready ? onSay() : setNote((v) => !v))}
      >
        {ready ? '🔊' : '🔇'}
      </button>
      {note && !ready && <SpeechNote />}
    </span>
  );
}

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

/** Ba hình dưới hàng thẻ; chạm hình thì phóng to. */
export function ModeHow({ mode, onSay, onZoom }: { mode: ModeDef; onSay: () => void; onZoom: () => void }) {
  return (
    <>
      <SayButton lines={[mode.line]} onSay={onSay} />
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
        {/* Chỗ hình vùng luôn được chừa: đổi trò / vùng thì ba hình kia không xê dịch. */}
        <figure class={`mp-region${extra ? '' : ' none'}`} data-testid={extra ? 'mode-zoom-region' : undefined} aria-hidden={!extra}>
          <span class="mp-step">{extra ? <ModePic art={extra.art} icon="🗺" /> : <span class="mp-pic" />}</span>
        </figure>
      </div>
      <div class="mp-zoom-foot">
        <SayButton lines={lines} onSay={say} />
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
    stop.current = sayLines([m.line]);
  };
  useEffect(() => () => stop.current(), []);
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
          // Tắt "Đọc to": không tự đọc, chỉ dừng câu cũ.
          if (readAloud) say(m);
          else stop.current();
        }}
      >
        {picked && (
          <ModeHow
            mode={picked}
            onSay={() => say(picked)}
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
