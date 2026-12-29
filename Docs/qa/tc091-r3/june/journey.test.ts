// June · hành trình chéo (TC-091-X-3, X-6, X-7, X-8, X-14): service thật (LocalGameService + MemoryStorage), cờ "app cũ" = content live:false.
import { appendFileSync } from 'node:fs';
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { newRequestId } from '@/core/ids';
import { masteryFlag } from '@/domain/character/mastery';
import { SAVE_VERSION } from '@/domain/records';
import { talentOwned, talentSpend, talentTreeOf } from '@/domain/character/talents';
import { storyFlag } from '@/domain/story/story';
import { MemoryStorage } from '@/storage/memoryStorage';
import { readBundle } from '@/storage/saveBundle';
import { LocalGameService } from '@/services/local/LocalGameService';

const out = (s: string) => appendFileSync(process.env['JUNE_OUT'] ?? '/dev/null', s + '\n');
const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true } }); // R2: t4Live lấy từ talents.json = false (cấu hình phát hành)
const live4 = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } }); // đường T4 mở (0.9.7)
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const LANE: Record<string, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' };
const quests = (c: string) => [10, 20, 30, 40].map((x) => storyFlag(`TL-${c}-${x}`));
const isLoi = (k: string) => /^(tal|mastery):/.test(k);

async function boot(content = live, storage = new MemoryStorage()) {
  const svc = new LocalGameService(storage, content, { allowDev: true });
  await svc.init();
  return svc;
}
const mk = async (svc: LocalGameService, classId: ClassId, name = 'Bé') => {
  const c = await svc.createCharacter({ name, classId, gender: 'female' });
  await svc.openCharacter(c.id);
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  return { id: c.id, run, char: () => svc.view(c.id)!.character };
};
const nonLoi = (c: { flags: Record<string, true>; [k: string]: unknown }) => JSON.stringify({ ...c, flags: Object.fromEntries(Object.entries(c.flags).filter(([k]) => !isLoi(k)).sort()) }, (_k, v) => v);
const pts = (content: typeof live, cls: ClassId, flags: Record<string, true>, level: number) => talentSpend(content, talentTreeOf(content, cls)!, talentOwned(content, cls, flags), level, flags);

describe('X-3 bật → tắt → bật cờ', () => {
  it('cờ tal:* / mastery:* không mất; điểm tiêu 2, ⭐ 3 y như trước', async () => {
    const st = new MemoryStorage();
    const a = await boot(live, st);
    const h = await mk(a, 'guardian');
    await h.run({ type: 'dev.grant', exp: 50_000_000, flags: [...quests('guardian'), masteryFlag('guardian', LANE.guardian!, 3)] });
    for (const n of [1, 2]) expect((await h.run({ type: 'talent.buy', nodeId: `${LANE.guardian}.t${n}` })).ok).toBe(true);
    const before = Object.keys(h.char().flags).filter(isLoi).sort();
    const sp0 = pts(live, 'guardian', h.char().flags, h.char().level);
    // tắt cờ, chơi (ghi) một lần, lưu
    const b = await boot(off, st);
    await b.openCharacter(h.id);
    await b.dispatch({ charId: h.id, requestId: newRequestId(), type: 'dev.grant', gold: 5 });
    expect(Object.keys(b.view(h.id)!.character.flags).filter(isLoi).sort()).toEqual(before);
    const c = await boot(live, st);
    const v = (await c.openCharacter(h.id)).character;
    const sp1 = pts(live, 'guardian', v.flags, v.level);
    out(`X-3 cờ trước=${before.join('|')} · điểm tiêu ${sp0.spent}→${sp1.spent} · ⭐ ${masteryFlag('guardian', LANE.guardian!, 3) in v.flags}`);
    expect(Object.keys(v.flags).filter(isLoi).sort()).toEqual(before);
    expect([sp1.spent, sp1.left]).toEqual([sp0.spent, sp0.left]);
    expect(sp1.spent).toBe(2);
    expect(v.flags[masteryFlag('guardian', LANE.guardian!, 3)]).toBe(true);
  });
});

describe('X-6 save 0.9.0 → 0.9.1 → 0.9.0 → 0.9.1', () => {
  it('SAVE_VERSION không đổi, cờ Lối còn, phần ngoài Lối khớp, chặng đầu cây trống', async () => {
    const old = await boot(off);
    const h = await mk(old, 'guardian', 'Sữa');
    await h.run({ type: 'dev.grant', exp: 50_000_000 });
    const nl0 = nonLoi(h.char() as never);
    const s0 = await old.exportSave();
    expect(readBundle(JSON.parse(s0)).characters[0]!.flags && JSON.parse(s0).saveVersion).toBe(SAVE_VERSION);
    const n1 = await boot(live);
    await n1.importSave(s0);
    const v1 = (await n1.openCharacter(h.id)).character;
    expect(Object.keys(v1.flags).filter(isLoi)).toEqual([]);
    expect(pts(live, 'guardian', v1.flags, v1.level)).toMatchObject({ spent: 0, left: 8 });
    expect(nonLoi(v1 as never)).toBe(nl0);
    await n1.dispatch({ charId: h.id, requestId: newRequestId(), type: 'dev.grant', flags: quests('guardian') });
    expect((await n1.dispatch({ charId: h.id, requestId: newRequestId(), type: 'talent.buy', nodeId: `${LANE.guardian}.t1` })).ok).toBe(true);
    const loi1 = Object.keys(n1.view(h.id)!.character.flags).filter(isLoi).sort();
    const s1 = await n1.exportSave();
    const o2 = await boot(off);
    await o2.importSave(s1);
    await o2.openCharacter(h.id);
    const s2 = await o2.exportSave();
    expect(JSON.parse(s2).saveVersion).toBe(SAVE_VERSION);
    const n3 = await boot(live);
    await n3.importSave(s2);
    const v3 = (await n3.openCharacter(h.id)).character;
    out(`X-6 SAVE_VERSION=${SAVE_VERSION} · cờ Lối sau vòng ${Object.keys(v3.flags).filter(isLoi).sort().join('|')} (trước ${loi1.join('|')})`);
    expect(Object.keys(v3.flags).filter(isLoi).sort()).toEqual(loi1);
    const strip = (c: Record<string, unknown> & { flags: Record<string, true> }) => ({ ...c, flags: Object.fromEntries(Object.entries(c.flags).filter(([k]) => !isLoi(k) && !k.startsWith('story:TL-'))) });
    const a = strip(v1 as never), b = strip(v3 as never);
    const diff = Object.keys(a).filter((k) => k !== 'updatedAt' && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    out(`X-6 trường ngoài Lối khác giữa v1 và v3: [${diff.join(',')}] ${diff.map((k) => JSON.stringify(a[k]) + '→' + JSON.stringify(b[k])).join(' ; ').slice(0, 300)}`);
    expect(diff).toEqual([]);
  });
});

describe.each([{ tag: 't4Live=false (phát hành, T4 KHOÁ)', c: live, top: 3 }, { tag: 't4Live=true (đường T4 mở, 0.9.7)', c: live4, top: 4 }])('X-7 tẩy điểm miễn phí ở Làng · $tag', ({ c, top }) => {
  it('mua tới tầng cao nhất mở được → tẩy → điểm 8, vàng / đồ / ⭐ không đổi, T0 + mastery còn, ô K về mặc định, mua lại được', async () => {
    const s = await boot(c);
    const h = await mk(s, 'guardian');
    const L = LANE.guardian!;
    await h.run({ type: 'dev.grant', exp: 50_000_000, flags: [...quests('guardian'), masteryFlag('guardian', L, 3), `kitslot:1:tal_${L}_t4`] });
    await h.run({ type: 'talent.pick', laneId: L });
    for (let n = 1; n <= top; n++) expect((await h.run({ type: 'talent.buy', nodeId: `${L}.t${n}` })).ok, `T${n}`).toBe(true);
    if (top === 3) expect((await h.run({ type: 'talent.buy', nodeId: `${L}.t4` })).ok, 'T4 phải bị từ chối khi khoá').toBe(false);
    const c0 = h.char();
    const bag0 = JSON.stringify((c0 as never as { bag?: unknown }).bag ?? null);
    expect((await h.run({ type: 'talent.respec', levelId: 'village' })).ok).toBe(true);
    const c1 = h.char();
    const sp = pts(c, 'guardian', c1.flags, c1.level);
    out(`X-7 [${top === 3 ? 'T4 khoá' : 'T4 mở'}] sau tẩy: điểm còn ${sp.left}, vàng ${c0.gold}→${c1.gold}, cờ tal=${Object.keys(c1.flags).filter((k) => k.startsWith('tal:')).join('|')}`);
    expect(sp.left).toBe(8);
    expect(c1.gold).toBe(c0.gold);
    expect(JSON.stringify((c1 as never as { bag?: unknown }).bag ?? null)).toBe(bag0);
    expect(c1.flags[masteryFlag('guardian', L, 3)]).toBe(true);
    expect(Object.keys(c1.flags).filter((k) => k.startsWith('tal:'))).toEqual([`tal:guardian:${L}.t0`]);
    expect(Object.keys(c1.flags).some((k) => k.startsWith('kitslot:1:tal_'))).toBe(false);
    for (const n of [1, 2, 3]) expect((await h.run({ type: 'talent.buy', nodeId: `${L}.t${n}` })).ok).toBe(true);
  });
});

describe.each([{ tag: 't4Live=false (phát hành, T4 KHOÁ)', c: live, top: 3 }, { tag: 't4Live=true (đường T4 mở, 0.9.7)', c: live4, top: 4 }])('X-8 hành trình 3 nghề · $tag', ({ c, top }) => {
  for (const cls of ['guardian', 'mage', 'ranger'] as const) {
    it(`${cls}: mốc cấp 10/20/30/40 + nhiệm vụ → T1–T${top}; tổng tiêu ${top === 3 ? 3 : 6}, còn ${top === 3 ? 5 : 2}; không tầng nào mở thiếu nhiệm vụ${top === 3 ? '; T4 luôn khoá' : ''}`, async () => {
      const s = await boot(c);
      const h = await mk(s, cls);
      const L = LANE[cls]!;
      const lv = [10, 20, 30, 40];
      await h.run({ type: 'dev.grant', exp: 50_000_000 }); // đủ cấp 40+
      for (let i = 0; i < 4; i++) {
        const blocked = await h.run({ type: 'talent.buy', nodeId: `${L}.t${i + 1}` });
        expect(blocked.ok, `T${i + 1} khi chưa xong nhiệm vụ`).toBe(false); // không tầng nào mở thiếu nhiệm vụ
        await h.run({ type: 'dev.grant', flags: [storyFlag(`TL-${cls}-${lv[i]}`)] });
        expect((await h.run({ type: 'talent.buy', nodeId: `${L}.t${i + 1}` })).ok, `T${i + 1}`).toBe(i + 1 <= top);
      }
      const sp = pts(c, cls, h.char().flags, h.char().level);
      out(`X-8 [${top === 3 ? 'T4 khoá' : 'T4 mở'}] ${cls}: tiêu ${sp.spent} còn ${sp.left}`);
      expect([sp.spent, sp.left]).toEqual(top === 3 ? [3, 5] : [6, 2]);
    });
  }
});

describe('X-14 đổi nghề giữa chừng', () => {
  it('3 nhân vật, mỗi người T1 + ⭐ khác; chuyển qua lại không lẫn cờ tal:/mastery: của nhau', async () => {
    const st = new MemoryStorage();
    const s = await boot(live, st);
    const heroes: Record<string, Awaited<ReturnType<typeof mk>>> = {};
    const stars: Record<string, number> = { guardian: 2, mage: 4, ranger: 1 };
    for (const cls of ['guardian', 'mage', 'ranger'] as const) {
      heroes[cls] = await mk(s, cls, cls);
      await heroes[cls]!.run({ type: 'dev.grant', exp: 50_000_000, flags: [storyFlag(`TL-${cls}-10`), masteryFlag(cls, LANE[cls]!, stars[cls]!)] });
      expect((await heroes[cls]!.run({ type: 'talent.buy', nodeId: `${LANE[cls]}.t1` })).ok).toBe(true);
    }
    for (const cls of ['guardian', 'mage', 'ranger', 'guardian'] as const) {
      const v = (await s.openCharacter(heroes[cls]!.id)).character;
      const keys = Object.keys(v.flags).filter(isLoi);
      for (const k of keys) expect(k.split(':')[1], `${cls} lẫn ${k}`).toBe(cls);
      expect(keys).toContain(`tal:${cls}:${LANE[cls]}.t1`);
      expect(keys).toContain(masteryFlag(cls, LANE[cls]!, stars[cls]!));
    }
    // tải lại từ kho lưu
    const s2 = await boot(live, st);
    const g = (await s2.openCharacter(heroes.guardian!.id)).character;
    out(`X-14 guardian sau tải lại: ${Object.keys(g.flags).filter(isLoi).sort().join('|')}`);
    expect(Object.keys(g.flags).filter(isLoi).every((k) => k.split(':')[1] === 'guardian')).toBe(true);
  });
});
