// Trang xem thử cho bài e2e của K-260101-84 (M1, M2). ?n=số thẻ (thêm trò giả) · ?locked · ?v=mã trò · ?sa=t,r,b,l.
// Hàng trên và hàng nút dưới là đồ giả đúng cỡ mẫu CHON-CHE-DO-102; phần thật nối ở M3.
import '@/fonts';
import '@/ui/styles.css';
import '@/ui/uiShared.css';
import '@/ui/lobby.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { startGamepad } from '@/app/gamepad';
import { install as installSafeArea } from '@/app/safeArea';
import { getContent, type ModeDef } from '@/content';
import { useKeyboardNav } from '@/ui/hooks';
import { ModePicker } from '@/ui/modePicker';
import { installViewport } from '@/ui/viewport';

const q = new URLSearchParams(location.search);
const real = getContent().modes.map((m) => ({ ...m, open: true }));
const fake = (i: number): ModeDef => ({ ...real[0]!, id: `thu${i}`, icon: '⭐', name: `Trò thử ${i}`, card: `thu${i}_card`, app: null });
const n = Number(q.get('n') ?? 5);
const modes = [...real, fake(1), fake(2)].slice(0, n);

function Preview() {
  const [value, setValue] = useState<string>(q.get('v') ?? 'free');
  const [closed, setClosed] = useState(false);
  const ref = useKeyboardNav(() => setClosed(true));
  return (
    <div class="lobby" ref={ref} data-testid="preview" data-value={value} data-closed={closed ? '1' : '0'}>
      <div class="lb-top">
        <button class="lb-btn icon">⬅</button>
      </div>
      <ModePicker
        modes={modes}
        on={{ coop: true, gate: true, lamp: true }}
        value={value}
        onPick={(m) => setValue(m.id)}
        locked={q.has('locked')}
        footStart={
          <>
            <button data-nav class="lb-btn icon" data-testid="create-close" aria-label="Hủy" onClick={() => setClosed(true)}>✖</button>
            <button data-nav class="lb-btn primary" data-testid="create-open">🔓 Mở</button>
            <button data-nav class="lb-btn" data-testid="create-lock">🔒 Khoá</button>
          </>
        }
        footEnd={<button data-nav class="lb-btn primary" data-testid="create-ok">✔ Tạo phòng</button>}
      />
    </div>
  );
}

installSafeArea();
installViewport();
startGamepad();
render(<Preview />, document.getElementById('ui')!);
