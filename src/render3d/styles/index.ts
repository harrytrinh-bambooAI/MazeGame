import { celStyle } from './cel';
import { paintedStyle } from './painted';
import type { StyleId, StyleModule } from './types';
import { voxelStyle } from './voxel';

export type { StyleId, StyleModule, Prim } from './types';

export const STYLES: Record<StyleId, StyleModule> = { cel: celStyle, voxel: voxelStyle, painted: paintedStyle };

export function styleFor(id: string | null | undefined): StyleModule {
  return STYLES[(id as StyleId) ?? 'cel'] ?? celStyle;
}
