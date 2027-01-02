// K-260101-399: mọi chỗ vẽ hình vùng dùng huy hiệu trên lối; hình lùi của Đầm Lầy là 🍄.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { QUEST_REGION_ICON } from '@/app/questBoardApi';
import type { IconFrame } from '@/assets/iconFrames';
import { RegionBadgeView, regionBadgeFrame } from './regionBadge';

/* eslint-disable @typescript-eslint/no-explicit-any -- soi cây vnode */
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const atlas = JSON.parse(readFileSync('public/assets/atlases/props_village_floor.json', 'utf8')) as { frames: Record<string, unknown> };
const f: IconFrame = { url: 'a.png', x: 0, y: 0, w: 128, h: 128, sheetW: 256, sheetH: 256 };

describe('huy hiệu vùng trong giao diện', () => {
  it('5 vùng có khung trên lối, Làng giữ 🏠', () => {
    for (const r of REGIONS) expect(atlas.frames[regionBadgeFrame(r)!], r).toBeTruthy();
    expect(regionBadgeFrame('village')).toBeUndefined();
  });
  it('hình lùi của Đầm Lầy là 🍄', () => {
    expect(QUEST_REGION_ICON['mist_swamp']).toBe('🍄');
  });
  it('có khung: chữ hình vẫn giữ chỗ (ẩn), huy hiệu đè lên; chưa có khung: hiện hình lùi', () => {
    const on: any = RegionBadgeView({ icon: '🍄', frame: f, size: 20 });
    const [ghost, badge] = on.props.children;
    expect(ghost.props.style.visibility).toBe('hidden');
    expect(ghost.props.children).toBe('🍄');
    expect(badge.props.style.position).toBe('absolute');
    const off: any = RegionBadgeView({ icon: '🍄', frame: undefined, size: 20 });
    expect(off.props.children[0].props.style.visibility).toBeUndefined();
    expect(off.props.children[1]).toBeFalsy();
  });
});
