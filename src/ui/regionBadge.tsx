// Huy hiệu vùng (cùng khung `head_<vùng>` vẽ ở đầu lối trong Làng) cho giao diện DOM — K-260101-399.
// Hình chữ cũ vẫn giữ chỗ nên dòng chữ không xê dịch; atlas chưa tải thì hiện chính nó.
import { useEffect, useState } from 'preact/hooks';
import { iconFrames, iconStyle, loadAtlasFrames, onIconsLoaded, type IconFrame } from '@/assets/iconFrames';

const ATLAS = 'props_village_floor';
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
export const regionBadgeFrame = (region: string): string | undefined => (REGIONS.includes(region) ? `head_${region}` : undefined);

export function RegionBadgeView({ icon, frame, size }: { icon: string; frame: IconFrame | undefined; size: number }) {
  return (
    <span aria-hidden="true" style={{ position: 'relative', display: 'inline-block' }}>
      <span style={frame ? { visibility: 'hidden' } : {}}>{icon}</span>
      {frame && <span class="icon" style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: `${-size / 2}px`, marginTop: `${-size / 2}px`, width: `${size}px`, height: `${size}px`, ...iconStyle(frame, size) }} />}
    </span>
  );
}

let asked = false;
export function RegionBadge({ region, icon, size }: { region: string; icon: string; size: number }) {
  const [, force] = useState(0);
  const name = regionBadgeFrame(region);
  useEffect(() => {
    const off = onIconsLoaded(() => force((n) => n + 1));
    if (name && !asked) {
      asked = true;
      void loadAtlasFrames([ATLAS]).then(() => {
        if (!iconFrames.has(`${ATLAS}/${name}`)) asked = false; // mất mạng: lần mở sau thử lại
      });
    }
    return off;
  }, [name]);
  return <RegionBadgeView icon={icon} frame={name ? iconFrames.get(`${ATLAS}/${name}`) : undefined} size={size} />;
}
