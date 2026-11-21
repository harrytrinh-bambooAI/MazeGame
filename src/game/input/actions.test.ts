// D5 (Docs/platform/MOBILE.md): mọi thao tác bàn phím (trừ công cụ dev/cheat) phải có đường chạm tương ứng.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_BINDINGS, HUD_SHORTCUTS, TOUCH_PATHS } from './actions';

const src = (f: string) => readFileSync(join(__dirname, f), 'utf8');

describe('mọi phím có đường chạm', () => {
  it('mỗi Action trong DEFAULT_BINDINGS có phần tử chạm', () => {
    for (const a of Object.keys(DEFAULT_BINDINGS)) expect(TOUCH_PATHS[a as keyof typeof TOUCH_PATHS], a).toMatch(/^touch-/);
  });

  it('mỗi phím tắt HUD (trừ dev) có phần tử chạm', () => {
    for (const s of HUD_SHORTCUTS) {
      if ('dev' in s && s.dev) continue;
      expect(TOUCH_PATHS[s.id as keyof typeof TOUCH_PATHS], s.key).toMatch(/^touch-/);
    }
  });

  it('HudScene chỉ đăng ký phím tắt có trong HUD_SHORTCUTS (thêm phím mới phải khai báo + có nút chạm)', () => {
    const hud = src('../scenes/HudScene.ts');
    const literal = [...hud.matchAll(/keydown-([A-Z0-9]+)/g)].map((m) => m[1]);
    expect(literal, 'đăng ký phím trực tiếp — dùng HUD_SHORTCUTS').toEqual([]);
    const viaTable = [...hud.matchAll(/keydown-\$\{shortcut\('(\w+)'\)\}/g)].map((m) => m[1]);
    expect(new Set(viaTable)).toEqual(new Set(HUD_SHORTCUTS.map((s) => s.id)));
  });

  it('InputMap gắn mọi Action vào bàn phím, TouchControls tạo đủ phần tử chạm', () => {
    const im = src('InputMap.ts');
    for (const a of Object.keys(DEFAULT_BINDINGS).filter((x) => !['up', 'down', 'left', 'right'].includes(x))) expect(im, a).toContain(`action === '${a}'`);
    const tc = src('TouchControls.ts');
    // Mỗi đường chạm được tạo qua TOUCH_PATHS.<id> (không viết tay testid).
    const ids = new Set(Object.values(TOUCH_PATHS));
    for (const id of ids) {
      const keys = Object.entries(TOUCH_PATHS).filter(([, v]) => v === id).map(([k]) => k);
      expect(keys.some((k) => tc.includes(`TOUCH_PATHS.${k}`)), id).toBe(true);
    }
  });
});
