// K-251231-964: sổ phần thưởng `grants` không bao giờ được dọn → gói nhân vật vượt 512 KB (máy chủ trả 413).
// Chỉ dọn khoá theo lượt chơi (`run:`, `runpg:`, `ff:`) của lượt đã đóng; mọi khoá khác giữ vĩnh viễn.
import { describe, expect, it } from 'vitest';
import { RUN_GRANTS_KEPT } from '@/domain/loot/runGrants';
import { MemoryStorage } from '@/storage/memoryStorage';
import { validateData } from '@/storage/saveBundle';
import type { GrantRecord } from '@/domain/records';
import { LocalGameService } from './LocalGameService';
import { checkLedgerInvariants, content, factories, harness, now, type Harness } from './testkit';

const wolf = (key: string) => ({ source: { kind: 'enemy', key, enemyId: 'moss_wolf', level: 3 } });
const claim = (h: Harness, key: string) => h.ok<{ duplicate: boolean }>('reward.claim', wolf(key));
const boss = (h: Harness, key: string) => h.ok<{ duplicate: boolean }>('reward.claim', { source: { kind: 'boss', key, bossId: 'moss_bear', regionId: 'forest', level: 10 } });
const playRuns = async (h: Harness, n: number, prefix = 'r') => {
  for (let i = 0; i < n; i++) await claim(h, `run:${prefix}${i}:s0`);
};
const keys = (h: Harness) => [...h.view().grants.keys()].sort();
const saveMaze = (h: Harness, runId: string) => h.ok('maze.save', { mazeKey: 'active', levelId: 'forest_01', seed: 'forest_01', runId, state: {} });
const grantRec = (h: Harness, key: string, at = 1): GrantRecord => ({ charId: h.charId, key, requestId: `seed:${key}`, at });
const seed = (h: Harness, recs: GrantRecord[]) => h.storage.commit(recs.map((value) => ({ store: 'grants' as const, op: 'put' as const, value })));
const bundle = async (h: Harness) => JSON.parse(await h.svc.exportCharacter(h.charId)) as { character: { updatedAt: number }; grants: GrantRecord[] };
const bytes = async (h: Harness) => Buffer.byteLength(JSON.stringify(await bundle(h)));

describe.each(factories)('dọn sổ phần thưởng trên $name', ({ make }) => {
  it('mở lại: chỉ còn các lượt gần nhất; khoá vĩnh viễn và khoá lạ giữ nguyên; updatedAt không đổi', async () => {
    const h = await harness(await make());
    const forever = ['story:MQ01-01', 'qchain:rung:1', `bossoffer:${h.charId}:moss_bear`, `bosspick:${h.charId}:moss_bear`, 'forest_01:c1', 'khoa-la'];
    await seed(h, forever.map((k) => grantRec(h, k)));
    await playRuns(h, RUN_GRANTS_KEPT + 7);
    await seed(h, [grantRec(h, 'runpg:r0:1'), grantRec(h, `runpg:r${RUN_GRANTS_KEPT + 6}:1`, 9e12)]);
    const before = (await bundle(h)).character.updatedAt;
    const now = await h.reopen();
    const kept = Array.from({ length: RUN_GRANTS_KEPT }, (_, i) => `run:r${i + 7}:s0`);
    // `runpg:` của lượt thật tuỳ có rơi trang sách hay không: so riêng.
    expect(keys(now).filter((k) => !k.startsWith('runpg:'))).toEqual([...forever, ...kept].sort());
    expect(keys(now)).toContain(`runpg:r${RUN_GRANTS_KEPT + 6}:1`);
    expect(keys(now).filter((k) => k.startsWith('runpg:r0:'))).toEqual([]);
    expect((await bundle(now)).grants.map((g) => g.key).sort()).toEqual(keys(now));
    expect((await bundle(now)).character.updatedAt).toBe(before);
    expect(validateData(await now.storage.exportData())).toEqual([]);
    await checkLedgerInvariants(now);
  });

  it('chết rồi vào lại, tải lại trang giữa ván: lượt đang chơi không nhận hai lần', async () => {
    let h = await harness(await make());
    await playRuns(h, 20, 'cu');
    await claim(h, 'run:nay:s0');
    const gold = h.view().character.gold;
    expect((await claim(h, 'run:nay:s0')).duplicate).toBe(true); // chết → hồi sinh trong cùng lượt
    h = await h.reopen(); // tải lại trang (màn ngắn / chơi chung không có mê cung dở)
    expect((await claim(h, 'run:nay:s0')).duplicate).toBe(true);
    expect(h.view().character.gold).toBe(gold);
  });

  it('mở lại mê cung dở từ lâu: còn nguyên dù sau đó chơi rất nhiều lượt khác; bỏ mê cung dở rồi mới dọn', async () => {
    let h = await harness(await make());
    await claim(h, 'run:do:s0');
    await claim(h, 'run:do:quest:q1');
    await seed(h, [grantRec(h, 'runpg:do:1')]);
    await saveMaze(h, 'do');
    await playRuns(h, 30);
    h = await h.reopen();
    expect((await claim(h, 'run:do:s0')).duplicate).toBe(true);
    expect(keys(h)).toEqual(expect.arrayContaining(['run:do:quest:q1', 'runpg:do:1']));
    await h.ok('maze.end', { mazeKey: 'active' });
    h = await h.reopen();
    expect(keys(h).filter((k) => /^run(pg)?:do:/.test(k))).toEqual([]);
  });

  it('chơi chung nối lại (cùng hạt giống) sau vài lượt khác: không nhận hai lần', async () => {
    let h = await harness(await make());
    await claim(h, 'run:0a1b2c3d4e5f:s0');
    await playRuns(h, RUN_GRANTS_KEPT - 1);
    h = await h.reopen();
    expect((await claim(h, 'run:0a1b2c3d4e5f:s0')).duplicate).toBe(true);
  });

  it('máy thứ hai kéo bản lưu về: mê cung dở và lượt gần nhất không nhận lại', async () => {
    const a = await harness(await make());
    await claim(a, 'run:do:s0');
    await saveMaze(a, 'do');
    await playRuns(a, 20);
    const again = await a.reopen();
    const text = await again.svc.exportCharacter(a.charId);
    const storage = await make(); // máy thứ hai: kho trống
    const svc = new LocalGameService(storage, content, { allowDev: true, now });
    await svc.init();
    await svc.importCharacter(text);
    const b = await harness(storage, 'guardian', a.charId);
    for (const k of ['run:do:s0', 'run:r19:s0']) expect((await claim(b, k)).duplicate, k).toBe(true);
    expect(keys(b)).toEqual(keys(again));
  });

  it('quà trùm đang chờ chọn: vẫn chọn được đúng một lần sau khi khoá lượt đã dọn', async () => {
    let h = await harness(await make());
    await boss(h, 'run:trum:boss');
    await playRuns(h, 20);
    h = await h.reopen();
    expect(keys(h)).not.toContain('run:trum:boss');
    const pick = () => h.ok<{ duplicate: boolean }>('boss.pick', { bossKey: `bossoffer:${h.charId}:moss_bear`, bossId: 'moss_bear', regionId: 'forest', pick: 'potions' });
    expect((await pick()).duplicate).toBe(false);
    h = await h.reopen();
    expect((await pick()).duplicate).toBe(true);
  });

  it('đom đóm: chỉ giữ các chuyến gần nhất, gửi lại chuyến vừa xong không cộng thêm', async () => {
    let h = await harness(await make());
    const ff = (i: number) => h.ok<{ total: number; added: number }>('character.fireflies', { amount: 1, runKey: `forest_01:${i}` });
    for (let i = 0; i < 25; i++) await ff(i);
    h = await h.reopen();
    expect(keys(h)).toHaveLength(RUN_GRANTS_KEPT);
    expect(await ff(24)).toMatchObject({ added: 0, total: 25 });
  });
});

describe('giờ máy sai (K-251231-982)', () => {
  it('từng có lượt ghi giờ tương lai: ván đang chơi vẫn được tính là mới nhất, mở lại không nhận hai lần', async () => {
    let h = await harness(new MemoryStorage());
    // 5 lượt và 5 chuyến đom đóm ghi lúc máy bị vặn tới một năm; máy đã vặn về.
    const future = now() + 365 * 86_400_000;
    await seed(h, Array.from({ length: RUN_GRANTS_KEPT }, (_, i) => [grantRec(h, `run:mai${i}:s0`, future + i), grantRec(h, `ff:forest_01:mai${i}`, future + i)]).flat());
    h = await h.reopen();
    const ff = () => h.ok<{ added: number }>('character.fireflies', { amount: 1, runKey: 'forest_01:nay' });
    await claim(h, 'run:nay:s0');
    await ff();
    h = await h.reopen();
    expect((await claim(h, 'run:nay:s0')).duplicate).toBe(true);
    expect((await ff()).added).toBe(0);
  });
});

/** Một lượt nặng nhất đo được (Lâu Đài: 106 nguồn thưởng) + khoá đom đóm. */
const heavyRun = (h: Harness, i: number): GrantRecord[] => {
  const runId = `${String(i).padStart(8, '0')}-1111-4222-8333-444455556666`;
  const at = 1_800_000_000_000 + i * 60_000;
  const req = `${String(i).padStart(8, '0')}-aaaa-4bbb-8ccc-ddddeeeeffff`;
  return [...Array.from({ length: 106 }, (_, s) => `run:${runId}:e${s}`), `ff:gen:sun_moon_castle:abcd1234:${i}`].map((key) => ({ charId: h.charId, key, requestId: req, at }));
};

describe('cỡ gói nhân vật', () => {
  it('một năm, 3 màn mỗi ngày (bản lưu cũ đã phình) + 300 món chưa bán + 100 món đã bán + mê cung dở lớn nhất: dưới 358 KB', async () => {
    let h = await harness(new MemoryStorage());
    const give = async (n: number) =>
      (await h.ok<{ itemIds: string[] }>('dev.grant', { items: Array.from({ length: n }, () => ({ templateId: 'forest_ring', level: 10, rarity: 'legendary' })) })).itemIds;
    await h.ok('item.sell', { itemIds: await give(100), confirm: true });
    await give(300);
    await h.ok('maze.save', { mazeKey: 'active', levelId: 'gen:sun_moon_castle:1', seed: 'x', runId: 'do', state: { pad: 'x'.repeat(4200) } });
    const forever = [...content.story.quests.map((q) => `story:${q.id}`), ...content.regions.flatMap((r) => (r.bossId ? [`bossoffer:${h.charId}:${r.bossId}`, `bosspick:${h.charId}:${r.bossId}`] : []))];
    await seed(h, forever.map((k) => grantRec(h, k)));
    for (let i = 0; i < 365 * 3; i += 100) await seed(h, Array.from({ length: Math.min(100, 365 * 3 - i) }, (_, j) => heavyRun(h, i + j)).flat());
    const bloated = await bytes(h);
    h = await h.reopen();
    const after = await bytes(h);
    console.log(`[964] phình ${(bloated / 1024).toFixed(0)} KB → gọn ${(after / 1024).toFixed(0)} KB; không tính grants ${((after - Buffer.byteLength(JSON.stringify((await bundle(h)).grants))) / 1024).toFixed(0)} KB`);
    expect(bloated).toBeGreaterThan(512 * 1024);
    expect(after).toBeLessThan(358 * 1024);
    expect(keys(h)).toEqual(expect.arrayContaining(forever));
  });

  it('chơi đều qua lệnh thật, mở lại đầu mỗi màn: sổ phần thưởng không lớn thêm', async () => {
    let h = await harness(new MemoryStorage());
    for (let run = 0; run < 30; run++) {
      h = await h.reopen();
      for (let s = 0; s < 20; s++) await claim(h, `run:n${run}:s${s}`);
      await h.ok('character.fireflies', { amount: 1, runKey: `forest_01:${run}` });
    }
    // Sau lần mở cuối + một lượt: tối đa số lượt giữ lại + lượt đang chơi.
    const all = keys(h);
    expect(new Set(all.filter((k) => /^run(pg)?:/.test(k)).map((k) => k.split(':')[1])).size).toBe(RUN_GRANTS_KEPT + 1);
    expect(all.filter((k) => k.startsWith('ff:'))).toHaveLength(RUN_GRANTS_KEPT + 1);
  });
});
