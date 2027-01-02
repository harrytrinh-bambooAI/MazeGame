// Chơi chung 3 người qua LAN (Giai đoạn 2): relay thật (tools/lan-server.mjs, cổng ngẫu nhiên) + 3 trình duyệt (2 điện thoại 667×375 · 932×430, 1 máy tính)
// tạo/vào phòng, bắt đầu một màn rừng, đi, đánh, bé ngã → đỡ dậy, nút Giúp, rớt mạng/nối lại, tới cổng ra. Ảnh ở test-results-stage2/shots/.
// Chạy: npx playwright test -c playwright.stage2.config.ts --workers=1 tests/e2e/lan_party.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';


let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  lane?: Awaited<ReturnType<typeof pickOtherLane>>; // AC-092-5-5: kết quả đổi Lối
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
  touch: boolean;
}

type PartyView = NonNullable<ReturnType<NonNullable<Window['__mca']>['party']>>;
const view = (p: Player) => p.page.evaluate(() => window.__mca!.party()) as Promise<PartyView | null>;
const shot = (p: Player, name: string) => p.page.screenshot({ path: `test-results-stage2/shots/${p.name}-${p.size.width}x${p.size.height}-${name}.png` });

const lobbyUrl = () => `/?res=1&lobby&lan=127.0.0.1:${relay.port}`;
const PARTY_CARDS = ['partyHelp', 'partyRevive'];

/** US-091-15: đặt TALENT_LIVE riêng từng máy bằng cách đổi module JSON mà Vite phục vụ (dạng `export const live = …`); máy tắt = "máy cũ" không có cờ `eng`. Từ REL-0.9.1 dữ liệu gốc đã `live = true` nên phải ÉP cả hai chiều (trước đây chỉ ép bật → ca AC-4 không còn tạo được máy cũ). */
async function liveTalents(ctx: BrowserContext, live: boolean) {
  await ctx.route(/\/content\/data\/talents\.json/, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace(/export const live = (true|false)/, `export const live = ${live}`) });
  });
}

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, touch: boolean, showCards = false, live?: boolean, otherLane = false): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  if (live !== undefined) await liveTalents(ctx, live);
  const page = await ctx.newPage();
  // ALL_TUTORIALS đã gồm 2 thẻ chơi chung (K-161) → máy cần xem thẻ phải LOẠI chúng ra, không thì thẻ không bao giờ hiện.
  const seen = showCards ? ALL_TUTORIALS.filter((id) => !PARTY_CARDS.includes(id)) : ALL_TUTORIALS;
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1'); // hướng dẫn chơi cùng có e2e riêng (party_guide.spec.ts)
  }, seen);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  const lane = otherLane ? await pickOtherLane(page) : undefined; // còn ở Làng (store.charId có) → đổi Lối trước khi sang sảnh
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  return { ctx, page, name, size, touch, lane };
}

const tap = (p: Player, id: string) => (p.touch ? p.page.getByTestId(id).tap() : p.page.getByTestId(id).click());

/** Mọi nút cảm ứng đang hiện: không chồng nhau, nằm trong màn; nút Giúp ≥ 56 px. */
async function auditTouch(p: Player, label: string) {
  const r = await p.page.evaluate(() => {
    const rects = (window.__mca!.hud() as unknown as { touchUi: { buttonRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] } }).touchUi.buttonRects();
    const bad: string[] = [];
    for (const a of rects) {
      if (a.r.x < -0.5 || a.r.y < -0.5 || a.r.x + a.r.w > innerWidth + 0.5 || a.r.y + a.r.h > innerHeight + 0.5) bad.push(`outside ${a.id}`);
      // Nút tròn: so khoảng cách tâm với tổng bán kính (khung vuông của hai nút kề trên cung J/K/L/Space chạm nhau ở góc nhưng hai hình tròn thì không).
      for (const b of rects) {
        if (a.id >= b.id) continue;
        const d = Math.hypot(a.r.x + a.r.w / 2 - (b.r.x + b.r.w / 2), a.r.y + a.r.h / 2 - (b.r.y + b.r.h / 2));
        if (d < (a.r.w + b.r.w) / 2 - 1) bad.push(`overlap ${a.id} × ${b.id}`);
      }
    }
    const help = rects.find((x) => x.id === 'touch-help');
    return { bad, help: help?.r ?? null, ids: rects.map((x) => x.id) };
  });
  expect(r.bad, label).toEqual([]);
  expect(r.help, `${label}: có nút Giúp`).not.toBeNull();
  expect(r.help!.w, `${label}: nút Giúp ≥ 56`).toBeGreaterThanOrEqual(55.5);
  expect(r.help!.h).toBeGreaterThanOrEqual(55.5);
}

const setInput = (p: Player, i: { mx?: number; my?: number; attack?: boolean; interact?: boolean; skill?: 'K' | 'L' | 'SPACE' | null } | null) =>
  p.page.evaluate((x) => window.__mca!.setInput(x ? { mx: 0, my: 0, attack: false, interact: false, ...x } : null), i);

test('LAN 3 người: bắt đầu, đi, đánh, ngã + đỡ dậy, Giúp, rớt/nối lại, ra cổng', async ({ browser }) => {
  test.setTimeout(420_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true);
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 }, true, true);
  const C = await newPlayer(browser, 'Kem', { width: 1280, height: 720 }, false);
  const all = [A, B, C];

  await test.step('sảnh: tạo phòng, vào, sẵn sàng, host bắt đầu', async () => {
    await tap(A, 'lobby-create');
    await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    for (const p of [B, C]) {
      await p.page.getByTestId(`room-card-${code}`).click();
      await expect(p.page.getByTestId('lobby-code')).toBeVisible();
    }
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    await tap(A, 'lobby-start');
  });

  await test.step('cả 3 vào cùng một màn rừng, thấy đủ 3 anh hùng', async () => {
    for (const p of all) await waitForMaze(p.page);
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
    const views = await Promise.all(all.map(view));
    expect(new Set(views.map((v) => v!.level)).size).toBe(1);
    expect(views[0]!.level.startsWith('gen:forest')).toBe(true);
    expect(views.map((v) => v!.role)).toEqual(['host', 'client', 'client']);
    expect(views.map((v) => v!.seat)).toEqual([0, 1, 2]);
    for (const v of views) expect(v!.heroes.length).toBe(3);
    // Quái rừng thật đánh bé đi lạc → bé ngã (không còn trong danh sách ghi công) làm ca "nhận phần" và ca Giúp lúc được lúc không: khoá đòn quái ngay từ đầu.
    await A.page.evaluate(() => window.__mca!.partyCalm());
  });

  await test.step('thẻ hướng dẫn bằng hình của đội (Sữa chưa xem): Giúp rồi Đỡ bạn dậy', async () => {
    await expect(B.page.getByTestId('tutorial-card')).toBeVisible({ timeout: 60_000 });
    await expect(B.page.getByTestId('tutorial-art')).toBeVisible();
    await expect(B.page.getByTestId('tutorial-card')).toContainText('🤝');
    await shot(B, '1-card-help');
    await B.page.getByTestId('tutorial-ok').click();
    await expect(B.page.getByTestId('tutorial-card')).toContainText('E', { timeout: 15_000 });
    await shot(B, '2-card-revive');
    await B.page.getByTestId('tutorial-ok').click();
    await expect(B.page.getByTestId('tutorial-card')).toHaveCount(0);
  });

  await test.step('HUD đội: nút Giúp (điện thoại, ≥ 56 px, không chồng nút), ô bạn đồng đội; máy tính cũng có nút (IN-51)', async () => {
    await auditTouch(A, 'A 667x375');
    await auditTouch(B, 'B 932x430');
    await expect(C.page.getByTestId('touch-help')).toBeVisible(); // IN-51: cụm nút hành động hiện ở MỌI máy (cả máy tính, chuột bấm được); phím F vẫn dùng
    for (const p of all) await shot(p, '3-start');
  });

  await test.step('đi: mỗi bạn đi một hướng; host và client thấy nhau di chuyển', async () => {
    const before = (await view(A))!.heroes;
    await setInput(A, { mx: 1 });
    await setInput(B, { my: 1 });
    await C.page.keyboard.down('a');
    // Máy tải nặng thì giờ game chạy chậm (delta bị chặn trần) → chờ tới khi cả 3 đã đi đủ xa, không đợi cố định 1,5 s.
    await A.page.waitForFunction((b) => {
      const h = window.__mca!.party()!.heroes;
      return h[0]!.x - b[0]!.x > 40 && h[1]!.y - b[1]!.y > 40 && h[2]!.x - b[2]!.x < -40;
    }, before, { timeout: 20_000 });
    await setInput(A, null);
    await setInput(B, null);
    await C.page.keyboard.up('a');
    await A.page.waitForTimeout(500);
    const hv = (await view(A))!.heroes;
    expect(hv[0]!.x - before[0]!.x).toBeGreaterThan(30);
    expect(hv[1]!.y - before[1]!.y).toBeGreaterThan(30);
    expect(hv[2]!.x - before[2]!.x).toBeLessThan(-30);
    // Client thấy host (Bơ) và bạn kia cùng chỗ (trong 40 px: nội suy trễ ~100 ms, đang đứng yên nên gần như 0).
    for (const p of [B, C]) {
      await p.page.waitForFunction((h) => window.__mca!.party()!.heroes.every((x, i) => Math.hypot(x.x - h[i]!.x, x.y - h[i]!.y) < 40), hv, { timeout: 10_000 });
    }
    for (const p of all) await shot(p, '4-moved');
  });

  await test.step('đánh: Kem (bàn phím J) đánh → host thấy chỗ 2 vào trạng thái đánh', async () => {
    await A.page.evaluate(() => {
      (window as unknown as { __atk: number }).__atk = 0;
      const m = window.__mca!.maze()!;
      m.events.on('prestep', () => {
        if (window.__mca!.party()?.heroes[2]?.state === 'attack') (window as unknown as { __atk: number }).__atk++;
      });
    });
    // Giữ J tới khi host thấy đánh (bấm nhả tức thì có thể rơi giữa hai nhịp gửi input); máy tải nặng nuốt keydown thì nhả rồi giữ lại.
    const atk = () => A.page.evaluate(() => (window as unknown as { __atk: number }).__atk);
    for (let k = 0; k < 4 && (await atk()) === 0; k++) {
      await C.page.keyboard.down('j');
      await expect.poll(atk, { timeout: 3000 }).toBeGreaterThan(0).catch(() => undefined);
      await C.page.keyboard.up('j');
    }
    expect(await atk()).toBeGreaterThan(0);
    await C.page.waitForTimeout(400);
    await shot(C, '5-attack');
  });

  await test.step('tiến trình riêng từng bé: hạ một con quái → mỗi máy tự nhận EXP/vàng của mình đúng một lần', async () => {
    const mine = (p: Player) => p.page.evaluate(() => {
      const st = window.__mca!.state() as { exp: number; gold: number };
      return { exp: st.exp, gold: st.gold };
    });
    const before = await Promise.all(all.map(mine));
    // Bé ngã không nằm trong danh sách ghi công (đúng luật) → chờ bé nào đang ngã tự dậy (12 s giờ game) rồi mới hạ quái, không thì ca này lúc được lúc không.
    await A.page.waitForFunction(() => window.__mca!.party()!.heroes.every((h) => h.state !== 'down' && !h.removed), null, { timeout: 60_000 });
    await A.page.evaluate(() => window.__mca!.partyCalm()); // quái mới hồi từ lúc vào ván cũng ngừng đánh
    expect(await A.page.evaluate(() => window.__mca!.partyKill())).toBe(1);
    for (let i = 0; i < 3; i++) {
      await expect.poll(async () => (await mine(all[i]!)).exp + (await mine(all[i]!)).gold, { timeout: 10_000, message: `${all[i]!.name} nhận phần của mình` }).toBeGreaterThan(before[i]!.exp + before[i]!.gold);
    }
    console.log('resyncs', JSON.stringify(await Promise.all(all.map((p) => p.page.evaluate(() => window.__mca!.party()!.stats)))));
    await A.page.waitForTimeout(1500); // chờ ảnh đầy đủ định kỳ / sự kiện lặp: không được cộng lần hai
    const after = await Promise.all(all.map(mine));
    await A.page.waitForTimeout(1500);
    const later = await Promise.all(all.map(mine));
    expect(later).toEqual(after);
  });

  await A.page.evaluate(() => window.__mca!.partyCalm()); // phần ngã/cứu/Giúp/rớt mạng/cổng kiểm cơ chế, không kiểm né quái
  await test.step('bé ngã 💤 → camera sang bạn → Kem giữ E cạnh bạn → dậy', async () => {
    // Gom đội về một chỗ gần nhau (host dịch chuyển trong test) rồi cho Sữa (chỗ 1) ngã.
    const h0 = (await view(A))!.heroes[0]!;
    const tx = Math.floor(h0.x / 64);
    const ty = Math.floor(h0.y / 64);
    await A.page.evaluate(([x, y]) => {
      window.__mca!.partyMove(1, x!, y!);
      window.__mca!.partyMove(2, x!, y!);
    }, [tx, ty]);
    await A.page.waitForTimeout(400);
    await A.page.evaluate(() => window.__mca!.partyDown(1));
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()!.heroes[1]!.state === 'down', null, { timeout: 10_000 });
    await B.page.waitForFunction(() => window.__mca!.party()!.camSeat !== 1, null, { timeout: 15_000 }); // Sữa ngã: camera theo bạn
    await shot(A, '6-down-host');
    await shot(B, '6-down-self-camera-on-mate');
    await shot(C, '6-down-desktop');
    // Kem (máy tính) giữ E ~2 giây
    await C.page.keyboard.down('e');
    for (let k = 0; k < 4; k++) {
      const ok = await C.page.waitForFunction(() => window.__mca!.party()!.heroes[1]!.reviveMs > 200 || window.__mca!.party()!.heroes[1]!.state !== 'down', null, { timeout: 3000 }).then(() => true, () => false);
      if (ok) break;
      await C.page.keyboard.up('e'); // máy tải nặng có thể nuốt keydown: nhả rồi giữ lại
      await C.page.waitForTimeout(200);
      await C.page.keyboard.down('e');
    }
    await C.page.waitForFunction(() => window.__mca!.party()!.heroes[1]!.reviveMs > 200 || window.__mca!.party()!.heroes[1]!.state !== 'down', null, { timeout: 8000 });
    await shot(C, '7-reviving-ring');
    await A.page.waitForTimeout(150);
    await shot(A, '7-reviving-ring-host');
    await C.page.waitForFunction(() => window.__mca!.party()!.heroes[1]!.state !== 'down', null, { timeout: 8000 });
    await C.page.keyboard.up('e');
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()!.heroes[1]!.state !== 'down', null, { timeout: 8000 });
    await shot(B, '8-revived');
  });

  await test.step('Giúp: Kem (F) cho Sữa uống bình; Bơ (nút 🤝 cảm ứng) cho Kem; bình bị trừ ở máy người cho', async () => {
    const potions = (p: Player) => p.page.evaluate(() => window.__mca!.maze()!.potionCount());
    const c0 = await potions(C);
    const a0 = await potions(A);
    expect(c0).toBeGreaterThan(0);
    await A.page.evaluate(() => {
      window.__mca!.partyGather(); // trong tầm 5 ô, hết hồi chiêu, quái yên: bước Giúp xác định
      window.__mca!.partyHurt(1, 0.6);
    });
    await A.page.waitForTimeout(300);
    const hp0 = (await view(A))!.heroes[1]!.hp;
    // Máy tải nặng có thể nuốt một lần bấm: thử lại (host chặn bằng hồi chiêu nên không bao giờ trừ hai bình).
    // Điều kiện thử lại là bình CHƯA bị trừ, không phải máu chưa tăng: máu Sữa tự hồi dần nên có thể vượt hp0 mà chưa hề có lần Giúp nào.
    for (let k = 0; k < 4 && (await potions(C)) === c0; k++) {
      await C.page.keyboard.down('f');
      await C.page.waitForTimeout(120);
      await C.page.keyboard.up('f');
      await C.page.waitForTimeout(1500);
    }
    await expect.poll(async () => (await view(A))!.heroes[1]!.hp, { timeout: 8000 }).toBeGreaterThan(hp0);
    await expect.poll(() => potions(C), { timeout: 8000 }).toBe(c0 - 1);
    await shot(B, '9-helped');
    // Bơ giúp Kem bằng nút chạm
    await A.page.evaluate(() => {
      window.__mca!.partyGather();
      window.__mca!.partyHurt(2, 0.6);
    });
    try {
      await expect(A.page.getByTestId('touch-help')).toHaveClass(/ready/, { timeout: 20_000 });
    } catch (e) {
      console.log('HELP-DIAG', await A.page.evaluate(() => ({ glyph: document.querySelector('[data-testid=touch-help] .tb-key')?.textContent, hs: window.__mca!.party()!.heroes, potions: window.__mca!.maze()!.potionCount() })));
      throw e;
    }
    await shot(A, '10-help-button-ready');
    const kem0 = (await view(A))!.heroes[2]!.hp;
    await A.page.getByTestId('touch-help').tap();
    await expect.poll(async () => (await view(A))!.heroes[2]!.hp, { timeout: 8000 }).toBeGreaterThan(kem0);
    await expect.poll(() => potions(A), { timeout: 8000 }).toBe(a0 - 1);
    await expect(A.page.getByTestId('touch-help')).not.toHaveClass(/ready/); // đang hồi chiêu
    await shot(A, '11-help-cooldown');
  });

  await test.step('Sữa rớt mạng: các bạn thấy 📡 (bé đứng chờ), nối lại → nhận ảnh đầy đủ, khớp host', async () => {
    // Cờ "đã thấy chỗ Sữa bị gỡ" đặt ngay trong vòng sim của host (nối lại nhanh thì poll ngoài trang có thể bỏ lỡ).
    await A.page.evaluate(() => {
      (window as unknown as { __lost: boolean }).__lost = false;
      window.__mca!.maze()!.events.on('prestep', () => {
        if (window.__mca!.party()?.heroes[1]?.removed) (window as unknown as { __lost: boolean }).__lost = true;
      });
    });
    await B.page.evaluate(() => window.__mca!.partyDrop());
    await B.page.waitForFunction(() => window.__mca!.party()!.net !== 'ok', null, { timeout: 5000 });
    await A.page.waitForFunction(() => (window as unknown as { __lost: boolean }).__lost, null, { timeout: 15_000 });
    await shot(A, '12-mate-lost');
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'ok', null, { timeout: 20_000 });
    await A.page.waitForFunction(() => !window.__mca!.party()!.heroes[1]!.removed, null, { timeout: 10_000 });
    await B.page.waitForTimeout(800);
    const hv = (await view(A))!.heroes;
    await B.page.waitForFunction((h) => window.__mca!.party()!.heroes.every((x, i) => Math.hypot(x.x - h[i]!.x, x.y - h[i]!.y) < 60), hv, { timeout: 10_000 });
    await shot(B, '13-rejoined');
  });

  await test.step('cả đội ra cổng: một bé bấm E chưa đủ → chờ; đủ cả đội → mọi máy thấy màn thắng', async () => {
    const exit = await A.page.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      const e = w.exits[0]!;
      return { tx: e.tx, ty: e.ty };
    });
    // Đưa hai bé tới cổng, Kem ở xa → Bơ bấm E: chưa qua màn.
    await A.page.evaluate(([x, y]) => {
      window.__mca!.partyMove(0, x!, y! + 1);
      window.__mca!.partyMove(1, x!, y! + 1);
    }, [exit.tx, exit.ty]);
    await A.page.waitForTimeout(500);
    await setInput(A, { interact: true });
    await A.page.waitForTimeout(600);
    expect((await A.page.evaluate(() => window.__mca!.state() as { screen: string })).screen).toBe('playing');
    await A.page.evaluate(([x, y]) => window.__mca!.partyMove(2, x!, y! + 1), [exit.tx, exit.ty]);
    await A.page.waitForTimeout(500);
    for (let k = 0; k < 8; k++) {
      // Quái còn sống có thể hất bé ra khỏi cổng: đặt lại cả đội ở cổng trước mỗi lần bấm.
      await A.page.evaluate(([x, y]) => [0, 1, 2].forEach((i) => window.__mca!.partyMove(i, x!, y! + 1)), [exit.tx, exit.ty]);
      await A.page.waitForTimeout(150);
      await setInput(A, { interact: true });
      await A.page.waitForTimeout(250);
      await setInput(A, null);
      if ((await A.page.evaluate(() => window.__mca!.state() as { screen: string })).screen === 'victory') break;
      await A.page.waitForTimeout(250);
    }
    for (const p of all) await p.page.waitForFunction(() => (window.__mca!.state() as { screen: string }).screen === 'victory', null, { timeout: 15_000 });
    for (const p of all) await shot(p, '14-victory');
  });

  for (const p of all) await p.ctx.close();
});

/** Phòng 2 bé: A tạo, B vào, A bắt đầu; trả cả hai ở trong ván. */
async function twoInMaze(browser: Browser, liveA: boolean, liveB: boolean, laneA = false, laneB = false) {
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true, false, liveA, laneA);
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 }, true, false, liveB, laneB);
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok');
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId(`room-card-${code}`).click();
  await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
  await tap(A, 'lobby-start');
  for (const p of [A, B]) await waitForMaze(p.page);
  for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
  await A.page.evaluate(() => window.__mca!.partyCalm());
  return { A, B };
}

test('US-091-15 · AC-1/6: 2 máy có cờ `eng` → host có cỗ máy cho cả 2 ghế, khách là World phản chiếu, rớt/nối lại giữ nguyên', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B } = await twoInMaze(browser, true, true);
  const hv = (await view(A))!;
  expect(hv.role).toBe('host');
  expect(hv.eng, 'host có cỗ máy').not.toBeNull();
  expect(hv.eng!.length).toBe(2);
  expect(hv.eng!.every((k) => typeof k === 'string')).toBe(true); // mỗi ghế có Lối (T0 mặc định)
  expect((await view(B))!.eng, 'khách không chạy lại sim').toBeNull();
  await B.page.evaluate(() => window.__mca!.partyDrop(1500)); // rớt mạng rồi nối lại giữa ván
  await B.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
  await A.page.waitForTimeout(1500);
  expect((await view(A))!.eng).toEqual(hv.eng); // loadout ghế khớp sau nối lại
  expect((await view(B))!.heroes.length).toBe(2);
  await A.ctx.close();
  await B.ctx.close();
});

test('US-091-15 · AC-4: một máy cũ (không cờ `eng`) → cỗ máy tắt cho cả ván, vẫn chơi được, không treo', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B } = await twoInMaze(browser, true, false);
  const t0 = (await view(A))!.time;
  await A.page.waitForFunction((t) => window.__mca!.party()!.time > t + 1500, t0, { timeout: 30_000 });
  const hv = (await view(A))!;
  expect(hv.eng, 'tắt cho cả ván').toBeNull();
  expect(hv.net).toBe('ok');
  expect((await view(B))!.heroes.length).toBe(2);
  await setInput(A, { mx: 1 });
  await B.page.waitForFunction((x) => window.__mca!.party()!.heroes[0]!.x - x > 40, hv.heroes[0]!.x, { timeout: 20_000 }); // khách vẫn thấy host đi: ván thường chạy
  await A.ctx.close();
  await B.ctx.close();
});

/** US-092-5: bé đổi sang Lối thứ 2 của nghề ở Làng (lệnh `talent.pick`, levelId 'village'). Trả kind cỗ máy [Lối cũ, Lối mới] + T0 còn trong save. */
async function pickOtherLane(page: Page) {
  return page.evaluate(async () => {
    const app = window.__mca!.app as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    const ch = () => app.service.view(app.store.get().charId).character;
    const branches: { laneId: string }[] = app.content.talents.trees.find((t: { classId: string }) => t.classId === ch().classId).branches;
    const kind = (id: string) => app.content.engines.lanes.find((l: { id: string }) => l.id === id).engine as string;
    const t0 = () => Object.keys(ch().flags).filter((f) => f.startsWith(`tal:${ch().classId}:`) && f.endsWith('.t0'));
    const old = branches[0]!.laneId; // mặc định: Lối đầu
    const next = branches[1]!.laneId;
    const before = t0();
    await app.cmd('talent.pick', { laneId: next, levelId: 'village' });
    return { kinds: [kind(old), kind(next)], before, after: t0(), next };
  });
}

test('US-092-5 · AC-092-5-5: bé đổi Lối ở Làng rồi vào ván chung → host dựng cỗ máy ghế đó theo Lối mới (eng đúng kind), ghế kia giữ Lối cũ', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B } = await twoInMaze(browser, true, true, false, true); // B (khách, ghế 1) đổi Lối ở Làng trước khi sang sảnh
  const r = B.lane!;
  expect(r.before.length, 'trước đổi: T0 Lối đầu (mặc định)').toBeLessThanOrEqual(1);
  expect(r.after, 'T0 chỉ còn của Lối mới').toEqual([expect.stringContaining(`${r.next}.t0`)]);
  const [oldKind, newKind] = r.kinds;
  expect(oldKind, 'hai Lối khác cỗ máy, nếu không ca không phân biệt được').not.toBe(newKind);
  const hv = (await view(A))!;
  expect(hv.eng, 'host có cỗ máy').not.toBeNull();
  expect(hv.eng, 'ghế 0 Lối cũ, ghế 1 Lối mới').toEqual([oldKind, newKind]);
  await A.ctx.close();
  await B.ctx.close();
});

test('US-092-5 · AC-092-5-5: đổi Lối nhưng có một máy cũ vào ván → cỗ máy tắt cả ván (luật 0.9.1)', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B } = await twoInMaze(browser, true, false, true, false); // máy A (có cờ) đổi Lối, máy B là máy cũ
  const t0 = (await view(A))!.time;
  await A.page.waitForFunction((t) => window.__mca!.party()!.time > t + 1500, t0, { timeout: 30_000 });
  expect((await view(A))!.eng, 'tắt cho cả ván').toBeNull();
  await A.ctx.close();
  await B.ctx.close();
});
