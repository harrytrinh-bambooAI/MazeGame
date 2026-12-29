import { expect, test } from '@playwright/test';
import { engEvents, hostHit, machine, startLanServer, startRoom, type LanServer } from './lanlib';

let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });

test('thăm dò: 2 máy mới, nghề khác nhau, sự kiện eng', async ({ browser }) => {
  const A = await machine(browser, 'Sua', relay, { cls: 'guardian', level: 22, flags: ['story:TL-guardian-10', 'tal:guardian:khien_day_len.t1', 'mastery:guardian:khien_day_len:2'] });
  const B = await machine(browser, 'Kem', relay, { cls: 'mage', level: 22, flags: ['story:TL-mage-10', 'tal:mage:set_nhay.t1', 'mastery:mage:set_nhay:3'], size: { width: 932, height: 430 } });
  await startRoom(A, [B]);
  await hostHit(A, 0); await hostHit(A, 1);
  await A.page.waitForTimeout(1000);
  console.log('B eng', JSON.stringify(engEvents(B)));
  console.log('A eng(self frames)', JSON.stringify(engEvents(A)));
  console.log('B frames', B.frames.length, 'relay', B.relay.length);
  console.log('errs', JSON.stringify([A.errors, B.errors]));
  expect(1).toBe(1);
});
