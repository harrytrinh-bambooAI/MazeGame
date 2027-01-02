// «Giữ Cổng»: hình của atlas game dựng thành phần tử DOM (khung HUD, đĩa báo, bảng kết quả).
type GateStage = 'whole' | 'cracked' | 'breaking';
import { iconFrames, iconStyle } from './iconFrames';

export const el = (cls: string, testid?: string): HTMLDivElement => {
  const e = document.createElement('div');
  e.className = cls;
  if (testid) e.dataset['testid'] = testid;
  return e;
};

/** Khung atlas đầu tiên có trong `names` (hình của Dom gộp vào là hiện, chưa có thì hình tạm); null = chưa tải / không có. */
export function holdSprite(names: readonly string[], size: number, cls = ''): HTMLSpanElement | null {
  const f = names.map((n) => iconFrames.get(n)).find((x) => !!x);
  if (!f) return null;
  const s = document.createElement('span');
  s.className = `icon ${cls}`;
  s.style.width = s.style.height = `${size}px`;
  Object.assign(s.style, iconStyle(f, size));
  return s;
}

const sheets = new Map<string, HTMLImageElement>();

/** Cổng to nguyên vẹn: bốn khung `gate_<mức>_0..3` (trụ trên, thân, trụ dưới) vẽ vào MỘT canvas để không có vệt ghép. */
function wholeGate(stage: GateStage, w: number): HTMLCanvasElement | null {
  const frames = [0, 1, 2, 3].map((i) => iconFrames.get(`props_hold/gate_${stage}_${i}`));
  const first = frames[0];
  if (!first || frames.some((f) => !f)) return null;
  const c = document.createElement('canvas');
  c.width = first.w;
  c.height = first.w * frames.length;
  c.style.cssText = `display:block;width:${w}px;height:${w * frames.length}px`;
  let sheet = sheets.get(first.url);
  if (!sheet) sheets.set(first.url, (sheet = Object.assign(new Image(), { src: first.url })));
  const paint = () => frames.forEach((f, i) => c.getContext('2d')!.drawImage(sheet, f!.x, f!.y, f!.w, f!.h, 0, i * first.w, first.w, first.w));
  if (sheet.complete && sheet.naturalWidth) paint();
  else sheet.addEventListener('load', paint, { once: true });
  return c;
}

/** `small`: icon `gate_icon_<mức>` (`w`×`2w`) cho khung HUD và đĩa báo; không thì cổng to `w`×`4w` cho bảng kết quả. */
export function gatePicture(stage: GateStage, w: number, small = false): HTMLDivElement {
  const box = el('hg-pic');
  box.style.width = `${w}px`;
  const icon = small ? iconFrames.get(`props_hold/gate_icon_${stage}`) : undefined;
  if (icon) {
    const k = w / icon.w;
    box.style.height = `${icon.h * k}px`;
    const s = el('');
    s.style.cssText = `width:${w}px;height:${icon.h * k}px;background:url(${icon.url}) ${-icon.x * k}px ${-icon.y * k}px / ${icon.sheetW * k}px ${icon.sheetH * k}px`;
    box.append(s);
    return box;
  }
  box.style.height = `${w * (small ? 2 : 4)}px`;
  const art = wholeGate(stage, small ? w / 2 : w);
  if (art) box.append(art);
  return box;
}
