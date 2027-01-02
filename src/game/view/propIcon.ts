// Một khung của atlas `props_quest` vẽ trong DOM (dấu vai trên HUD). Khung tới sau thì tự điền.
import { iconFrames, iconStyle, loadAtlasFrames } from '@/assets/iconFrames';

export function propIcon(frame: string, size: number): HTMLSpanElement {
  const el = document.createElement('span');
  el.className = 'icon';
  el.dataset['frame'] = frame;
  el.style.width = el.style.height = `${size}px`;
  const apply = () => {
    const f = iconFrames.get(`props_quest/${frame}`);
    if (f) Object.assign(el.style, iconStyle(f, size));
    return !!f;
  };
  if (!apply()) void loadAtlasFrames(['props_quest']).then(apply);
  return el;
}
