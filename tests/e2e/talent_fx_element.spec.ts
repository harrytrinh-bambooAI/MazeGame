import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251229-349 · US-092-17: AC-092-17-3 (icon + họ hình fxPrefix theo hệ), AC-092-17-8 (vòng Khiên Bùng màu Kim cyan, không vàng).
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function play(page: Page, cls: string) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 12');`);
  await app(page, `await app.play('${id}', 'gen:forest:p349-${cls}');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
}

/** Đánh 1 đòn cỗ máy ở tầng `tier` bằng kiểu vẽ lấy từ dữ liệu hệ; trả clip mới sinh + chữ số gộp + kiểu. */
const HIT = (cls: string, tier: number) => `(async () => {
  const { engineStyleOf } = await import(/* @vite-ignore */ ['', 'src', 'game', 'view', 'engineFxView.ts'].join('/'));
  const m = window.__mca.maze();
  const st = { ...engineStyleOf(window.__mca.app.content, '${cls}'), tier: ${tier} };
  const before = new Set(m.children.list);
  // Chữ nổi dùng lại đối tượng Text trong hồ (FxView.number tái dùng số đã tắt): nhận diện số mới bằng 'seq' tăng dần, không bằng "đối tượng mới" (K-251231-546, BUG-K543-02).
  const seq0 = Math.max(0, ...m.children.list.filter((o) => o.type === 'Text').map((o) => (o.getData('seq') ?? 0)));
  m.engineFx.hit({ uid: 1, damage: 10, x: 400, y: 400 }, st, performance.now());
  // Clip T1+ của hệ không lặp (~500 ms) và tự huỷ khi xong: đọc ngay sau đòn, không chờ (K-251229-378).
  const anims = m.children.list.filter((o) => o.type === 'Sprite' && !before.has(o)).map((o) => o.anims.currentAnim?.key ?? '');
  await new Promise((r) => setTimeout(r, 450));
  m.engineFx.update(performance.now());
  const texts = m.children.list.filter((o) => o.type === 'Text' && o.active && ((o.getData('seq') ?? 0)) > seq0).map((o) => o.text);
  return { st, anims, texts };
})()`;

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`US-092-17 hệ ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });

    for (const [cls, el] of [['guardian', 'kim'], ['mage', 'set'], ['ranger', 'thucvat']] as const) {
      test(`AC-092-17-3 · ${cls}: họ hình theo fxPrefix + icon Lối trong hệ ${el} từ T1, cỡ theo tầng`, async ({ page }) => {
        await play(page, cls);
        const es = await app<{ icons: string[]; fxPrefix: string }>(page, `return app.content.engines.elementStyles['${el}'];`);
        const t0 = await page.evaluate(HIT(cls, 0)) as { st: { icon: string; fxPrefix: string }; anims: string[]; texts: string[] };
        const t1 = await page.evaluate(HIT(cls, 1)) as { texts: string[] };
        const t4 = await page.evaluate(HIT(cls, 4)) as { anims: string[]; texts: string[] };
        expect(t0.st.fxPrefix).toBe(es.fxPrefix);
        // FX-PROGRESSION-094 §4.1–4.2: icon theo Lối (một trong icon của hệ) và chỉ đứng trước số từ T1; T0 chỉ hạt.
        expect(es.icons).toContain(t0.st.icon);
        expect(t0.texts.some((t) => t.startsWith(t0.st.icon)), `T0 không icon: ${t0.texts}`).toBe(false);
        expect(t1.texts.some((t) => t.startsWith(t0.st.icon)), `T1 có icon: ${t1.texts}`).toBe(true);
        expect(t0.anims.some((a) => a.includes(`${es.fxPrefix}10`)), `T0 clip ${t0.anims}`).toBe(true);
        expect(t4.anims.some((a) => a.includes(`${es.fxPrefix}50`)), `T4 clip ${t4.anims}`).toBe(true);
      });
    }

    test('AC-092-17-8 · Khiên Bùng: vòng khiên tô màu Kim cyan, không vàng', async ({ page }) => {
      await play(page, 'guardian');
      const r = await page.evaluate(async () => {
        const m = window.__mca!.maze() as any;
        const h = m.world.heroes[0];
        h.starShieldFx = 'kit_guardian_kim_50';
        h.starShieldUntil = m.world.time + 5000;
        await new Promise((res) => setTimeout(res, 400));
        const s = m.heroView.shieldFx;
        const hex = window.__mca!.app.content.engines.elementStyles.kim.colors[0] as string;
        return { tint: s?.tintTopLeft as number, want: parseInt(hex.slice(1), 16), isFill: !!s?.tintFill, key: m.heroView.shieldKey as string };
      });
      expect(r.key).toBe('fx_skills.kit_guardian_kim_50.side');
      expect(r.isFill).toBe(true);
      expect(r.tint).toBe(r.want);
      expect(r.tint).not.toBe(0xffd23f);
      expect(r.want).toBe(0x2de2ff);
    });
  });
}
