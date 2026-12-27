// Mục "🎮 Tay cầm" trong Cài đặt (IN-47): công tắc chế độ tay cầm + ô thử (hình tay cầm PS sáng nút đang nhấn) + bảng nút → việc.
// Đọc navigator.getGamepads riêng (không qua gamepad.ts) để thử được cả khi chế độ tay cầm đang tắt.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { BTN_INDEX, GAME_ACT, type GameAct, type PadBtn } from '@/domain/input/gamepadMap';
import { Switch } from './switch';
import { useStore } from './hooks';

const L3 = 10;
const R3 = 11;
const NAME = BTN_INDEX;
const ACT: Record<GameAct, string> = { attack: 'Đánh', K: 'Chiêu K', L: 'Chiêu L', SPACE: 'Chiêu 3', interact: 'Tương tác', lantern: 'Đèn', potion: 'Bình máu', map: 'Bản đồ', pause: 'Tạm dừng', bag: 'Balo' };
const SYM: Partial<Record<PadBtn, string>> = { cross: '✕', circle: '○', square: '□', triangle: '△', r1: 'R1', l1: 'L1', l2: 'L2', r2: 'R2', options: 'Options', share: 'Share', touchpad: 'Chạm' };

interface Snap {
  name: string | null;
  down: number[];
  axes: number[];
}
const NONE: Snap = { name: null, down: [], axes: [0, 0, 0, 0] };

function read(): Snap {
  const pads = (globalThis.navigator?.getGamepads?.() ?? []) as ArrayLike<Gamepad | null>;
  for (let i = 0; i < pads.length; i++) {
    const p = pads[i];
    if (!p?.connected) continue;
    const down: number[] = [];
    for (let k = 0; k < p.buttons.length; k++) if (p.buttons[k]!.pressed || p.buttons[k]!.value > 0.5) down.push(k);
    return { name: p.id.replace(/\s*\(.*\)\s*$/, '') || p.id, down, axes: [p.axes[0] ?? 0, p.axes[1] ?? 0, p.axes[2] ?? 0, p.axes[3] ?? 0] };
  }
  return NONE;
}

export function PadTest({ app, phone }: { app: App; phone: boolean }) {
  const on = useStore(app.store, (st) => st.settings.padMode) !== false;
  const [snap, setSnap] = useState<Snap>(NONE);
  useEffect(() => {
    let raf = 0;
    let last = '';
    const loop = () => {
      const s = read();
      const key = JSON.stringify(s);
      if (key !== last) {
        last = key;
        setSnap(s);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const lit = (i: number) => snap.down.includes(i);
  const cls = (i: number, id: string) => ({ class: lit(i) ? 'pad-b on' : 'pad-b', 'data-testid': `pad-btn-${id}`, 'data-on': lit(i) ? '1' : '0' });
  const stick = (cx: number, cy: number, ax: number, ay: number, id: string, pressed: boolean) => (
    <g>
      <circle cx={cx} cy={cy} r="17" class={pressed ? 'pad-b on' : 'pad-b'} data-testid={`pad-btn-${id}`} data-on={pressed ? '1' : '0'} />
      <circle cx={cx + ax * 11} cy={cy + ay * 11} r="5" class="pad-dot" data-testid={`pad-stick-${id}`} data-x={ax.toFixed(2)} data-y={ay.toFixed(2)} />
    </g>
  );
  const rows = (Object.keys(GAME_ACT) as PadBtn[]).filter((k) => SYM[k] && k !== 'touchpad');
  return (
    <div class={`pad-test${phone ? ' phone' : ''}`} data-testid="pad-test">
      <label class="row setting">
        <span class="grow">🎮 Chế độ tay cầm {!phone && <small class="muted">— bật: dùng tay cầm, ẩn nút cảm ứng · tắt: cảm ứng / bàn phím</small>}</span>
        <Switch on={on} onToggle={() => app.updateSettings({ padMode: !on })} label="Chế độ tay cầm" testid="pad-mode-switch" />
      </label>
      <div class="pad-status" data-testid="pad-status" data-ok={snap.name ? '1' : '0'}>
        {snap.name ? `✅ Đã nhận: ${snap.name}${on ? '' : ' (chế độ tay cầm đang tắt)'}` : '🎮 Chưa thấy tay cầm — nhấn một nút trên tay cầm'}
      </div>
      <div class="pad-body">
        <svg class="pad-svg" viewBox="0 0 260 130" role="img" aria-label="Hình tay cầm PS">
          <rect x="52" y="4" width="34" height="12" rx="5" {...cls(NAME.l2, 'l2')} />
          <rect x="174" y="4" width="34" height="12" rx="5" {...cls(NAME.r2, 'r2')} />
          <rect x="46" y="20" width="44" height="12" rx="5" {...cls(NAME.l1, 'l1')} />
          <rect x="170" y="20" width="44" height="12" rx="5" {...cls(NAME.r1, 'r1')} />
          <rect x="118" y="36" width="24" height="12" rx="4" {...cls(NAME.touchpad, 'touchpad')} />
          <rect x="96" y="38" width="14" height="8" rx="3" {...cls(NAME.share, 'share')} />
          <rect x="150" y="38" width="14" height="8" rx="3" {...cls(NAME.options, 'options')} />
          <rect x="26" y="68" width="14" height="14" {...cls(NAME.left, 'left')} />
          <rect x="54" y="68" width="14" height="14" {...cls(NAME.right, 'right')} />
          <rect x="40" y="54" width="14" height="14" {...cls(NAME.up, 'up')} />
          <rect x="40" y="82" width="14" height="14" {...cls(NAME.down, 'down')} />
          <circle cx="220" cy="56" r="8" {...cls(NAME.triangle, 'triangle')} />
          <circle cx="220" cy="92" r="8" {...cls(NAME.cross, 'cross')} />
          <circle cx="202" cy="74" r="8" {...cls(NAME.square, 'square')} />
          <circle cx="238" cy="74" r="8" {...cls(NAME.circle, 'circle')} />
          <text x="220" y="59" class="pad-t">△</text>
          <text x="220" y="95" class="pad-t">✕</text>
          <text x="202" y="77" class="pad-t">□</text>
          <text x="238" y="77" class="pad-t">○</text>
          {stick(96, 108, snap.axes[0]!, snap.axes[1]!, 'ls', lit(L3))}
          {stick(164, 108, snap.axes[2]!, snap.axes[3]!, 'rs', lit(R3))}
        </svg>
        <table class="pad-map" aria-label="Nút tay cầm làm gì">
          <tbody>
            {rows.map((k) => (
              <tr key={k} class={lit(NAME[k]) ? 'on' : ''}>
                <th>{k === 'share' ? 'Share / Chạm' : SYM[k]}</th>
                <td>{ACT[GAME_ACT[k]!]}</td>
              </tr>
            ))}
            <tr>
              <th>D-pad / ◐</th>
              <td>Đi</td>
            </tr>
            <tr>
              <th>Menu</th>
              <td>✕ chọn · ○ đóng</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
