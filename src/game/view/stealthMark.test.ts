import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// S96-11 AC-096-12-4/2: HUD ẩn chỉ icon, không chữ "giết", không số đếm ngược.
const src = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
describe('US-096-12 dấu ẩn', () => {
  it('0 chữ "giết" trong view/HUD', () => {
    expect(src('./ActorView.ts').toLowerCase()).not.toContain('giết');
    expect(src('../scenes/HudScene.ts').toLowerCase()).not.toContain('giết');
  });
  it('dấu 🌙 chỉ icon (không số giây), "?" là chữ duy nhất của quái mất dấu', () => {
    const hud = src('../scenes/HudScene.ts');
    const body = hud.slice(hud.indexOf('private updateStealthMark'), hud.indexOf('private updateLantern'));
    expect(body).toContain("domIcon('icons_skills', 'mark_stealth'");
    expect(body).not.toMatch(/Math\.ceil|\/ 1000/);
    expect(src('./ActorView.ts')).toContain("'mark_lost'");
  });
  it('mờ đúng 50 %', () => {
    expect(src('./ActorView.ts')).toContain('hidden ? 0.5 : 1');
  });
});
