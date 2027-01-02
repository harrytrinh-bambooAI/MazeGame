// «Giữ Cổng», «Giữ Đèn»: hình của atlas game dựng thành phần tử DOM (khung HUD, đĩa báo, bảng kết quả).
import { iconFrames, iconStyle, type IconFrame } from './iconFrames';

type GateStage = 'whole' | 'cracked' | 'breaking';
type HoldMode = 'gate' | 'lamp';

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

/** Một khung atlas cắt bằng nền CSS, rộng `w`, giữ tỉ lệ. */
function frameBox(f: IconFrame, w: number): HTMLDivElement {
  const k = w / f.w;
  const s = el('');
  s.style.cssText = `width:${w}px;height:${f.h * k}px;background:url(${f.url}) ${-f.x * k}px ${-f.y * k}px / ${f.sheetW * k}px ${f.sheetH * k}px`;
  return s;
}

/** Một khung atlas rộng `w`; null = chưa tải. */
export function holdPic(name: string, w: number): HTMLDivElement | null {
  const f = iconFrames.get(name);
  return f ? frameBox(f, w) : null;
}

/**
 * Vật phải giữ. `small`: icon `<gate|lamp>_icon_<mức>` (`w`×`2w`) cho khung HUD và đĩa báo; không thì hình to cho bảng kết quả:
 * cổng `w`×`4w`, Đèn Trụ một khung 128×168.
 */
export function gatePicture(stage: GateStage, w: number, small = false, mode: HoldMode = 'gate'): HTMLDivElement {
  const box = el('hg-pic');
  box.style.width = `${w}px`;
  const one = small ? iconFrames.get(`props_hold/${mode}_icon_${stage}`) : mode === 'lamp' ? iconFrames.get(`props_hold/lamp_${stage}`) : undefined;
  if (one) {
    box.style.height = `${(one.h * w) / one.w}px`;
    box.append(frameBox(one, w));
    return box;
  }
  if (mode === 'lamp') {
    box.style.height = `${w * (small ? 2 : 168 / 128)}px`; // chưa tải hình: giữ chỗ
    return box;
  }
  box.style.height = `${w * (small ? 2 : 4)}px`;
  const art = wholeGate(stage, small ? w / 2 : w);
  if (art) box.append(art);
  return box;
}
