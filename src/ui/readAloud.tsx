// Đọc to bằng giọng Việt (logic ở src/app/speech.ts): nút 🔊 trên thẻ/hội thoại, công tắc "Đọc to", hook tự đọc.
import { Icon } from './icons';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { shouldAutoRead, speech } from '@/app/speech';
import { useStore } from './hooks';
import './tutorial.css';
import { Switch } from './switch';
import './uiShared.css';

export function useSpeech() {
  const [, force] = useState(0);
  useEffect(() => speech.onChange(() => force((n) => n + 1)), []);
  return { status: speech.status, speaking: speech.speaking, text: speech.text, unlocked: speech.unlocked };
}

/** Tự đọc `text` khi hiện (nếu "Đọc to" bật + có giọng Việt + đã có thao tác chạm); dừng khi đóng/đổi câu. */
export function useAutoRead(app: App, text: string) {
  const on = useStore(app.store, (s) => s.settings.readAloud);
  const sp = useSpeech();
  const go = shouldAutoRead({ readAloud: on, status: sp.status, unlocked: sp.unlocked });
  useEffect(() => {
    if (go && text) speech.speak(text);
    return () => speech.stop();
  }, [go, text]);
}

export const NO_VOICE_NOTE = 'Máy chưa có giọng Tiếng Việt. iPhone: Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Việt. Android: Cài đặt › Giọng nói.';

/** Chú thích ngắn khi máy không có giọng Việt (biểu tượng trước). */
export function SpeechNote() {
  return (
    <small class="speech-note" data-testid="speech-note">
      <span aria-hidden="true">📲</span> {NO_VOICE_NOTE}
    </small>
  );
}

/** 🔊 trên thẻ/hội thoại: chạm để nghe, chạm lại để dừng. Không có giọng Việt → 🔇 (chạm để xem cách cài). */
export function SpeakButton({ text, testid = 'speak' }: { text: string; testid?: string }) {
  const sp = useSpeech();
  const [note, setNote] = useState(false);
  if (sp.status === 'unsupported') return null;
  const ready = sp.status === 'ready';
  const mine = ready && sp.speaking && sp.text === text;
  return (
    <span class="speak-wrap">
      <button
        type="button"
        class={`speak-btn${mine ? ' on' : ''}${ready ? '' : ' off'}`}
        data-testid={testid}
        aria-label={ready ? (mine ? 'Dừng đọc' : 'Đọc to') : 'Chưa có giọng Tiếng Việt'}
        aria-pressed={mine}
        aria-disabled={!ready}
        onClick={(e) => {
          e.stopPropagation(); // không làm sang câu kế khi chạm 🔊 trong hội thoại
          if (!ready) return setNote((v) => !v);
          if (mine) speech.stop();
          else speech.speak(text);
        }}
      >
        {ready ? '🔊' : '🔇'}
      </button>
      {note && !ready && <SpeechNote />}
    </span>
  );
}

/** Công tắc "🔊 Đọc to" (Tạm dừng, coach). Bật = có tiếng mẫu ngay trong lần chạm (iOS cần thao tác người dùng).
 *  `compact`: chỉ biểu tượng (trong khung coach); không có giọng thì chạm để xem cách cài. */
export function ReadAloudToggle({ app, compact = false, ic = 24 }: { app: App; compact?: boolean; ic?: number }) {
  const on = useStore(app.store, (s) => s.settings.readAloud);
  const sp = useSpeech();
  const [note, setNote] = useState(false);
  const ready = sp.status === 'ready';
  return (
    <span class={`speak-wrap${compact ? ' compact' : ''}`}>
      <button
        type="button"
        data-nav={compact ? undefined : true}
        class={`speak-toggle${on && ready ? ' on' : ''}${ready ? '' : ' off'}`}
        data-testid={compact ? 'coach-read-toggle' : 'read-aloud-toggle'}
        aria-pressed={on && ready}
        aria-disabled={!ready}
        aria-label="Đọc to"
        onClick={() => {
          if (!ready) return compact ? setNote((v) => !v) : undefined;
          app.updateSettings({ readAloud: !on });
          if (!on) speech.speak('Đọc to đã bật');
          else speech.stop();
        }}
      >
        <span aria-hidden="true">
          <Icon atlas="icons_ui" frame={ready ? 'sound_on' : 'sound_off'} size={compact ? 28 : ic} />
        </span>
        {!compact && <span class="speak-label">Đọc to</span>}
      </button>
      {!ready && (!compact || note) && <SpeechNote />}
    </span>
  );
}

/** Một dòng trong Cài đặt (cùng kiểu các công tắc khác). */
export function ReadAloudRow({ app }: { app: App }) {
  const on = useStore(app.store, (s) => s.settings.readAloud);
  const sp = useSpeech();
  const ready = sp.status === 'ready';
  return (
    <>
      <label class="row setting">
        <span class="grow">{ready ? '🔊' : '🔇'} Đọc to</span>
        <Switch
          on={on && ready}
          label="Đọc to"
          testid="read-aloud-setting"
          disabled={!ready}
          onToggle={() => {
            app.updateSettings({ readAloud: !on });
            if (!on) speech.speak('Đọc to đã bật');
            else speech.stop();
          }}
        />
      </label>
      {!ready && <SpeechNote />}
    </>
  );
}
