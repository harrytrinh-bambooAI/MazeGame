// Vùng an toàn (tai thỏ / Dynamic Island / lỗ camera / thanh home / thanh điều hướng Android) — MỘT nguồn cho cả
// lớp nút cảm ứng (DOM), HUD trong canvas và CSS các bảng.
// • CSS: biến `--sa-t/--sa-r/--sa-b/--sa-l` trên :root, mặc định = env(safe-area-inset-*) (styles.css).
// • Ghi đè để thử (Chromium không giả lập được env()): `?sa=t,r,b,l` (CSS px) hoặc `window.__mcaSafeArea(t,r,b,l | null)`.
//   Ghi đè đặt thẳng biến CSS trên <html> → mọi nơi đọc biến (kể cả hàm `safeArea()` bên dưới) thấy cùng một giá trị.
// • Xoay máy 180° đổi bên tai thỏ mà không đổi cỡ cửa sổ → nghe cả `orientationchange` + `screen.orientation change`,
//   đọc lại vài lần (iOS cập nhật env() trễ một chút sau khi xoay).

export interface Insets {
  t: number;
  r: number;
  b: number;
  l: number;
}

export const NO_INSETS: Insets = { t: 0, r: 0, b: 0, l: 0 };

/** "t,r,b,l" (CSS px, số ≥ 0; thiếu phần sau = 0; một số = cả bốn cạnh) → Insets; sai cú pháp → null. */
export function parseInsets(s: string | null | undefined): Insets | null {
  if (s == null) return null;
  const parts = s.split(/[,\s]+/).filter(Boolean).map(Number);
  if (!parts.length || parts.length > 4 || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 1) return { t: parts[0]!, r: parts[0]!, b: parts[0]!, l: parts[0]! };
  const [t = 0, r = 0, b = 0, l = 0] = parts;
  return { t, r, b, l };
}

export const sameInsets = (a: Insets, b: Insets) => a.t === b.t && a.r === b.r && a.b === b.b && a.l === b.l;

const VARS: [keyof Insets, string][] = [
  ['t', '--sa-t'],
  ['r', '--sa-r'],
  ['b', '--sa-b'],
  ['l', '--sa-l'],
];

let installed = false;
let last: Insets = NO_INSETS;
const listeners = new Set<(i: Insets) => void>();

/** Ghi đè vùng an toàn (thử nghiệm); null = trả về env() thật. */
export function setSafeAreaOverride(i: Insets | null) {
  const root = document.documentElement;
  for (const [k, v] of VARS) {
    if (i) root.style.setProperty(v, `${i[k]}px`);
    else root.style.removeProperty(v);
  }
  check();
}

/** Vùng an toàn hiện tại (CSS px) — đọc biến CSS qua phần tử dò (env() chỉ đọc được qua style đã tính). */
export function safeArea(): Insets {
  install();
  return read();
}

function read(): Insets {
  if (typeof document === 'undefined' || !document.body) return NO_INSETS;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
    'padding:var(--sa-t,env(safe-area-inset-top,0px)) var(--sa-r,env(safe-area-inset-right,0px)) var(--sa-b,env(safe-area-inset-bottom,0px)) var(--sa-l,env(safe-area-inset-left,0px))';
  document.body.append(probe);
  const cs = getComputedStyle(probe);
  const v = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  probe.remove();
  return v;
}

function check() {
  const now = read();
  if (sameInsets(now, last)) return;
  last = now;
  for (const f of listeners) f(now);
}

/** Gọi `fn` khi vùng an toàn đổi (xoay máy, vào/ra toàn màn hình, ghi đè thử nghiệm). */
export function onSafeAreaChange(fn: (i: Insets) => void): () => void {
  install();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Cài một lần: đọc `?sa=`, móc thử nghiệm, nghe xoay/đổi cỡ. Gọi lười từ safeArea()/onSafeAreaChange(). */
export function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const q = parseInsets(new URLSearchParams(location.search).get('sa'));
  if (q) setSafeAreaOverride(q);
  (window as unknown as { __mcaSafeArea: (...a: (number | null)[]) => Insets }).__mcaSafeArea = (...a) => {
    setSafeAreaOverride(a[0] == null ? null : { t: a[0] ?? 0, r: a[1] ?? 0, b: a[2] ?? 0, l: a[3] ?? 0 });
    return read();
  };
  last = read();
  let timers: number[] = [];
  const later = () => {
    for (const t of timers) clearTimeout(t);
    check();
    timers = [80, 250, 600].map((ms) => window.setTimeout(check, ms));
  };
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', later);
  window.visualViewport?.addEventListener('resize', later);
  screen.orientation?.addEventListener?.('change', later);
  document.addEventListener('fullscreenchange', later);
}
