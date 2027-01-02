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

/** Đọc được trọn các câu này không; vẽ lại khi giọng / mạng đổi. Nghe xong phải đọc lại ngay: giọng có thể nạp xong trước khi kịp nghe. */
function useAudible(lines: string[]) {
  const audible = () => lines.every((l) => speech.canSay(l));
  const [, redraw] = useState(audible);
  useEffect(() => {
    redraw(audible());
    return speech.onChange(() => redraw(audible()));
  }, [lines.join('|')]);
  return audible();
}

/** Câu dài không in trên màn chọn: nghe qua 🔊, `aria-label` giữ đủ câu. Tắt "Đọc to" vẫn chạm nghe được.
 *  Không đọc được (thiếu giọng, thiếu mạng, tắt tiếng) thì 🔇 cùng chỗ, chạm mở màn phóng to có chữ (PD-1010); đang ở màn đó thì không còn gì để mở. */
export function SayButton({ lines, onSay, onMuted }: { lines: string[]; onSay: () => void; onMuted?: () => void }) {
  const ready = useAudible(lines);
  return (
    <button
      type="button"
      data-nav
      class={`mp-say${ready ? '' : ' off'}`}
      data-testid="mode-say"
      aria-label={`${ready ? 'Nghe' : 'Xem chữ'}: ${lines.join(' ')}`}
      aria-disabled={!ready && !onMuted}
      onClick={() => (ready ? onSay() : onMuted?.())}
    >
      {ready ? '🔊' : '🔇'}
    </button>
  );
}

/** Câu của vùng: tên rồi câu, mỗi câu một tệp giọng. Làng không có câu riêng: giữ câu cũ. */
export const regionLines = (r: RegionDef) => [r.name, r.modeLine ?? r.blurb];

/** Câu đọc của một trò: nhiệm vụ đội mang tên rồi câu (`coopFace`), trò khác chỉ câu. */
export const modeLines = (m: ModeDef & { say?: readonly string[] }): string[] => (m.say ? [...m.say] : [m.line]);

/** Mở / đóng màn phóng to. Đóng thì đưa focus về chỗ đã mở (lúc màn mở, phần dưới bị ẩn nên trình duyệt đã bỏ focus). */
export function useZoom<T>(back: string) {
  const [zoom, setZoom] = useState<T | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const closed = useRef(false);
  useEffect(() => {
    if (zoom || !closed.current) return;
    closed.current = false;
    root.current?.querySelector<HTMLElement>(back)?.focus();
  }, [zoom]);
  const close = () => {
    closed.current = true;
    setZoom(null);
  };
  return { zoom, root, open: setZoom, close };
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
      <SayButton lines={modeLines(mode)} onSay={onSay} onMuted={onZoom} />
      <button type="button" data-nav class="mp-steps" data-testid="mode-how" aria-label="Xem to cách chơi" onClick={onZoom}>
        {steps(mode)}
      </button>
    </>
  );
}

/** Màn C: khách chạm thẻ 👑, hoặc chạm hình / 🔇 ở màn chọn. Nơi duy nhất in câu thành chữ (PD-1010).
 *  Trò chọn vùng thì thêm câu của vùng, và hình «điểm riêng» (Làng không có hình). */
export function ModeZoom({ mode, region, readAloud, onClose }: { mode: ModeDef; region?: RegionDef | null; readAloud: boolean; onClose: () => void }) {
  const place = mode.region && region ? regionLines(region) : [];
  const art = mode.region ? region?.modeArt : undefined;
  const lines = [...modeLines(mode), ...place];
  const stop = useRef(() => {});
  const say = () => {
    stop.current();
    stop.current = sayLines(lines);
  };
  // Mở màn hoặc đổi trò / vùng thì đọc lại từ đầu; đóng thì dừng.
  useEffect(() => {
    if (readAloud) say();
    return () => stop.current();
  }, [mode.id, lines.join('|'), readAloud]);
  const ref = useKeyboardNav(onClose);
  return (
    <div class="mp-zoom" ref={ref} data-testid="mode-zoom">
      <h3>
        <span aria-hidden="true">{mode.icon}</span> {mode.name} <em>👤 {seatText(mode)}</em>
      </h3>
      <div class="mp-zoom-row">{steps(mode)}</div>
      {/* Khối dưới cao cố định và ba hình tự căn giữa: đổi trò / vùng thì ba hình không xê dịch. */}
      <div class="mp-zoom-foot">
        <SayButton lines={lines} onSay={say} />
        <div class="mp-zoom-cap">
          {art && (
            <figure class="mp-region" data-testid="mode-zoom-region">
              <span class="mp-step">
                <ModePic art={art} icon="🗺" />
              </span>
            </figure>
          )}
          <p class="mp-text" data-testid="mode-zoom-text">
            <span>{mode.line}</span>
            {place.length > 0 && (
              <span>
                <b>{place[0]}:</b> {place[1]}
              </span>
            )}
          </p>
        </div>
        <button type="button" data-nav data-autofocus class="lb-btn big primary" data-testid="mode-zoom-ok" aria-label="Xong" onClick={onClose}>
          ✔
        </button>
      </div>
    </div>
  );
}

/** Màn A: hàng thẻ + ba hình + phóng to. Người gọi giữ `value` và đưa `readAloud` từ Cài đặt. */
export function ModeBoard({ readAloud, region, onPick, ...picker }: ModePickerProps & { readAloud: boolean; region?: RegionDef | null }) {
  const { zoom, root, open, close } = useZoom<ModeDef>('.mp-steps');
  const stop = useRef(() => {});
  const say = (m: ModeDef) => {
    stop.current();
    stop.current = sayLines(modeLines(m));
  };
  useEffect(() => () => stop.current(), []);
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
              open(picked);
            }}
          />
        )}
      </ModePicker>
      {zoom && (
        <ModeZoom mode={zoom} region={region} readAloud={readAloud} onClose={close} />
      )}
    </div>
  );
}
