// K-260101-453 (AC-VP-3-6, TC-103V-3-6-2): ngón đặt cách mép ô vật phẩm 2 px rồi kéo.
// Chromium «chỉnh đích chạm» giao pointerdown cho nút dù điểm nằm ngoài nút; điểm đó thuộc cần ảo nếu nằm trong vùng cần (nửa màn).
import { devices, expect, test } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';

const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;

for (const vp of [{ width: 1024, height: 768 }, { width: 1180, height: 820 }])
  for (const lefty of [false, true])
    test(`chạm-kéo cách mép ô 2 px, ${vp.width} ${lefty ? 'tay trái' : 'tay phải'}: trong vùng cần thì cần chạy, không dùng món`, async ({ browser }) => {
      test.setTimeout(240_000);
      const ctx = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: vp, screen: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
      await ctx.addInitScript(([ids, l]) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], touchLefty: l })), [ALL_TUTORIALS, lefty] as const);
      const p = await ctx.newPage();
      await p.goto('/?res=1');
      await p.getByTestId('register-name').fill('Kem');
      await submitCreate(p);
      await waitForMaze(p);
      const slots = ['touch-potion', 'touch-lantern'];
      for (const id of slots) await expect(p.getByTestId(id)).toHaveAttribute('data-item', /.+/, { timeout: 60_000 });
      const cdp = await ctx.newCDPSession(p);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 12, radiusY: 12 }] });
      const stick = () => p.evaluate(() => (window.__mca!.maze() as unknown as { input2: { touch: { active: boolean; mx: number } } }).input2.touch);
      const zone = (await p.getByTestId('touch-joystick').boundingBox())!;
      const wrong: string[] = [];
      for (const id of slots) {
        const b = (await p.getByTestId(id).boundingBox())!;
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        for (const [edge, x, y] of [['trái', b.x - 2, cy], ['phải', b.x + b.width + 2, cy], ['trên', cx, b.y - 2], ['dưới', cx, b.y + b.height + 2]] as const) {
          const inZone = x >= zone.x && x <= zone.x + zone.width;
          await touch('touchStart', x, y);
          await touch('touchMove', x - 60, y);
          const s = await stick();
          await touch('touchEnd');
          if (s.active !== inZone || (inZone && !(s.mx < 0))) wrong.push(`${id} ${edge}: trong vùng ${inZone}, cần ${s.active}`);
          await expect(p.getByTestId('touch-potion-pick')).toBeHidden();
          expect((await stick()).active, 'nhấc ngón thì cần nhả').toBe(false);
        }
      }
      expect(wrong).toEqual([]);
      await ctx.close();
    });
