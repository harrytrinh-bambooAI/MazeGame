// Trang xem thử cho bài e2e của K-260101-84 (M1, M2). ?n=số thẻ (thêm trò giả) · ?locked · ?v=mã trò · ?mute (tắt đọc) · ?off (tắt tiếng trong game)
// ?region=mã vùng · ?view=zoom (màn C của khách) · ?view=regions (màn B chọn vùng) · ?sa=t,r,b,l. Câu được gọi đọc ghi vào window.__said.
// Hàng trên và hàng nút dưới là đồ giả đúng cỡ mẫu CHON-CHE-DO-102; phần thật nối ở M3.
import '@/fonts';
import '@/ui/styles.css';
import '@/ui/uiShared.css';
import '@/ui/lobby.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { startGamepad } from '@/app/gamepad';
import { speech } from '@/app/speech';
import { install as installSafeArea } from '@/app/safeArea';
import { getContent, type ModeDef } from '@/content';
import { useKeyboardNav } from '@/ui/hooks';
import { ModeBoard, ModeZoom } from '@/ui/modeHow';
import { ModeRegions } from '@/ui/modeRegions';
import { installViewport } from '@/ui/viewport';

const q = new URLSearchParams(location.search);
const real = getContent().modes.map((m) => ({ ...m, open: true }));
const fake = (i: number): ModeDef => ({ ...real[0]!, id: `thu${i}`, icon: '⭐', name: `Trò thử ${i}`, card: `thu${i}_card`, app: null });
const n = Number(q.get('n') ?? 5);
const modes = [...real, fake(1), fake(2)].slice(0, n);
const region = getContent().regions.find((r) => r.id === q.get('region')) ?? null;
const readAloud = !q.has('mute');
if (q.has('off')) speech.volume = 0;

const said: string[] = [];
(window as unknown as { __said: string[] }).__said = said;
const speak = speech.speak.bind(speech);
speech.speak = (t) => (said.push(t), speak(t));

function Preview() {
  const [value, setValue] = useState<string>(q.get('v') ?? 'free');
  const [closed, setClosed] = useState(false);
  const [at, setAt] = useState(q.get('region') ?? 'forest');
  const ref = useKeyboardNav(() => setClosed(true));
  return (
    <div class="lobby" ref={ref} data-testid="preview" data-value={value} data-closed={closed ? '1' : '0'}>
      <div class="lb-top">
        <button class="lb-btn icon">⬅</button>
      </div>
      {q.get('view') === 'regions' ? (
        <ModeRegions
          regions={getContent().regions}
          value={at}
          readAloud={readAloud}
          onPick={(r) => setAt(r.id)}
          footStart={<button data-nav class="lb-btn" data-testid="region-back" aria-label="Về chọn trò">⬅ 🌀 Tự do</button>}
          footEnd={<button data-nav data-autofocus class="lb-btn primary" data-testid="region-ok">✔ Chơi ở đây</button>}
        />
      ) : q.get('view') === 'zoom' ? (
        <ModeZoom mode={modes.find((m) => m.id === value)!} region={region} readAloud={readAloud} onClose={() => setClosed(true)} />
      ) : (
      <ModeBoard
        region={region}
        readAloud={readAloud}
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
        footEnd={<button data-nav data-autofocus class="lb-btn primary" data-testid="create-ok">✔ Tạo phòng</button>}
      />
      )}
    </div>
  );
}

installSafeArea();
installViewport();
startGamepad();
render(<Preview />, document.getElementById('ui')!);
