import { test } from '@playwright/test';
import { ev, expect, markShot, newPlayer, rec, shot, sleep, PHONE, PHONE_L } from './common';
test('C22 chip Chơi cùng ở Hành trình', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const S of [PHONE, PHONE_L]) {
    const A = await newPlayer(browser, 'Bơ', S, { goLobby: false });
    await ev(A.page, 'app.openJourneys();');
    await expect(A.page.getByTestId('journey-party')).toBeVisible({ timeout: 15_000 });
    const info = await A.page.getByTestId('journey-party').evaluate((e) => ({ cls: e.className, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height), children: [...e.children].map((c) => c.tagName + '.' + c.className), op: getComputedStyle(e).opacity, filter: getComputedStyle(e).filter, dot: !!e.querySelector('[class*=dot],[class*=live],[class*=wait]') }));
    await markShot(A, '[data-testid=journey-party]', `TC-PARTY-22-7-1_journeys-${S.width}x${S.height}`);
    rec(`INFO-22-7 ${S.width}x${S.height}`, 'Pass', `chip journey-party (chưa nối phòng): ${JSON.stringify(info)}`);
    await A.ctx.close();
  }
});
