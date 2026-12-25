// Cảnh giao diện (Làng: nói chuyện NPC, balo, cửa hàng, bản đồ, bộ sưu tập; Đầm: dùng đèn lồng). Mốc có khung chữ nhật của phần tử DOM.
// Dùng hook test + bàn phím trên trình duyệt Bơ (host). Phiên bản: v1.01 · 2026-12-25
export function makeUi({ S, A, players, mk, sleep, ev, problems }) {
  const screen = () => ev(A, () => window.__mca.state().screen).catch(() => 'gone');
  const click = async (sel) => { const e = A.page.locator(sel).first(); if (await e.count()) { await e.click({ timeout: 3000 }).catch(() => {}); return true; } return false; };
  // Đóng mọi lớp giao diện bằng nút thật (KHÔNG dùng Esc: Esc tạm dừng rồi dễ lạc sang màn chọn người chơi).
  const CLOSERS = ['[data-testid=base-close]', '[data-testid=touch-map-close]', 'button:has-text("Đã hiểu")', '[data-testid=resume]'];
  const closeUi = async () => {
    for (let i = 0; i < 6; i++) {
      let any = false;
      // NPC nói chuyện / cửa hàng mở lớp giao diện ở CẢ 3 máy (sự kiện npcTalk phát cho mọi chỗ): đóng ở cả 3 trình duyệt
      for (const pl of players) for (const sel of CLOSERS) {
        const e = pl.page.locator(sel).first();
        if ((await e.count()) && (await e.isVisible().catch(() => false))) { await e.click({ timeout: 2000 }).catch(() => {}); any = true; await sleep(400); }
      }
      // bản đồ lớn (phím M) là lớp phủ, không có nút đóng hiện: bấm M lần nữa
      if (!any && (await A.page.getByText('BẢN ĐỒ', { exact: true }).isVisible().catch(() => false))) { await A.page.keyboard.press('m'); any = true; await sleep(600); }
      // balo trong màn: nút "Đóng (Tab)" → bấm Tab
      if (!any && (await screen()) === 'bag') { await A.page.keyboard.press('Tab'); any = true; await sleep(700); }
      if (!any && (await screen()) === 'playing') break;
      if (!any) await sleep(500);
    }
    await sleep(500);
  };
  const npcStage = (cue, npcId, { after } = {}) => async () => {
    const sp = S.spawns('npc').find((q) => q.id === npcId);
    if (!sp) return false;
    await S.moveTeamSpread(sp.tx, sp.ty, { boMin: 1.3, oMin: 3 }); // v1.02: bác không bị 3 bạn che
    const f = await S.focusSpawn(sp, 1.6);
    await S.mark(cue, npcId, f);
    await sleep(1200);
    await S.pressE(1, 1500);
    if ((await screen()) === 'playing') await S.pressE(1, 1500);
    await S.shot('after_' + cue.replace(/\W/g, '_'));
    await sleep(2200);
    await closeUi();
    return true;
  };
  const keyStage = (cue, key, selector, fixed) => async () => {
    await A.page.keyboard.press(key);
    await sleep(1400);
    await S.shot('open_' + cue.replace(/\W/g, '_'));
    const fo = selector ? await S.rectOf(selector) : null;
    S.markFree(cue, key, fo ? { key: 'bo', rect: fo.rect } : { key: 'bo', rect: fixed ?? [300, 60, 680, 420] });
    await sleep(3000);
    if (key === 'm') { await A.page.keyboard.press('m'); await sleep(800); } // bản đồ lớn là lớp phủ trên canvas: bấm M lần nữa để đóng
    await closeUi();
    return true;
  };
  return {
    village: {
      npc: npcStage('mechanic:npc', 'npc_lan'),
      shop: npcStage('mechanic:shop', 'npc_bao'),
      backpack: keyStage('loot', 'Tab', '[data-testid=bag-groups]'),
      map: keyStage('mechanic:map', 'm', null, [238, 88, 805, 420]),
      skin: async () => {
        const a = A.page;
        await ev(A, () => { window.__mca.autoplay(false); const x = window.__mca.app; return x.openBase(x.store.get().charId ?? x.store.get().characters[0].id, 'collection'); }).catch((e) => problems.push('openBase: ' + String(e).slice(0, 100)));
        await sleep(1500);
        const fo = await S.rectOf('[data-testid=pet-skins]', { scroll: true, maxH: 300 });
        if (!fo) { problems.push('không thấy phần pet-skins ở Bộ sưu tập'); await closeUi(); return false; }
        await sleep(600);
        S.markFree('collection', 'pet-skins', { key: 'bo', rect: (await S.rectOf('[data-testid=pet-skins]', { maxH: 300 })).rect });
        await sleep(3500);
        await closeUi();
        return true;
      },
    },
    mist: {
      lantern: async () => {
        const cr = await ev(A, async () => { window.__mca.app.updateSettings({ cheats: true }); const o = []; for (const c of ['vatpham lantern 3', 'vatpham den long 3', 'vatpham đèn lồng 3']) o.push(JSON.stringify(await window.__mca.app.runCheat(c)).slice(0, 160)); return o; }).catch((e) => [String(e)]);
        console.log('  cheat lantern:', JSON.stringify(cr));
        await A.page.keyboard.press('Tab');
        await sleep(1400);
        await A.page.locator('[data-testid=bag-groups] button').nth(1).click({ timeout: 3000 }).catch((e) => problems.push('click nhóm Vật phẩm dùng: ' + String(e).slice(0, 80)));
        await sleep(800);
        await S.shot('lantern_bag');
        let fo = await S.rectOf('[data-testid=use-lantern]');
        if (!fo) { problems.push('không thấy nút Dùng đèn lồng trong balo: khoanh nhóm Vật phẩm dùng'); fo = await S.rectOf('[data-testid=bag-groups]'); }
        if (!fo) { await closeUi(); return false; }
        S.markFree('mechanic:lantern', 'use-lantern', { key: 'bo', rect: fo.rect });
        await sleep(2500);
        await click('[data-testid=use-lantern]');
        await sleep(1500);
        await closeUi();
        return true;
      },
    },
  };
}
