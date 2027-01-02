import { expect, type Page } from '@playwright/test';

/** Tạo nhân vật Hộ vệ chỉ bằng bàn phím (CORE-01) và vào màn đầu. */
export const ALL_TUTORIALS = [
  'move', 'telegraph', 'loot', 'skillK', 'night', 'shop', 'autosell', 'workshop', 'pet',
  'hazard', 'bridge', 'lightchain', 'conveyor', 'fogLamp', 'rotor', 'sequence', 'spawner', 'anchor', 'pistonLever', 'rotroom', 'minecart', 'skillPages', 'variantBook', 'runeSlot', 'layers', 'station', 'collection', 'partyHelp', 'partyRevive',
];

/** Đánh dấu đã xem mọi hướng dẫn (test tập trung vào chức năng khác). */
export async function skipTutorials(page: Page) {
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
}

/** Sửa một dòng ngay trong tệp vite trả cho trang (mã trên đĩa không đổi); không thấy dòng thì bài đỏ. */
async function patchSource(page: Page, url: string, from: RegExp, to: string) {
  await page.route(url, async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const out = body.replace(from, to);
    expect(out, `không thấy ${from} trong ${url}`).not.toBe(body);
    await route.fulfill({ response: res, body: out });
  });
}
export type ClassFlag = 'cls2' | 'cls3' | 'cls4';
/** Tắt từng nghề như bản phát hành sẽ tắt: đổi đúng dòng `CLASS_OPEN` của nó thành false. */
export async function closeClasses(page: Page, ...flags: ClassFlag[]) {
  await page.route('**/src/domain/commands/heroCommands.ts*', async (route) => {
    const res = await route.fetch();
    let body = await res.text();
    for (const f of flags) {
      const out = body.replace(new RegExp(`\\b${f}: true`), `${f}: false`);
      expect(out, `không thấy dòng ${f}`).not.toBe(body);
      body = out;
    }
    await route.fulfill({ response: res, body });
  });
}
/** Cờ như trước 1.0.0, cho bài của màn tạo một bước: không đổi nghề, ba nghề mới chỉ mở bằng `?clsN`. */
export async function flagsBefore100(page: Page) {
  await patchSource(page, '**/src/app/App.ts*', /HERO_PICK_LIVE = true/, 'HERO_PICK_LIVE = false');
  await closeClasses(page, 'cls2', 'cls3', 'cls4');
}

export async function newGameByKeyboard(page: Page, name = 'Bao', opts: { tutorials?: boolean; query?: string } = {}) {
  if (!opts.tutorials) await skipTutorials(page);
  await page.goto(`/?res=1${opts.query ?? ''}`);
  // Lần tải đầu vite còn biên dịch: chờ đúng trạng thái (heading hiện), không dựa 5 s mặc định khi máy tải cao.
  // Đăng ký chỉ cần tên: ô tên tự focus, nghề mặc định Hộ vệ → gõ tên, Enter (bước chọn bé), Enter trên «▶ Chơi» (bước chọn nghề).
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 30_000 });
  await page.keyboard.type(name);
  const twoStep = (await page.getByTestId('next-step').count()) > 0;
  await page.keyboard.press('Enter');
  if (twoStep) await page.getByTestId('start').press('Enter');
  await waitForMaze(page);
}

export async function waitForMaze(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
}

export const state = (page: Page) =>
  page.evaluate(() => window.__mca!.state() as { screen: string; hero: { hp: number; keys: number; state: string } | null; enemies: number; gold: number; level: number });

export type ClassName = 'guardian' | 'ranger' | 'mage' | 'assassin' | 'alchemist' | 'beastmaster';
/** Màn một bước cũ: chọn Xạ thủ ra bé Bơ nam, Pháp sư ra Kem nữ. Màn hai bước phải chọn đúng bé đó để giữ hình và giới như bài đã viết. */
const KID_OF: Partial<Record<ClassName, 'bo' | 'kem'>> = { ranger: 'bo', mage: 'kem' };

/** Đã gõ tên ở màn tạo bé: đi nốt tới khi bấm «▶ Chơi» (bước chọn bé → bước chọn nghề), đúng kiểu nhập của bài. Không truyền `cls` = Hộ vệ mặc định. */
export async function submitCreate(page: Page, how: 'enter' | 'click' | 'tap' = 'enter', cls?: ClassName) {
  const press = (id: string) => (how === 'tap' ? page.getByTestId(id).tap() : page.getByTestId(id).click());
  const kid = cls && KID_OF[cls];
  if (kid) await press(`kid-${kid}`);
  if (how === 'enter') await page.getByTestId('register-name').press('Enter');
  else await press('next-step');
  if (cls) await press(`class-${cls}`);
  if (how === 'enter') await page.getByTestId('start').press('Enter');
  else await press('start');
}
/** Bài cũ chọn thẻ nghề theo tên hiện. */
export const CLASS_BY_NAME: Record<string, ClassName> = { 'Hộ vệ': 'guardian', 'Xạ thủ': 'ranger', 'Pháp sư': 'mage', 'Sát Thủ': 'assassin', 'Dược Sĩ': 'alchemist', 'Gọi Thú': 'beastmaster' };

/** US-102: đội trưởng đổi trò trong phòng (nút ảnh trò → thẻ → ✔). */
export async function pickMode(page: Page, id: string) {
  await page.getByTestId('lobby-pick').click();
  await page.getByTestId(`mode-card-${id}`).click();
  await page.getByTestId('mode-ok').click();
}

/** US-102: đội trưởng đổi vùng 🌀 (nút ảnh vùng → ô vùng → ✔). */
export async function pickRegion(page: Page, id: string) {
  await page.getByTestId('lobby-place').click();
  await page.getByTestId(`lobby-region-${id}`).click();
  await page.getByTestId('region-ok').click();
}

/** US-102: các vùng đội trưởng chọn được (mở màn chọn vùng, đọc, ✔ giữ nguyên vùng đang chọn). */
export async function regionIds(page: Page) {
  await page.getByTestId('lobby-place').click();
  const ids = await page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['testid']!.replace('lobby-region-', '')));
  await page.getByTestId('region-ok').click();
  return ids;
}

/** Hạ máu còn `ratio` rồi chờ đứng yên: vừa vào màn, vài nhịp sau Làng mới hồi đầy máu, chạm bình lúc đó game báo «Máu đang đầy.». */
export const lowHp = async (page: Page, ratio: number) => {
  await page.waitForFunction(() => window.__mca!.maze()!.world.time > 1500, null, { timeout: 10_000 });
  await page.waitForFunction(
    async (r) => {
      const hero = () => window.__mca!.maze()!.world.hero;
      const hp = Math.max(1, Math.floor(hero().maxHp * r));
      hero().hp = hp;
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      return hero().hp <= hp;
    },
    ratio,
    { timeout: 10_000 },
  );
};
