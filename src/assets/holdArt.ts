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

/** Hình cổng `w`×`2w`: `gate_icon_<mức>` nếu có, không thì khúc giữa bốn khung `gate_<mức>_0..3`. */
export function gatePicture(stage: GateStage, w: number, small = false): HTMLDivElement {
  const box = el('hg-pic');
  box.style.width = `${w}px`;
  box.style.height = `${(w * 272) / 128}px`;
  const icon = small ? iconFrames.get(`props_hold/gate_icon_${stage}`) : undefined; // icon thu nhỏ chỉ dành cho khung HUD
  if (icon) {
    const k = w / icon.w;
    box.style.height = `${icon.h * k}px`;
    const s = el('');
    s.style.cssText = `width:${w}px;height:${icon.h * k}px;background:url(${icon.url}) ${-icon.x * k}px ${-icon.y * k}px / ${icon.sheetW * k}px ${icon.sheetH * k}px`;
    box.append(s);
    return box;
  }
  for (let i = 0; i < 4; i++) {
    const piece = holdSprite([`props_hold/gate_${stage}_${i}`], w, 'hg-slice');
    if (!piece) continue;
    piece.style.top = `${((i * 128 - 120) * w) / 128}px`;
    box.append(piece);
  }
  return box;
}
