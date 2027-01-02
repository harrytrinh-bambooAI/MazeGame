// AC-103E-2-1 bản 3D (thẻ E3): vòng màu nằm trên đất, hình hệ trên đầu, không là con của mô hình nên đứng yên.
import { describe, expect, it, vi } from 'vitest';
import type * as THREE from 'three';
import { getContent } from '@/content';
import { elementMark } from '@/game/view/elementMarks';
import { elementBadge3 } from './actors';

describe('dấu hệ 3D', () => {
  it('vòng trên đất, hình trên đỉnh đầu', () => {
    vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ({ strokeText() {}, fillText() {} }) }) });
    const g = elementBadge3(elementMark({ elements: true, content: getContent() }, { def: { element: 'bang' } })!, 20, 1.2);
    const [ring, icon] = g.children as [THREE.Mesh, THREE.Sprite];
    expect(ring.rotation.x).toBeCloseTo(-Math.PI / 2);
    expect(icon.position.y).toBeGreaterThan(1.2);
    vi.unstubAllGlobals();
  });
});
