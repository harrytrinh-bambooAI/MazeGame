// Danh sách bạn (US-092-14, AC-092-14-3): tổ 6 bé, nhiều bạn đứng chồng → thay cho chạm trúng một bạn; chọn một bạn mở thẻ thông tin (đổi đồ ở đó).
// Chỉ icon (không chữ), mỗi nút ≥ 44 px. Chỉ hiện khi phiên bật `party6` (MazeScene chỉ mở khi cờ bật).
import { portraitFrame } from '@/domain/character/look';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { friendPick, infoCard } from '@/app/infoCardApi';
import { useKeyboardNav, useStore } from './hooks';
import { Icon } from './icons';
import './friendList.css';

export function FriendListHost({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const live = screen === 'playing' && !!app.party;
  const [, tick] = useState(0);
  useEffect(() => friendPick.subscribe(() => tick((n) => n + 1)), []);
  useEffect(() => {
    if (!live) friendPick.close();
  }, [live]);
  const list = friendPick.current();
  return live && list ? <FriendList list={list} /> : null;
}

function FriendList({ list }: { list: NonNullable<ReturnType<typeof friendPick.current>> }) {
  const close = () => friendPick.close();
  const ref = useKeyboardNav(close);
  // Chạm ngoài danh sách → đóng, không chặn chạm (như thẻ thông tin).
  useEffect(() => {
    const f = (e: PointerEvent) => {
      if (e.target instanceof Node && !(ref.current as HTMLElement | null)?.contains(e.target)) friendPick.close();
    };
    addEventListener('pointerdown', f, true);
    return () => removeEventListener('pointerdown', f, true);
  }, []);
  return (
    <div class="fl-back">
      <div class="fl-box" ref={ref} data-testid="friend-list" role="dialog" aria-label="Danh sách bạn">
        {list.map((t) => (
          <button
            key={t.lan}
            class="fl-btn"
            data-nav
            data-testid={`friend-pick-${t.lan}`}
            aria-label="Chọn bạn"
            onClick={() => {
              friendPick.close();
              infoCard.open(t);
            }}
          >
            <Icon atlas="icons_portraits" frame={portraitFrame(t.cls, t.g, t.lk)} size={44} />
          </button>
        ))}
        <button class="fl-btn fl-x" data-nav data-autofocus data-testid="friend-list-close" aria-label="Đóng" onClick={close}>
          ✖
        </button>
      </div>
    </div>
  );
}
