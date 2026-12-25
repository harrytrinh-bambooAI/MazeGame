// Bộ dàn cảnh theo mốc kịch bản (cue): mỗi hàm trả true nếu dàn được cảnh thật (đã đặt mốc có toạ độ khoanh), false nếu màn quay không có vật đó.
// Dùng hook test (partyMove, setInput E) — VID-02; KHÔNG sửa src/. Phiên bản: v1.01 · 2026-12-25
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEYS = ['bo', 'sua', 'kem'];

/** Cảnh "tới sát vật → khoanh → (tương tác)". */
const objStage = (cue, kind, o = {}) => async (S) => {
  const list = S.spawns(kind);
  const sp = (o.pick ?? ((a) => a[0]))(list);
  if (!sp) return false;
  await S.moveTeamSpread(sp.tx, sp.ty, { boMin: o.minD ?? 1.5, oMin: 3 }); // v1.02: vật nằm giữa khung Bơ, Sữa/Kem đứng xa
  const f = await S.focusSpawn(sp, o.tiles ?? 1.4);
  await S.mark(cue, `${kind} ${sp.tx},${sp.ty}`, f);
  await sleep(o.pre ?? 1500);
  if (o.act) await o.act(S, sp);
  await sleep(o.post ?? 2500);
  return true;
};

export const MECH = {
  // --- Làng ---
  'mechanic:npc': async (S, c) => c.village.npc(S),
  'loot@village': async (S, c) => c.village.backpack(S),
  'mechanic:shop': async (S, c) => c.village.shop(S),
  'mechanic:skin': async (S, c) => c.village.skin(S),
  'exit@village': async (S) => {
    const g = S.spawns('gate').find((q) => q.id === 'gate_forest');
    if (!g) return false;
    await S.moveTeam(g.tx, g.ty, { minD: 1.2 });
    const f = await S.focusSpawn(g, 1.8);
    await S.mark('exit', 'cổng Rừng', f);
    await sleep(3500);
    return true;
  },
  'mechanic:map': async (S, c) => c.village.map(S),
  // --- Rừng ---
  'mechanic:thorn_trap': objStage('mechanic:thorn_trap', 'spike', { minD: 2, post: 3500 }),
  'mechanic:leaf_key': objStage('mechanic:leaf_key', 'key', { minD: 1.5, act: async (S, sp) => { await S.partyMoveTo(0, sp.tx, sp.ty); }, post: 2500 }),
  'loot@forest': objStage('loot', 'chest', { minD: 1, act: async (S) => { await S.pressE(2); }, post: 2500 }),
  // --- Mỏ Pha Lê ---
  'mechanic:crystal_door': async (S) => {
    // v1.02: khoanh ĐÚNG cửa pha lê (v1.01 khoanh nhóm người + công tắc). Bơ đứng cách cửa ~3 ô, Sữa/Kem xa hơn; sau đó cả đội giẫm công tắc → cửa mở.
    const ds = S.spawns('cdoor'), sw = S.spawns('cswitch')[0];
    if (!ds.length || !sw) return false;
    const d = [...ds].sort((a, b) => S.edgeDepth(b.tx, b.ty) - S.edgeDepth(a.tx, a.ty))[0];
    console.log('  doors', JSON.stringify(ds.map((q) => [q.tx, q.ty, q.x, q.y, q.data])), 'sw', JSON.stringify([sw.tx, sw.ty, sw.x, sw.y]));
    const imgs = await S.imgs('crystal_door');
    console.log('  door imgs', JSON.stringify(imgs));
    await S.moveTeamSpread(d.tx, d.ty, { boMin: 2.5, oMin: 4 });
    await S.cameraOn(d.x, d.y); // cửa nằm giữa khung Bơ (v1.01 khoanh nhóm người; v1.02 lần đầu cửa lệch xuống sát thẻ chữ)
    const f = await S.focusStable('bo', d.x, d.y, 1.2);
    await S.mark('mechanic:crystal_door', 'cửa pha lê ' + d.tx + ',' + d.ty, f);
    await sleep(1500);
    await S.partyMoveAll(sw.tx, sw.ty); // cả đội giẫm công tắc
    await sleep(3500);
    await S.shot('door_after');
    return true;
  },
  'mechanic:minecart': objStage('mechanic:minecart', 'mcart', { minD: 1.2, act: async (S) => { await S.pressE(1); }, post: 4500 }),
  'mechanic:minecart_race': async () => false, // màn đua xe mỏ không nằm trong màn quay
  // --- Đầm Lầy Sương ---
  'mechanic:mud': objStage('mechanic:mud', 'mud', { minD: 1.5, post: 2500 }),
  'mechanic:bridge_repair': async (S) => {
    const part = S.spawns('bpart')[0];
    if (!part) return false;
    // cầu gãy gần bộ phận nhất
    const gaps = S.spawns('bgap').sort((a, b) => Math.hypot(a.x - part.x, a.y - part.y) - Math.hypot(b.x - part.x, b.y - part.y));
    const gap = gaps[0];
    await S.moveTeam(gap.tx, gap.ty, { minD: 2 });
    const f = await S.focusSpawn(gap, 1.6);
    await S.mark('mechanic:bridge_repair', `bgap ${gap.tx},${gap.ty}`, f);
    await sleep(1500);
    await S.partyMoveTo(0, part.tx, part.ty); // nhặt bộ phận
    await sleep(1200);
    const t = S.floorNear(gap.tx, gap.ty, 1, 1)[0];
    await S.partyMoveTo(0, t[0], t[1]);
    await sleep(900);
    await S.pressE(2);
    await sleep(2500);
    return true;
  },
  'mechanic:lantern': async (S, c) => c.mist.lantern(S),
  // --- Thành Cổ Bánh Răng ---
  'mechanic:moving_wall': objStage('mechanic:moving_wall', 'gwall', { minD: 2.5, post: 4000 }),
  'mechanic:rotating_room': objStage('mechanic:rotating_room', 'rlever', { minD: 1, act: async (S) => { await S.pressE(1); }, post: 3500 }),
  'mechanic:cycle_trap': objStage('mechanic:cycle_trap', 'hazard', { minD: 2.2, post: 3500 }),
  // --- Lâu Đài ---
  'mechanic:mirror': async (S) => { // v1.02: chọn gương xa mép bản đồ, Bơ cách gương 2,2 ô (v1.01: gương ở ô y=1 sát mép → vòng sát mép khung)
    const ms = S.spawns('lmirror');
    if (!ms.length) return false;
    const m = [...ms].sort((a, b) => S.edgeDepth(b.tx, b.ty) - S.edgeDepth(a.tx, a.ty))[0];
    await S.moveTeamSpread(m.tx, m.ty, { boMin: 2.2, oMin: 3.5 });
    const f = await S.focusStable('bo', m.x, m.y, 1.5);
    await S.mark('mechanic:mirror', 'gương ' + m.tx + ',' + m.ty, f);
    await sleep(1500);
    await S.pressE(1);
    await sleep(3000);
    return true;
  },
  'mechanic:sun_moon_disc': objStage('mechanic:sun_moon_disc', 'pdisk', { minD: 1, act: async (S) => { await S.pressE(1); }, post: 3000 }),
  'mechanic:multilayer': objStage('mechanic:multilayer', 'lstair', { minD: 1.5, post: 3000 }),
};

/** Chiêu cần phát (ép bấm đúng phím, từng bạn một) theo thẻ pause kiểu skill trong kịch bản: [{cls, key}]. */
export function castNeeded(script) {
  const out = [];
  for (const p of script.pauses ?? []) {
    if (p.kind !== 'skill') continue;
    const m = /^Bấm (K|L|Space)/i.exec(p.steps?.[0]?.text ?? '');
    if (m) out.push({ cls: p.cue.split(':')[1], key: m[1].toUpperCase() === 'SPACE' ? 'SPACE' : m[1].toUpperCase() });
  }
  return out;
}
export { sleep, KEYS };
