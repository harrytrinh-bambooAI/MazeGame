// US-103-PHAN-KHOA (PD-1146..1151): MỘT khuôn cho mọi thẻ / nút / ô khoá. Nút không `disabled` (bàn phím, tay cầm vẫn tới),
// bấm thì hiện một thông báo và đọc câu. Chỗ nào khoá chỉ cần `lockAttrs(câu)` + lớp `is-locked`; ô khoá lẻ dùng `SoonTile`.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { speech } from '@/app/speech';
import { lockSay } from '@/domain/lockLines';
import { CloseX } from './closeX';
import { useKeyboardNav } from './hooks';
import { SpeakButton } from './readAloud';
import './lockNote.css';

let line: string | null = null;
const subs = new Set<() => void>();
const set = (v: string | null) => {
  if (v === line) return;
  line = v;
  subs.forEach((f) => f());
};

export const lockState = () => line;
export const closeLock = () => set(null);

/** Hiện câu. `from` = nút vừa bấm: lấy tiêu điểm trước (Safari chạm không tự focus) để đóng thì về đúng chỗ. */
export function showLock(text: string, from?: HTMLElement | null) {
  from?.focus();
  set(text);
}

/** Thuộc tính chung của phần tử khoá. */
export const lockAttrs = (text: string) => ({
  'aria-disabled': true as const,
  'data-lock': '',
  onClick: (e?: { currentTarget: EventTarget | null }) => showLock(text, e?.currentTarget as HTMLElement | undefined),
});

/** Ô khoá lẻ cho phần chưa có gì phía sau (Đua Kỷ Lục, học chéo). */
export function SoonTile({ testid, icon, name, line: text, class: cls }: { testid: string; icon: ComponentChildren; name: string; line: string; class?: string }) {
  return (
    <button type="button" data-nav class={`soon-tile is-locked${cls ? ` ${cls}` : ''}`} data-testid={testid} aria-label={`${name}, chưa mở`} {...lockAttrs(text)}>
      <span class="lock-dim" aria-hidden="true">{icon}</span>
      <span class="soon-name">{name}</span>
      <i aria-hidden="true">🔒</i>
    </button>
  );
}

function LockNote({ text, readAloud }: { text: string; readAloud: boolean }) {
  const ref = useKeyboardNav(closeLock);
  const at = useRef(Date.now());
  const say = lockSay(text);
  useEffect(() => {
    if (readAloud) speech.speak(say);
    return () => {
      if (speech.text === say) speech.stop();
    };
  }, [say]);
  return (
    // Chạm ngoài để đóng; 0,3 s đầu bỏ qua để bấm dồn không mở rồi đóng ngay.
    <div class="overlay center dim lock-wrap" ref={ref} data-lock-note data-testid="lock-note" onClick={(e) => e.target === e.currentTarget && Date.now() - at.current > 300 && closeLock()}>
      <div class="panel lock-note" role="dialog" aria-label={text}>
        <CloseX onClose={closeLock} testid="lock-note-close" autofocus />
        <div class="lock-ico" aria-hidden="true">🔒</div>
        <p data-testid="lock-note-text">{text}</p>
        <SpeakButton text={say} testid="lock-note-say" />
      </div>
    </div>
  );
}

/** Gắn một lần ở gốc giao diện. Đổi màn thì thông báo đóng. */
export function LockNoteHost({ app }: { app: App }) {
  const [text, setText] = useState(lockState);
  useEffect(() => {
    const f = () => setText(lockState());
    subs.add(f);
    return () => void subs.delete(f);
  }, []);
  const screen = app.store.get().screen;
  useEffect(() => closeLock, [screen]);
  return text ? <LockNote text={text} readAloud={app.store.get().settings.readAloud} /> : null;
}
