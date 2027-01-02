// K-260101-57c: đang xem sảnh (chưa vào phòng) mà đổi nhân vật / bản đồ thì KHÔNG gửi tin phòng lên relay (relay trả `bad` → bé thấy «⚠️ Lỗi»).
import { afterEach, beforeEach, expect, it } from 'vitest';
import { startLanServer, type LanServer } from '../lan-server.mjs';
import { LanSession } from '../../src/net/session';

let srv: LanServer;
let s: LanSession;
async function until(cond: () => boolean, what: string, ms = 3000) {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`timeout: ${what}`);
    await new Promise((r) => setTimeout(r, 15));
  }
}
beforeEach(async () => {
  srv = await startLanServer({ port: 0, host: '127.0.0.1' });
});
afterEach(async () => {
  s.leave();
  await srv.close();
});

it('đổi nhân vật và chọn bản đồ lúc xem sảnh: không có lỗi; vào phòng thì hồ sơ mới vẫn tới nơi', async () => {
  s = new LanSession({ url: `ws://127.0.0.1:${srv.port}/lan`, WebSocketCtor: WebSocket as never, hero: { cls: 'guardian', g: 'm', lv: 1 }, pingMs: 60_000 });
  const errors: string[] = [];
  s.subscribe(() => s.room.error && errors.push(s.room.error));
  s.browse();
  await until(() => s.connState === 'open', 'nối relay');
  s.setHero({ cls: 'mage', g: 'f', lv: 7 });
  s.setPick('forest');
  await new Promise((r) => setTimeout(r, 200));
  expect(errors).toEqual([]);
  s.create();
  await until(() => s.room.phase === 'lobby', 'tạo phòng');
  await until(() => s.room.members[0]?.hero?.cls === 'mage', 'hồ sơ mới trong phòng');
});
