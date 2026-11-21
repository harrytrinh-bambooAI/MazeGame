// Bảng cheat (chế độ kiểm thử): phím ` hoặc F2 mở/đóng khi đã bật trong Cài đặt. Gõ lệnh, Enter để chạy, ↑/↓ xem lệnh cũ.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { CHEAT_CODES } from '@/app/cheats';
import { useStore } from './hooks';

const QUICK: { label: string; line: string }[] = [
  { label: '+10.000 vàng', line: 'vang 10000' },
  { label: '+1 cấp', line: 'cap +1' },
  { label: '+5.000 EXP', line: 'exp 5000' },
  { label: 'Hồi đầy', line: 'hoi' },
  { label: 'Bất tử', line: 'battu' },
  { label: 'Hạ hết quái', line: 'giet' },
  { label: 'Thấy hết', line: 'sang' },
  { label: '+3 chìa', line: 'chia 3' },
  { label: 'Thắng màn', line: 'thang' },
  { label: 'Đồ xịn', line: 'doxin' },
  { label: '20 trang sách', line: 'trang 20' },
  { label: 'Mảnh boss', line: 'manh 8' },
  { label: '5 bình máu', line: 'vatpham binh 5' },
  { label: 'Mở mọi vùng', line: 'movung' },
  { label: 'Bỏ chỉ số thêm', line: 'bochiso' },
];

export function CheatConsole({ app }: { app: App }) {
  const enabled = useStore(app.store, (s) => s.settings.cheats);
  const open = useStore(app.store, (s) => s.cheatOpen);
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Backquote' || e.code === 'F2') {
        e.preventDefault();
        app.toggleCheatConsole();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
  if (!enabled || !open) return null;
  return <CheatPanel app={app} />;
}

function CheatPanel({ app }: { app: App }) {
  const [line, setLine] = useState('');
  const [log, setLog] = useState<string[]>(['Gõ "giup" để xem lệnh. Mã nhanh: ' + Object.keys(CHEAT_CODES).join(', ')]);
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  const run = async (l: string) => {
    if (!l.trim()) return;
    setLine('');
    setHi(-1);
    setHist((h) => [l, ...h.filter((v) => v !== l)].slice(0, 30));
    const res = await app.runCheat(l);
    setLog((x) => [...x, `> ${l}`, ...res].slice(-80));
  };
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter') void run(line);
    else if (e.key === 'Escape' || e.code === 'Backquote' || e.code === 'F2') {
      e.preventDefault();
      app.toggleCheatConsole(false);
    } else if (e.key === 'ArrowUp' && hist.length) {
      const n = Math.min(hist.length - 1, hi + 1);
      setHi(n);
      setLine(hist[n]!);
    } else if (e.key === 'ArrowDown') {
      const n = Math.max(-1, hi - 1);
      setHi(n);
      setLine(n < 0 ? '' : hist[n]!);
    }
  };
  return (
    <div class="overlay cheat-overlay" data-testid="cheat-console">
      <div class="panel cheat-panel">
        <div class="row">
          <div class="eyebrow grow">Chế độ kiểm thử · bảng cheat</div>
          <button class="btn ghost" onClick={() => app.toggleCheatConsole(false)}>
            Đóng (Esc)
          </button>
        </div>
        <div class="cheat-log">
          {log.map((l, i) => (
            <div key={i} class={l.startsWith('>') ? 'cmd' : l.startsWith('⚠') ? 'warn' : ''}>
              {l}
            </div>
          ))}
        </div>
        <input
          ref={input}
          class="cheat-input"
          value={line}
          placeholder="vd: vang 5000 · cap 30 · do kiem 20 huyen thoai · tancong 50 · battu"
          onInput={(e) => setLine((e.target as HTMLInputElement).value)}
          onKeyDown={onKey}
        />
        <div class="row wrap cheat-quick">
          {QUICK.map((q) => (
            <button key={q.line} class="chip" onClick={() => void run(q.line)} title={q.line}>
              {q.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Mục trong Cài đặt: bật bằng mã / tắt / mở bảng. */
export function CheatSettings({ app }: { app: App }) {
  const on = useStore(app.store, (s) => s.settings.cheats);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <details class="playtest">
      <summary data-nav>Chế độ kiểm thử (cheat) — cho phụ huynh / người kiểm thử</summary>
      {on ? (
        <>
          <p class="small">Đang bật. Mở bảng lệnh bằng phím <b>`</b> hoặc <b>F2</b> (cả trong mê cung). Nhân vật dùng cheat được đánh dấu "cheated".</p>
          <div class="row">
            <button class="btn" data-nav onClick={() => app.toggleCheatConsole(true)}>
              Mở bảng cheat
            </button>
            <button class="btn ghost" data-nav onClick={() => app.updateSettings({ cheats: false })}>
              Tắt chế độ kiểm thử
            </button>
          </div>
        </>
      ) : (
        <div class="row">
          <input class="cheat-input" data-nav value={code} placeholder="Nhập mã" onInput={(e) => setCode((e.target as HTMLInputElement).value)} onKeyDown={(e) => e.stopPropagation()} />
          <button class="btn" data-nav onClick={() => setMsg(app.enableCheats(code) ? 'Đã bật.' : 'Sai mã.')}>
            Bật
          </button>
          <small class="muted">{msg}</small>
        </div>
      )}
    </details>
  );
}
