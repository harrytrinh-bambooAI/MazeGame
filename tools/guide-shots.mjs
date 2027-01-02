#!/usr/bin/env node
// Chụp ảnh THẬT trong game cho tài liệu giới thiệu — `npm run guide:shots` (cần dev server; tự bật `vite --port 5199` nếu chưa chạy).
// Dùng hook dev `window.__mca` (src/game/dev/testHooks.ts) + bảng cheat (App.runCheat) + lệnh dev.grant, như các test e2e.
// Ảnh JPEG lưu ở Docs/guides/guide-shots/ kèm shots.json (chú thích tiếng Việt); `npm run guide` chỉ nhúng ảnh đã có (không cần mạng/dev server).
// Chạy một phần: `npm run guide:shots -- --only=boss,combat` (tên nhóm xem SCENES bên dưới). Ảnh nhóm khác giữ nguyên.

import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// GUIDE_OUT / GUIDE_PORT: chạy thử không đè ảnh sách đang lưu, không đụng cổng của phiên khác.
const OUT = process.env.GUIDE_OUT || join(ROOT, 'Docs/guides/guide-shots');
const PORT = Number(process.env.GUIDE_PORT || 5199);
const BASE = `http://localhost:${PORT}`;
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);
const QUALITY = 80;
const TUTORIALS = [
  'move', 'telegraph', 'loot', 'skillK', 'night', 'shop', 'autosell', 'workshop', 'pet', 'hazard', 'bridge', 'lightchain', 'conveyor', 'fogLamp', 'rotor',
  'sequence', 'spawner', 'anchor', 'pistonLever', 'rotroom', 'minecart', 'skillPages', 'variantBook', 'runeSlot', 'layers', 'station', 'collection',
];
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const REGION_VI = { forest: 'Rừng Đom Đóm', crystal_mine: 'Mỏ Pha Lê', mist_swamp: 'Đầm Lầy Sương', gear_citadel: 'Thành Cổ Bánh Răng', sun_moon_castle: 'Lâu Đài Nhật Nguyệt' };
const REGION_ENEMIES = {
  forest: ['moss_wolf', 'leaf_beetle', 'leaf_pangolin'],
  crystal_mine: ['golem_dam', 'tinh_the', 'golem_khien'],
  mist_swamp: ['nam_dam', 'nam_bao_tu', 'nam_lao'],
  gear_citadel: ['linh_cot', 'phao_banh_rang', 'linh_khien'],
  sun_moon_castle: ['long_giap', 'long_vuot', 'long_phun', 'long_khien'],
};

const meta = existsSync(join(OUT, 'shots.json')) ? JSON.parse(readFileSync(join(OUT, 'shots.json'), 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ dev server
async function up() {
  try {
    const r = await fetch(BASE);
    return r.ok;
  } catch {
    return false;
  }
}
let server = null;
if (!(await up())) {
  console.log(`… bật dev server vite :${PORT}`);
  server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
  for (let i = 0; i < 120 && !(await up()); i++) await sleep(500);
  if (!(await up())) throw new Error('Không bật được dev server');
}

// ------------------------------------------------------------------ tiện ích chụp
mkdirSync(OUT, { recursive: true });
async function shot(page, id, caption, opts = {}) {
  const file = `${id}.jpg`;
  await page.screenshot({ path: join(OUT, file), type: 'jpeg', quality: QUALITY, ...(opts.clip ? { clip: opts.clip } : {}) });
  const vp = opts.clip ?? page.viewportSize();
  meta[id] = { file, caption, group: opts.group ?? '', kind: opts.kind ?? 'desktop', w: vp.width, h: vp.height, ...(opts.extra ?? {}) };
  console.log(`  ✓ ${id}`);
}
const DESKTOP = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.25 };

async function newPage(browser, ctxOpts = DESKTOP, { tutorials = false, url = '/?res=2' } = {}) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.warn('  ! lỗi trang:', e.message));
  if (!tutorials) await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, musicVolume: 0, sfxVolume: 0 })), TUTORIALS);
  await page.goto(BASE + url);
  await page.waitForFunction(() => window.__mca?.app?.store.get().screen === 'title', null, { timeout: 30_000 });
  await page.addStyleTag({ content: '.debug-chip{display:none!important}' });
  await sleep(400);
  return { ctx, page };
}

/** Tạo nhân vật, bật cheat, đặt cấp + đồ. */
async function makeHero(page, { classId = 'guardian', gender = 'male', name = 'Bin', level = 1, gear = false, cheats = [] } = {}) {
  return page.evaluate(
    async ({ classId, gender, name, level, gear, cheats }) => {
      const app = window.__mca.app;
      const c = await app.createCharacter({ name, classId, gender });
      await app.service.openCharacter(c.id);
      app.store.set?.({ charId: c.id });
      app.enableCheats('MECUNG');
      if (level > 1) await app.runCheat(`cap ${level}`);
      if (gear) await app.runCheat('doxin');
      for (const l of cheats) await app.runCheat(l);
      return c.id;
    },
    { classId, gender, name, level, gear, cheats },
  );
}

async function play(page, levelId) {
  await page.evaluate(async (l) => {
    const app = window.__mca.app;
    await app.play(app.store.get().charId ?? app.character.id, l);
  }, levelId);
  await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, levelId, { timeout: 30_000 });
  await page.evaluate(() => window.__mca.god(true));
  await sleep(900);
}

/** Đưa anh hùng tới khoảng trống rộng nhất gần chỗ xuất phát (để quái/hiệu ứng có chỗ). */
async function openSpot(page, radius = 3) {
  return page.evaluate((R) => {
    const m = window.__mca.maze();
    const w = m.world;
    const h = window.__mca.heroTile();
    let best = null;
    const MX = Math.min(11, Math.floor(w.grid.w / 2) - 1);
    const MY = Math.min(7, Math.floor(w.grid.h / 2) - 1);
    for (let y = Math.max(R + 1, MY); y < w.grid.h - Math.max(R + 1, MY); y++)
      for (let x = Math.max(R + 1, MX); x < w.grid.w - Math.max(R + 1, MX); x++) {
        let ok = true;
        for (let dy = -R; dy <= R && ok; dy++) for (let dx = -R; dx <= R && ok; dx++) if (w.grid.isSolid(x + dx, y + dy)) ok = false;
        if (!ok) continue;
        const d = Math.abs(x - h.tx) + Math.abs(y - h.ty);
        if (!best || d < best.d) best = { x, y, d };
      }
    if (best) window.__mca.teleport(best.x, best.y);
    return best;
  }, radius);
}
async function openSpotAny(page, radius = 3) {
  for (let r = radius; r >= 1; r--) {
    const s = await openSpot(page, r);
    if (s) return s;
  }
  return null;
}

async function spawnAround(page, ids, spots) {
  await page.evaluate(
    ({ ids, spots }) => {
      const w = window.__mca.maze().world;
      const h = window.__mca.heroTile();
      spots.forEach(([dx, dy], i) => {
        const x = h.tx + dx;
        const y = h.ty + dy;
        if (!w.grid.isSolid(x, y)) w.spawnEnemy(ids[i % ids.length], x, y);
      });
    },
    { ids, spots },
  );
}

/** Chờ mô phỏng chạy thêm `ms` (thời gian trong game, không phụ thuộc tốc độ khung hình máy chụp). */
async function simWait(page, ms, maxReal = 8000) {
  const t0 = await page.evaluate(() => window.__mca.maze()?.world.time ?? 0);
  const end = Date.now() + maxReal;
  while (Date.now() < end) {
    const t = await page.evaluate(() => window.__mca.maze()?.world.time ?? 0);
    if (t - t0 >= ms) return;
    await sleep(15);
  }
}
const input = (page, i) => page.evaluate((i) => window.__mca.setInput(i), i);
const NO = { mx: 0, my: 0, attack: false, interact: false, skill: null };
async function press(page, patch, holdMs = 60) {
  await input(page, { ...NO, ...patch });
  await simWait(page, holdMs);
  await input(page, NO);
}
async function face(page, mx, my) {
  await input(page, { ...NO, mx, my });
  await simWait(page, 60);
  await input(page, NO);
}
/** Khung cắt (CSS px) quanh anh hùng, lệch `dx` ô sang phải; kẹp trong khung nhìn. */
async function heroClip(page, width, height, dx = 1.5) {
  const c = await page.evaluate((dx) => {
    const m = window.__mca.maze();
    const cam = m.cameras.main;
    const h = m.world.hero;
    const r = m.game.canvas.getBoundingClientRect();
    const k = r.width / m.scale.width;
    return { x: r.left + ((h.pos.x + dx * 64 - cam.worldView.x) * cam.zoom) * k, y: r.top + ((h.pos.y - 20 - cam.worldView.y) * cam.zoom) * k };
  }, dx);
  const vp = page.viewportSize();
  return { x: Math.round(Math.max(0, Math.min(vp.width - width, c.x - width / 2))), y: Math.round(Math.max(0, Math.min(vp.height - height, c.y - height / 2))), width, height };
}
/** Hạ mọi quái quanh anh hùng (bỏ qua khiên / biến hình) để dọn sân trước mỗi lần chụp. */
const clearEnemies = (page, tiles = 999) =>
  page.evaluate((t) => {
    const w = window.__mca.maze().world;
    const h = w.hero.pos;
    for (const e of w.enemies) {
      if (!e.alive || Math.hypot(e.pos.x - h.x, e.pos.y - h.y) > t * 64) continue;
      e.ward = 0;
      if (e.state === 'transform') e.setState('idle', w.time);
      w.hitEnemy(e, 1e9, e.pos, 0, 0, { ignoreShield: true });
    }
    return [w.enemies.length, w.enemies.filter((e) => e.alive).length];
  }, tiles).then((r) => (process.env.DBG && console.log('   clear', r), r));
const ALL_PACKS = 'xong MQ04-04 MQ08-04 MQ10-03';
const cheat = (page, line) => page.evaluate((l) => window.__mca.app.runCheat(l), line);
const dangers = (page) => page.evaluate(() => window.__mca.maze()?.world.dangers.length ?? 0);

// ------------------------------------------------------------------ cảnh
const SCENES = {
  async title(browser) {
    const { ctx, page } = await newPage(browser, DESKTOP, { url: '/?res=2&splash' });
    await page.getByTestId('splash').waitFor();
    await sleep(2600);
    await shot(page, 'title', 'Màn mở đầu có hoạt cảnh: logo, ba anh hùng và nút Bắt đầu.', { group: 'menu' });
    await page.getByTestId('splash-start').click();
    await page.getByTestId('register-name').waitFor();
    await page.keyboard.type('Bơ');
    await sleep(500);
    await shot(page, 'register', 'Tạo hồ sơ bước 1: đặt tên và chọn bé.', { group: 'menu' });
    await page.getByTestId('next-step').click();
    await page.getByTestId('class-ranger').click();
    await sleep(900);
    await shot(page, 'register-class', 'Tạo hồ sơ bước 2: chọn nghề rồi bấm Chơi.', { group: 'menu' });
    await ctx.close();
  },

  async village(browser) {
    const { ctx, page } = await newPage(browser);
    await makeHero(page, { classId: 'guardian', gender: 'male', name: 'Sữa', level: 12, gear: true });
    await page.evaluate(async () => window.__mca.app.enterVillage(window.__mca.app.character.id));
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
    await sleep(1200);
    await page.evaluate(() => window.__mca.teleport(13, 11));
    await sleep(1200);
    await shot(page, 'village', 'Làng Đom Đóm: bệ biểu tượng giữa làng, năm lối sáng tới năm cổng vùng, cư dân và các dịch vụ xung quanh.', { group: 'village' });
    // Thoại cốt truyện với Bác Lâm.
    await page.evaluate(() => window.__mca.app.startStory(window.__mca.app.character.id, 'MQ01-01'));
    await sleep(900);
    await shot(page, 'dialogue', 'Hội thoại cốt truyện với Bác Lâm — lời thoại lấy từ kịch bản đã duyệt.', { group: 'village' });
    await page.evaluate(() => window.__mca.app.closeDialogue?.());
    await sleep(400);
    // Hành trình (chọn vùng / hợp đồng).
    await page.evaluate(() => window.__mca.app.openJourneys('forest'));
    await sleep(900);
    await shot(page, 'journeys', 'Chọn hành trình: tiếp tục nhiệm vụ chính, hợp đồng vùng và độ khó.', { group: 'village' });
    await ctx.close();
  },

  async base(browser) {
    const { ctx, page } = await newPage(browser);
    await makeHero(page, {
      classId: 'mage', gender: 'female', name: 'Kem', level: 24, gear: true,
      cheats: ['vang 5000', 'do quyen truong 24 huyen thoai', 'do gay 22 hiem', 'do mu 20 tot', 'vatpham binh 6', 'manh 8', 'co workshop_unlocked', 'co recipe:moss_weapon', 'co recipe:moss_armor', 'co recipe:crystal_weapon', 'co recipe:crystal_helmet', 'co shop:open', 'trang 8', 'sach 1 1'],
    });
    const id = await page.evaluate(() => window.__mca.app.character.id);
    for (const [tab, name, cap] of [
      ['bag', 'bag', 'Balo: đồ tự vào túi, lọc theo loại, so sánh chỉ số và mặc ngay.'],
      ['shop', 'shop', 'Cửa hàng của Cô Bông: 8 món mỗi lần mở, ghim món muốn tích góp.'],
      ['craft', 'craft', 'Xưởng của Bác Mộc: chọn công thức, xem trước món nhận được, chế tạo luôn thành công.'],
      ['pet', 'pet-tab', 'Bệ Đồng Hành: chọn bạn đồng hành và ngoại hình pet.'],
    ]) {
      await page.evaluate(async ({ id, tab }) => window.__mca.app.openBase(id, tab), { id, tab });
      await sleep(1000);
      const list = { bag: 'bag-list', shop: 'shop-offers', craft: 'recipes' }[tab];
      if (list) {
        const row = page.getByTestId(list).locator(':scope > *').nth(tab === 'bag' ? 2 : tab === 'craft' ? 3 : 1);
        if (await row.count()) await row.click().catch(() => {});
        await sleep(600);
      }
      await shot(page, name, cap, { group: 'items' });
      await page.evaluate(() => window.__mca.app.closeBase());
      await sleep(300);
    }
    await ctx.close();
  },

  async regions(browser) {
    const { ctx, page } = await newPage(browser);
    await makeHero(page, { classId: 'ranger', gender: 'male', name: 'Vy', level: 30, gear: true });
    await page.evaluate(async () => {
      const app = window.__mca.app;
      await app.service.dispatch({ type: 'pet.choose', charId: app.character.id, requestId: crypto.randomUUID(), petId: 'fox' });
    });
    const MECH = { forest: ['chest', 'door', 'key'], crystal_mine: ['cdoor', 'cart', 'rail', 'switch'], mist_swamp: ['mlamp', 'bgap', 'mud'], gear_citadel: ['gwall', 'piston', 'rotor', 'conveyor'], sun_moon_castle: ['pdoor', 'lmirror', 'lens', 'disc'] };
    for (const r of REGIONS) {
      await play(page, `gen:${r}:guide1`);
      await cheat(page, 'sang');
      // Đi một quãng như đang khám phá (bot tự chơi vài giây).
      await page.evaluate(() => window.__mca.autoplay(true));
      await sleep(3500);
      await page.evaluate(() => window.__mca.autoplay(false));
      await sleep(300);
      await shot(page, `region-${r}`, `${REGION_VI[r]} — khám phá mê cung ban ngày, bạn đồng hành Cáo Máy đi theo.`, { group: 'regions', extra: { region: r } });
      // Cơ chế đặc trưng.
      const found = await page.evaluate((kinds) => {
        const w = window.__mca.maze().world;
        const cx = w.grid.w / 2;
        const cy = w.grid.h / 2;
        for (const k of kinds) {
          const s = w.level.spawns.filter((x) => x.kind === k).sort((a, b) => Math.hypot(a.tx - cx, a.ty - cy) - Math.hypot(b.tx - cx, b.ty - cy))[0];
          if (s) {
            for (const [dx, dy] of [[0, 2], [0, -2], [2, 0], [-2, 0], [0, 1], [1, 0]]) {
              if (!w.grid.isSolid(s.tx + dx, s.ty + dy)) {
                window.__mca.teleport(s.tx + dx, s.ty + dy);
                return k;
              }
            }
          }
        }
        return null;
      }, MECH[r]);
      if (found) {
        await sleep(1100);
        await shot(page, `mech-${r}`, `${REGION_VI[r]} — cơ chế đặc trưng của vùng.`, { group: 'regions', extra: { region: r, mech: found } });
      }
    }
    // Ban đêm (Rừng).
    await play(page, 'gen:forest:guide2');
    await openSpotAny(page, 2);
    await page.evaluate(() => {
      window.__mca.maze().world.time = 5 * 60_000 + 120_000;
    });
    await sleep(900);
    await shot(page, 'night', 'Ban đêm: tầm nhìn co lại quanh anh hùng; pet và đèn trụ soi sáng thêm.', { group: 'regions' });
    // Gợi ý + bản đồ lớn.
    await page.evaluate(() => {
      window.__mca.maze().world.time = 0;
    });
    await sleep(500);
    await page.evaluate(() => {
      const h = window.__mca.hud();
      for (let i = 0; i < 4 && h.hintLevelNow !== 3; i++) h.cycleHint();
    });
    await sleep(4200);
    await shot(page, 'hint', 'Gợi ý mức 3: mũi tên chỉ hướng đi tới mục tiêu.', { group: 'play' });
    await cheat(page, 'sang');
    await sleep(600);
    await page.evaluate(() => window.__mca.hud().toggleMap(true));
    await sleep(800);
    await shot(page, 'bigmap', 'Bản đồ lớn (phím M hoặc chạm bản đồ nhỏ): chỉ hiện phần đã khám phá.', { group: 'play' });
    await ctx.close();
  },

  async combat(browser) {
    const plans = [
      { classId: 'guardian', gender: 'male', region: 'forest', moves: [['J', 'attack-guardian', 'Hộ vệ chém kiếm — vòng cung trước mặt, quái bị đẩy lùi.'], ['K', 'skill-guardian-k', 'Khiên Sao (K): khiên lục giác chặn đòn phía trước rồi phản công.'], ['L', 'skill-guardian-l', 'Bước Chân Sấm (L): lao ngắn, đẩy quái sang hai bên.'], ['SPACE', 'skill-guardian-space', 'Hộ Thần Ánh Sáng (Space): vòm lục giác che mọi phía.']] },
      { classId: 'ranger', gender: 'female', region: 'crystal_mine', moves: [['J', 'attack-ranger', 'Xạ thủ bắn tên — ngắm hỗ trợ tự xoay về quái gần nhất.'], ['K', 'skill-ranger-k', 'Tên Xuyên Lá (K): mũi tên xuyên mọi quái trên đường thẳng.'], ['L', 'skill-ranger-l', 'Bẫy Dây Leo (L): lưới làm chậm mọi quái trong vùng.'], ['SPACE', 'skill-ranger-space', 'Mưa Sao (Space): ba đợt sao rơi xuống vùng trước mặt.']] },
      { classId: 'mage', gender: 'male', region: 'mist_swamp', moves: [['J', 'attack-mage', 'Pháp sư phóng cầu sáng từ gậy phép.'], ['K', 'skill-mage-k', 'Cầu Lửa (K): nổ vùng nhỏ quanh mục tiêu.'], ['L', 'skill-mage-l', 'Vòng Băng (L): quái bước vào bị làm chậm.'], ['SPACE', 'skill-mage-space', 'Bão Ánh Sáng (Space): ba đợt cột sáng giáng xuống.']] },
    ];
    for (const p of plans) {
      const { ctx, page } = await newPage(browser);
      await makeHero(page, { classId: p.classId, gender: p.gender, name: 'Hero', level: 50, gear: true, cheats: [ALL_PACKS] });
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      let n = 0;
      const arena = async () => {
        await play(page, `gen:${p.region}:combat${++n}`);
        await cheat(page, 'sang');
        await openSpotAny(page, 3);
        await simWait(page, 400);
      };
      for (const [key, id, cap] of p.moves) {
        await arena();
        await cheat(page, 'hoi');
        await spawnAround(page, REGION_ENEMIES[p.region], [[3, 0], [2, 1], [2, -1], [3, 1], [2, 0]]);
        await simWait(page, 300);
        await face(page, 1, 0);
        const ranged = p.classId !== 'guardian';
        await press(page, key === 'J' ? { attack: true } : { skill: key });
        await simWait(page, key === 'J' ? (ranged ? 200 : 150) : key === 'SPACE' ? 650 : 330);
        await shot(page, id, cap, { group: 'combat', clip: await heroClip(page, 800, 450, key === 'L' && p.classId === 'guardian' ? 0.5 : 1.5), extra: { classId: p.classId } });
      }
      // Dải hoạt ảnh (chậm 5 lần, cắt quanh anh hùng).
      if (p.classId !== 'ranger') {
        await arena();
        await spawnAround(page, REGION_ENEMIES[p.region], [[2, 0], [3, 1]]);
        await simWait(page, 300);
        await face(page, 1, 0);
        await page.evaluate(() => window.__mca.speed(0.2));
        await press(page, p.classId === 'mage' ? { skill: 'K' } : { attack: true });
        const clip = await heroClip(page, 360, 240, 1.2);
        const frames = [];
        for (let i = 0; i < 6; i++) {
          const id = `strip-${p.classId}-${i}`;
          await shot(page, id, '', { group: 'strip', kind: 'frame', clip, extra: { strip: p.classId, index: i } });
          frames.push(id);
          await simWait(page, p.classId === 'mage' ? 70 : 45, 20000);
        }
        await page.evaluate(() => window.__mca.speed(1));
      }
      await ctx.close();
    }
  },

  // Hiệu ứng kỹ năng rõ nét cho tài liệu Walkthrough (`--only=skills`): chụp đúng lúc hiệu ứng đang hiện
  // (Hộ vệ đã có skill-guardian-k rõ nét ở nhóm combat).
  async skills(browser) {
    const plans = [
      { classId: 'ranger', gender: 'male', region: 'crystal_mine', moves: [['SPACE', 'skillfx-ranger-space', 700, 'Mưa Sao (Space): ngôi sao vàng giáng xuống vùng trước mặt Xạ thủ.']] },
      { classId: 'mage', gender: 'female', region: 'forest', moves: [['L', 'skillfx-mage-l', 700, 'Vòng Băng (L): vòng băng xanh có gai pha lê, quái bước vào bị làm chậm.']] },
    ];
    for (const p of plans) {
      const { ctx, page } = await newPage(browser);
      await makeHero(page, { classId: p.classId, gender: p.gender, name: 'Hero', level: 50, gear: true, cheats: [ALL_PACKS] });
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      let n = 0;
      for (const [key, id, waitMs, cap] of p.moves) {
        await play(page, `gen:${p.region}:skillfx${++n}`);
        await cheat(page, 'sang');
        await openSpotAny(page, 3);
        await simWait(page, 400);
        await cheat(page, 'hoi');
        await spawnAround(page, REGION_ENEMIES[p.region], [[3, 0], [3, 1], [3, -1], [4, 0]]);
        await simWait(page, 250);
        await face(page, 1, 0);
        await press(page, { skill: key });
        await simWait(page, waitMs);
        await shot(page, id, cap, { group: 'skills', clip: await heroClip(page, 800, 450, 1.5), extra: { classId: p.classId, key } });
      }
      await ctx.close();
    }
  },

  async loot(browser) {
    const { ctx, page } = await newPage(browser);
    await makeHero(page, { classId: 'guardian', gender: 'female', name: 'An', level: 14, gear: true });
    await play(page, 'gen:crystal_mine:loot1');
    await openSpotAny(page, 3);
    await page.evaluate(() => window.__mca.app.runCheat('giet'));
    await spawnAround(page, ['golem_dam', 'tinh_the', 'golem_khien', 'tru_cong_huong'], [[2, 0], [2, 1], [3, -1], [1, 2], [-2, 1], [-1, -2]]);
    await sleep(500);
    await page.evaluate(() => {
      const w = window.__mca.maze().world;
      for (const e of w.enemies ?? []) if (e.alive && e.isElite === undefined) e.elite = e.elite;
    });
    await page.evaluate(() => window.__mca.app.runCheat('giet'));
    await sleep(380);
    await shot(page, 'loot', 'Hạ quái: vàng, EXP và trang bị bay thẳng vào balo kèm thông báo — không cần nhặt.', { group: 'items' });
    await sleep(1500);
    await page.evaluate(() => window.__mca.app.runCheat('exp 200000'));
    await sleep(700);
    await shot(page, 'levelup', 'Lên cấp: hiệu ứng ánh sáng, chỉ số tăng, kỹ năng mới được mở.', { group: 'play' });
    await ctx.close();
  },

  async boss(browser) {
    const LV = { forest: 12, crystal_mine: 22, mist_swamp: 32, gear_citadel: 42, sun_moon_castle: 50 };
    const BOSS_VI = { forest: 'Gấu Rêu', crystal_mine: 'Cua Xe Khoan', mist_swamp: 'Nấm Lò Phản Ứng', gear_citadel: 'Hiệp Sĩ Máy', sun_moon_castle: 'Rồng Vành Nhật Thực' };
    const CLS = { forest: 'guardian', crystal_mine: 'ranger', mist_swamp: 'mage', gear_citadel: 'guardian', sun_moon_castle: 'ranger' };
    for (const r of REGIONS) {
      const { ctx, page } = await newPage(browser);
      await makeHero(page, { classId: CLS[r], gender: r === 'gear_citadel' ? 'female' : 'male', name: 'Hero', level: LV[r], gear: true });
      await play(page, `boss:${r}`);
      // Tới gần boss để đánh thức.
      await page.evaluate(() => {
        const w = window.__mca.maze().world;
        const b = w.boss;
        if (!b) return;
        const tx = Math.floor(b.pos.x / 64);
        const ty = Math.floor(b.pos.y / 64);
        for (const d of [4, 3, 5, 2]) if (!w.grid.isSolid(tx, ty + d)) return window.__mca.teleport(tx, ty + d);
      });
      await page.evaluate(() => window.__mca.autoplay(true));
      const grab = async (id, cap, minWait) => {
        const t0 = Date.now();
        await sleep(minWait);
        while (Date.now() - t0 < minWait + 9000) {
          if ((await dangers(page)) > 0) break;
          await sleep(120);
        }
        await sleep(250);
        await shot(page, id, cap, { group: 'boss', extra: { region: r } });
      };
      await grab(`boss-${r}`, `${BOSS_VI[r]} — vùng cam báo trước đòn, thanh máu boss ở trên cùng.`, 2500);
      // Sang giai đoạn sau.
      await page.evaluate(() => {
        const b = window.__mca.maze().world.boss;
        if (b?.alive) b.takeHit(window.__mca.maze().world, Math.max(1, (b.maxHp ?? b.hp) * 0.6));
      });
      await grab(`boss-${r}-p2`, `${BOSS_VI[r]} — giai đoạn sau: boss biến hình, đòn đánh và cơ chế phòng thay đổi.`, 3500);
      if (r === 'forest' || r === 'sun_moon_castle') {
        await page.evaluate(() => {
          window.__mca.autoplay(false);
          window.__mca.app.runCheat('giet boss');
        });
        await sleep(4500);
        await shot(page, `victory-${r}`, `Thanh tẩy ${BOSS_VI[r]}: bảng thưởng với EXP, vàng, trang bị và nguyên liệu boss.`, { group: 'boss', extra: { region: r } });
      }
      await ctx.close();
    }
  },

  async mobile(browser) {
    const phone = { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
    {
      const { ctx, page } = await newPage(browser, phone);
      await makeHero(page, { classId: 'ranger', gender: 'female', name: 'Vy', level: 30, gear: true });
      await play(page, 'gen:mist_swamp:phone1');
      await openSpotAny(page, 2);
      await spawnAround(page, REGION_ENEMIES.mist_swamp, [[3, 0], [3, 1]]);
      await sleep(600);
      await face(page, 1, 0);
      await press(page, { skill: 'K' });
      await sleep(300);
      await shot(page, 'phone-maze', 'Điện thoại cầm ngang: cần điều khiển ảo bên trái, nút J/K/L/Space, E và hai ô vật phẩm bên phải.', { group: 'mobile', kind: 'phone' });
      await page.evaluate(async () => window.__mca.app.openBase(window.__mca.app.character.id, 'bag'));
      await sleep(900);
      await shot(page, 'phone-bag', 'Balo trên điện thoại: bố cục một cột, nút lớn dễ chạm.', { group: 'mobile', kind: 'phone' });
      await ctx.close();
    }
    {
      const tablet = { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true };
      const { ctx, page } = await newPage(browser, tablet);
      await makeHero(page, { classId: 'guardian', gender: 'male', name: 'An', level: 40, gear: true });
      await play(page, 'gen:gear_citadel:tab1');
      await page.evaluate(() => window.__mca.autoplay(true));
      await sleep(3000);
      await page.evaluate(() => window.__mca.autoplay(false));
      await sleep(300);
      await shot(page, 'tablet-maze', 'Máy tính bảng: mê cung Thành Cổ Bánh Răng với lớp nút cảm ứng.', { group: 'mobile', kind: 'tablet' });
      await ctx.close();
    }
  },
};

// ------------------------------------------------------------------ chạy
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
try {
  for (const [name, fn] of Object.entries(SCENES)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    console.log(`▶ ${name}`);
    try {
      await fn(browser);
    } catch (e) {
      console.warn(`  ! ${name} lỗi: ${e.message.split('\n')[0]}`);
    }
    writeFileSync(join(OUT, 'shots.json'), JSON.stringify(meta, null, 1));
  }
} finally {
  await browser.close();
  if (server) process.kill(-server.pid);
}
// Dọn ảnh không còn trong shots.json.
console.log(`✔ ${Object.keys(meta).length} ảnh trong ${OUT}`);
void rmSync;
