// S98-02 / BD-1: dữ liệu màn bản đồ to dựng từ ván đang chơi (US-098 AC nhóm 3, 4).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { buildWorld } from '@/sim/golden/scenarios';
import { Tile } from '@/sim/grid';
import { parseAsciiLevel, type Spawn } from '@/sim/level';
import { emptyFrame, mergeSnap, NetMirror } from '@/sim/netSnapshot';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { buildMapScreen, type MapScreenCtx } from './mapScreen';

const content = getContent();
const t = content.mapGuide;
const KID: MapScreenCtx = { character: { classId: 'guardian', level: 1, flags: {} } };
const make = (level: ReturnType<typeof resolveLevel>['level']) => new World(level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', 10) });
const world = (id: string, lvl = 10) => make(resolveLevel(content, id, lvl).level);
/** Màn vẽ tay nhỏ để đặt đúng số cửa / chìa. */
const hand = (rows: string[], region = 'forest') => make(parseAsciiLevel('t', region, 3, rows));
const view = (w: World, ctx: MapScreenCtx = KID) => buildMapScreen(w, ctx);
const rowsOf = (w: World, ctx?: MapScreenCtx) => view(w, ctx).groups.flatMap((g) => g.rows);
const gate = (w: World) => view(w).groups.find((g) => g.id === 'gate')!;
const nexts = (w: World) => rowsOf(w).filter((r) => r.state === 'next');
const finish = (w: World, ids: string[]) => {
  for (const q of w.quests) if (ids.includes(q.id)) Object.assign(q, { progress: q.target, done: true, step: 'Hoàn thành!' });
};
const TWO = 'gen:crystal_mine:a|q=repair.very_hard,thief.very_hard';
const spawn = (w: World, kind: string, data?: Spawn['data']) => w.level.spawns.push({ id: `x_${kind}_${w.level.spawns.length}`, kind, tx: 1, ty: 1, ...(data ? { data } : {}) });
const noteNames = (w: World) => view(w).notes.map((n) => n.name);

describe('US-098M-3 cột phải', () => {
  it('AC-098M-8A-2 đủ 17 câu thay: khoá thì có altText đúng bảng', () => {
    const keys = Object.keys(t.lockedSteps);
    expect(keys.length).toBe(17);
    const bad = keys.filter((k) => {
      const [id, n] = k.split(':') as [string, string];
      const w = world(`gen:${content.storyById.get(id)!.region}:a|s=${id}`, 20);
      return rowsOf(w).find((r) => r.id === `s${n}`)?.altText !== t.lockedSteps[k];
    });
    expect(bad).toEqual([]);
  });
  it('AC-098M-3-1 hai hợp đồng 8 bước: đủ 8 dòng, không trùng, gom theo nhóm, giữ thứ tự', () => {
    const w = world(TWO, 20);
    expect(w.quests.length).toBe(8);
    const groups = view(w).groups.filter((g) => g.id !== 'gate');
    expect(groups.map((g) => g.rows.length)).toEqual([4, 4]);
    expect(groups.flatMap((g) => g.rows.map((r) => r.id))).toEqual(w.quests.map((q) => q.id));
  });
  it('AC-098M-3-1 nhiệm vụ cốt truyện gom theo storyId', () => {
    const w = world('gen:forest:a|s=MQ02-01');
    const [g] = view(w).groups;
    expect([g!.id, g!.rows.length]).toEqual(['MQ02-01', w.quests.length]);
  });
  it('AC-098M-3-3 tên nhóm kèm xong / tổng; dòng là goal (tên chìa theo vùng) + min(progress,target)/target', () => {
    const w = world('gen:crystal_mine:a|q=find_key.very_hard', 20);
    Object.assign(w.quests[0]!, { progress: 99, done: true, step: 'Hoàn thành!' });
    const g = view(w).groups[0]!;
    expect([g.name, g.done, g.total]).toEqual([w.quests[0]!.name.replace(/chìa( khóa)?/g, 'chìa khóa pha lê'), 1, 3]);
    expect(g.rows.find((r) => r.id === 'q1s1')).toMatchObject({ progress: w.quests[0]!.target, target: w.quests[0]!.target });
    expect(g.rows.some((r) => r.text.includes('chìa khóa pha lê'))).toBe(true);
    expect(g.rows.map((r) => r.text).join()).not.toMatch(/chìa(?! khóa pha lê)/);
  });
  it('AC-098M-3-4 bốn trạng thái done / next / open / lock', () => {
    const w = world(TWO, 20);
    finish(w, ['q1s1']);
    const rows = rowsOf(w).slice(0, 8);
    expect(rows.find((r) => r.id === 'q1s1')!.state).toBe('done');
    for (const q of w.quests) {
      const s = rows.find((r) => r.id === q.id)!.state;
      if (w.stageLocked(q)) expect(s, q.id).toBe('lock');
      else if (q.step !== 'Hoàn thành!') expect(['next', 'open'], q.id).toContain(s);
    }
    expect(new Set(rowsOf(w).map((r) => r.state))).toEqual(new Set(['done', 'next', 'open', 'lock']));
  });
  it('bước khóa trả cả chữ gốc, chữ thay và trạng thái khóa; mở khóa thì hết chữ thay (mục 7, 8)', () => {
    const w = world('gen:forest:a|s=MQ02-01');
    const row = () => rowsOf(w).find((r) => r.id === 's3')!;
    expect(row()).toMatchObject({ state: 'lock', text: w.quests[2]!.goal, altText: 'Dọn quái, cứu người' });
    expect(rowsOf(w).filter((r) => r.id !== 's3').every((r) => r.altText === undefined)).toBe(true);
    finish(w, w.quests[2]!.after ?? []);
    expect(row().state).not.toBe('lock');
    expect(row().altText).toBeUndefined();
  });
  it('bước Thử Luyện khóa có bossName → "Hạ quái thử thách"', () => {
    const q = content.talentQuests.find((x) => x.stages.some((s) => s.type === 'elite' && s.bossName))!;
    const i = q.stages.findIndex((s) => s.type === 'elite' && s.bossName);
    const w = world('gen:forest:a|s=MQ02-01');
    w.quests.push({ ...w.quests[0]!, id: `s${i + 1}`, storyId: q.id, after: ['s1'] });
    expect(view(w).groups.find((g) => g.id === q.id)!.rows[0]!.altText).toBe('Hạ quái thử thách');
  });
  it('AC-098M-3-5 đúng một dòng next, là dòng chứa đích nextGoal()', () => {
    const w = world(TWO, 20);
    const goal = w.nextGoal()!;
    expect(goal.step).toBeTruthy();
    expect(nexts(w).map((r) => r.id)).toEqual([goal.step]);
    expect(nexts(world('gen:forest:a|s=MQ02-01')).length).toBe(1);
  });
  it('AC-098M-3-5 đích là chìa / cửa / lối ra → dòng tương ứng ở nhóm mở cổng', () => {
    const key = hand(['#######', '#PK.DX#', '#######']);
    expect(key.nextGoal()!.step).toBe('key');
    expect(nexts(key).map((r) => r.id)).toEqual(['gate:key']);
    key.hero.keys = 1;
    key.keysOnGround.length = 0;
    expect(key.nextGoal()!.step).toBe('door');
    expect(nexts(key).map((r) => r.id)).toEqual(['gate:door']);
    const free = hand(['#####', '#P.X#', '#####']);
    expect(free.nextGoal()!.step).toBe('exit');
    expect(nexts(free).map((r) => r.id)).toEqual(['gate:exit']);
  });
  it('AC-098M-3-5 nextGoal() rỗng hoặc đích không thuộc dòng nào → dòng chưa xong, không khóa, đầu tiên; không theo mức gợi ý', () => {
    const w = world(TWO, 20);
    for (const goal of [null, { x: 0, y: 0, label: 'Gương xoay', step: 'mech' }]) {
      w.nextGoal = () => goal;
      expect(nexts(w).map((r) => r.id)).toEqual([rowsOf(w).find((r) => r.state !== 'done' && r.state !== 'lock')!.id]);
    }
  });
  it('AC-098M-3-6 nhiệm vụ xong toàn ✔ xếp sau nhiệm vụ đang làm; nhóm mở cổng cuối', () => {
    const w = world(TWO, 20);
    finish(w, w.quests.filter((q) => q.group!.id === 'q1').map((q) => q.id));
    const g = view(w).groups;
    expect(g.map((x) => x.id)).toEqual(['q2', 'q1', 'gate']);
    expect(g[1]!.rows.every((r) => r.state === 'done')).toBe(true);
  });
  it('AC-098M-3-7 map 0 cửa: chỉ còn "Ra lối thoát", không số', () => {
    const g = gate(hand(['#####', '#P.X#', '#####']));
    expect([g.name, g.done, g.total]).toEqual(['Mở cổng ra khỏi map', 0, 1]);
    expect(g.rows).toEqual([{ id: 'gate:exit', text: 'Ra lối thoát', state: 'next' }]);
  });
  it('AC-098M-3-7 map 1 cửa: tìm chìa x/1, mở cửa khóa khi chưa có chìa, lối thoát khóa', () => {
    const w = hand(['#######', '#PK.DX#', '#######']);
    expect(gate(w).rows.map((r) => [r.text, r.progress, r.target, r.state])).toEqual([
      ['Tìm chìa khóa hình lá', 0, 1, 'next'],
      ['Mở cửa khóa', 0, 1, 'lock'],
      ['Ra lối thoát', undefined, undefined, 'lock'],
    ]);
  });
  it('AC-098M-3-7 map 2 cửa: O + K đủ T thì xong tìm chìa; mở hết thì lối thoát mở', () => {
    const w = hand(['#########', '#PKKDDX.#', '#########'], 'crystal_mine');
    w.grid.set(w.doors[0]!.tx, w.doors[0]!.ty, Tile.Floor);
    expect(gate(w).rows[0]).toMatchObject({ text: 'Tìm chìa khóa pha lê', progress: 1, target: 2 });
    w.hero.keys = 1;
    expect(gate(w).rows[0]).toMatchObject({ progress: 2, target: 2, state: 'done' });
    expect(gate(w).rows[1]).toMatchObject({ progress: 1, target: 2 });
    expect(gate(w).rows[1]!.state).not.toBe('lock');
    w.grid.set(w.doors[1]!.tx, w.doors[1]!.ty, Tile.Floor);
    expect(gate(w).rows.map((r) => r.state)).toEqual(['done', 'done', 'next']);
    expect([gate(w).done, gate(w).total]).toEqual([2, 3]);
  });
  it('AC-098M-3-2 đầu cột: tên map, màn x/y của màn chính; mê cung tự do không có; phòng trùm dùng lairName', () => {
    expect(view(world('gen:forest:a|s=MQ02-01')).title).toBe('Rừng Đom Đóm');
    expect(view(world('gen:forest:a|s=MQ02-01')).stage).toEqual({ no: 5, total: 8 });
    expect(view(world('gen:forest:a')).stage).toBeUndefined();
    expect(view(world('boss:forest')).title).toBe('Hang Gấu Rêu');
  });
  it('AC-098M-3-9 dựng lại sau khi xong một bước thì số, ✔, next, khóa đổi theo', () => {
    const w = world('gen:forest:a|s=MQ02-01');
    const before = view(w);
    finish(w, ['s1', 's2']);
    const after = view(w);
    expect(after).not.toEqual(before);
    expect(after.groups[0]!.done).toBe(2);
  });
  it('AC-098M-3-10 nhóm bước chuỗi mang tên "Thư tới <vùng>", hợp đồng thường giữ tên gốc', () => {
    for (const c of content.questChains.chains) {
      const step = c.steps[0]!;
      const w = world(`gen:${c.region}:a|q=${step.variant}.medium,thief.medium`, 45);
      const names = view(w, { ...KID, chain: { id: c.id, step: 1 } }).groups.filter((g) => g.id !== 'gate').map((g) => g.name);
      expect(names, c.id).toEqual([t.chains[c.id], w.quests.at(-1)!.name]);
      expect(view(w).groups[0]!.name, c.id).not.toBe(t.chains[c.id]);
    }
  });
});

describe('US-098M-4 cột trái', () => {
  it('AC-098M-4-1 mỗi loại một dòng theo def.id, kể cả đã hạ; 👑 khi có tinh anh; không số con, không vị trí', () => {
    const w = world(TWO, 20);
    const ids = [...new Set(w.enemies.map((e) => e.def.id))];
    Object.assign(w.enemies[0]!, { elite: true });
    for (const e of w.enemies) e.setState('dead', 0);
    const foes = view(w).foes;
    expect(foes.map((f) => f.id)).toEqual(ids);
    expect(foes[0]!).toEqual({ id: ids[0], name: w.enemies[0]!.def.name, atlas: w.enemies[0]!.def.atlas, elite: true, boss: false, line: t.foes[ids[0]!] });
  });
  it('AC-098M-4-3 trùm lấy từ world.boss: tên kèm "trùm", câu theo bossId (5 trùm)', () => {
    const regions = content.regions.filter((r) => r.bossId);
    expect(regions.length).toBe(5);
    for (const r of regions) {
      const w = world(`boss:${r.id}`, r.levelRange![1]);
      const f = view(w).foes.at(-1)!;
      expect(f).toMatchObject({ id: r.bossId, boss: true, atlas: w.boss!.spec.atlas, line: t.bosses[r.bossId!] });
      expect(f.name).toBe(`${w.boss!.spec.name} · trùm`);
    }
  });
  it('AC-098M-4-4 mỗi hàng bảng: có vật → hiện đúng tên, câu, hình; không có → ẩn', () => {
    const has = (region: string, name: string, put: (w: World) => void) => {
      const w = hand(['#####', '#P.X#', '#####'], region);
      expect(noteNames(w), `${name} trước khi đặt`).not.toContain(name);
      put(w);
      expect(noteNames(w), name).toContain(name);
    };
    has('forest', 'Rêu tối', (w) => spawn(w, 'moss'));
    for (const k of ['cdoor', 'cswitch']) has('crystal_mine', 'Cửa pha lê', (w) => spawn(w, k));
    for (const k of ['mcart', 'mswitch', 'mrubble']) has('crystal_mine', 'Xe mỏ', (w) => spawn(w, k));
    for (const [r, v, n] of [['crystal_mine', 'rockfall', 'Đá rơi'], ['crystal_mine', 'minecart', 'Xe lao'], ['mist_swamp', 'geyser', 'Bùn phun'], ['gear_citadel', 'piston', 'Búa đập'], ['sun_moon_castle', 'sunbeam', 'Tia nắng']] as const)
      has(r, n, (w) => spawn(w, 'hazard', { variant: v }));
    has('mist_swamp', 'Bãi bùn', (w) => spawn(w, 'mud'));
    for (const k of ['fog', 'mlamp']) has('mist_swamp', 'Sương dày', (w) => spawn(w, k));
    has('mist_swamp', 'Cầu gãy', (w) => { spawn(w, 'bgap', { opens: 'a' }); spawn(w, 'bpart', { opens: 'a' }); });
    has('mist_swamp', 'Cầu ánh sáng', (w) => { spawn(w, 'bgap', { opens: 'b' }); spawn(w, 'bpart', { opens: 'a' }); });
    for (const k of ['vgate', 'vlever']) has('mist_swamp', 'Cửa van', (w) => spawn(w, k));
    has('gear_citadel', 'Tường đổi chỗ', (w) => spawn(w, 'gwall'));
    has('gear_citadel', 'Băng chuyền', (w) => spawn(w, 'conveyor'));
    for (const k of ['crate', 'bplate', 'bdoor']) has('gear_citadel', 'Đẩy hộp', (w) => spawn(w, k));
    for (const k of ['rroom', 'rlever']) has('gear_citadel', 'Phòng xoay', (w) => spawn(w, k));
    for (const k of ['pdoor', 'pdisk']) has('sun_moon_castle', 'Cửa Nguyệt', (w) => spawn(w, k));
    for (const k of ['lmirror', 'lgate', 'receptor']) has('sun_moon_castle', 'Gương xoay', (w) => spawn(w, k));
    has('sun_moon_castle', 'Cầu trên cao', (w) => spawn(w, 'lstair'));
    for (const k of ['cartrun', 'cartrock']) has('crystal_mine', 'Xe tốc hành', (w) => spawn(w, k));
    expect(view(world('village', 1)).notes).toEqual([{ name: 'Căn cứ', line: 'Ở gần Đèn Trụ là an toàn.', frame: 'icons_ui/note_base' }]);
    expect(t.notes.every((n) => n.frame.includes('/'))).toBe(true);
  });
  it('AC-098M-4-4 ban đêm theo world.hasDayNight', () => {
    expect(noteNames(world('gen:forest:a'))).toContain('Ban đêm');
    expect(noteNames(hand(['#####', '#P.X#', '#####'], 'village'))).not.toContain('Ban đêm');
  });
  it('AC-098M-4-4 cửa khóa ghi "còn N", mở hết thì ẩn', () => {
    const w = hand(['#########', '#PKKDDX.#', '#########'], 'gear_citadel');
    const door = () => view(w).notes.find((n) => n.name === 'Cửa khóa');
    expect(door()).toEqual({ name: 'Cửa khóa', line: 'Mở bằng chìa khóa dây cót.', frame: 'tiles_gear_citadel/door_locked', left: 2 });
    for (const d of w.doors) w.grid.set(d.tx, d.ty, Tile.Floor);
    expect(door()).toBeUndefined();
  });
  it('AC-098M-4-4 "Đòn đỏ", "Quầng sáng" chỉ khi còn tinh anh / trùm và liveRules bật; đúng thứ tự bảng', () => {
    const w = world('gen:forest:a');
    const e = w.enemies[0]!;
    w.creep = null;
    Object.assign(e, { elite: true });
    expect(noteNames(w)).not.toContain('Đòn đỏ');
    w.creep = {} as World['creep'];
    expect(noteNames(w).slice(0, 2)).toEqual(['Đòn đỏ', 'Quầng sáng']);
    for (const x of w.enemies) if (x.elite) x.setState('dead', 0);
    expect(noteNames(w)).not.toContain('Đòn đỏ');
    expect(noteNames(w)).not.toContain('Quầng sáng');
    const b = world('boss:forest');
    b.creep = {} as World['creep'];
    expect(noteNames(b)).toContain('Đòn đỏ');
    expect(noteNames(b)).not.toContain('Quầng sáng');
  });
  it('AC-098M-4-5 vật ở ô chưa khám phá vẫn được nhắc, không kèm vị trí hay số lượng', () => {
    const w = world('gen:forest:a');
    spawn(w, 'moss');
    w.vision.explored.fill(0);
    const n = view(w).notes.find((x) => x.name === 'Rêu tối')!;
    expect(Object.keys(n).sort()).toEqual(['frame', 'line', 'name']);
    expect(JSON.stringify(view(w))).not.toMatch(/"(tx|ty|x|y|count|pos)":/);
  });
  const side = (region: string) => content.story.quests.filter((q) => q.kind === 'side' && q.region === region);
  it('AC-098M-4-6 việc phụ: dòng available của sideRows + Thử Luyện đúng vùng đang nhận được', () => {
    const flags = Object.fromEntries(content.story.quests.filter((q) => q.kind === 'main').map((q) => [`story:${q.id}`, true as const]));
    const c = { classId: 'guardian' as const, level: 60, flags };
    const v = view(world('gen:forest:a'), { character: c });
    const free = side('forest').filter((q) => v.sides.some((s) => s.id === q.id));
    expect(free.length).toBeGreaterThan(0);
    const trial = v.sides.find((s) => s.id.startsWith('TL-'))!;
    expect(content.storyById.get(trial.id)!.region).toBe('forest');
    for (const s of v.sides) {
      const q = content.storyById.get(s.id)!;
      expect(s).toEqual({ id: q.id, title: q.title.split(' · ')[0], giver: q.giver, sub: `${content.story.npcs[q.giver]!.name} giao` });
    }
    expect(view(world('gen:forest:a'), { character: null }).sides).toEqual([]);
  });
  it('AC-098M-4-7 việc còn khóa gộp một dòng "Còn N việc mở sau.", N = 0 thì không có; chuỗi thư không tính', () => {
    const w = world('gen:forest:a');
    const v = view(w);
    const locked = side('forest').length - v.sides.length;
    expect(v.lockedSides).toBe(`Còn ${locked} việc mở sau.`);
    expect(view(w, { ...KID, chain: { id: 'L1', step: 2 } }).lockedSides).toBe(v.lockedSides);
    expect(view(w, { ...KID, chain: { id: 'L1', step: 2 } }).sides).toEqual(v.sides);
    expect(view(w, { character: null }).lockedSides).toBeUndefined();
    const flags = Object.fromEntries(content.story.quests.map((q) => [`story:${q.id}`, true as const]));
    const all = view(w, { character: { classId: 'guardian', level: 60, flags } });
    expect(all.sides.filter((s) => !s.id.startsWith('TL-'))).toEqual([]); // việc đã xong không còn dòng
    expect(all.lockedSides).toBeUndefined();
  });
  it('AC-098M-4-8 bẫy gai: đúng một dòng, tên / câu / hình theo vùng; map không có spike thì không', () => {
    const want = {
      forest: ['Bẫy gai', 'Đợi gai thụt xuống rồi đi.'],
      crystal_mine: ['Bẫy đá', 'Đợi đá biến mất rồi đi.'],
      mist_swamp: ['Cột bùn', 'Đợi cột bùn xẹp rồi đi.'],
      gear_citadel: ['Máy dập', 'Đợi đầu dập nhấc lên rồi đi.'],
      sun_moon_castle: ['Vạch sáng', 'Đợi vạch sáng tắt rồi đi.'],
    };
    const traps = new Set(Object.values(want).map((x) => x[0]));
    for (const [region, [name, line]] of Object.entries(want)) {
      const w = hand(['######', '#P^^X#', '######'], region);
      expect(view(w).notes.filter((n) => traps.has(n.name)), region).toEqual([{ name, line, frame: `tiles_${region}/spike_2` }]);
      expect(noteNames(hand(['#####', '#P.X#', '#####'], region)).filter((n) => traps.has(n))).toEqual([]);
    }
  });
});

describe('Làng, phòng trùm, chơi chung', () => {
  it('Làng: tên Làng, một dòng "Lên đường", không nhóm mở cổng, không quái', () => {
    const v = view(world('village', 1));
    expect(v.title).toBe('Làng Đom Đóm');
    expect(v.groups).toEqual([{ id: 'village', name: 'Lên đường', done: 0, total: 1, rows: [{ id: 'village:gate', text: 'Đi tới cổng Rừng (phía trên)', state: 'next' }] }]);
    expect(v.foes).toEqual([]);
  });
  it('K-321: lối sáng trỏ cổng nào thì dòng "Lên đường" nói cổng đó; không có lối thì không có dòng', () => {
    const rows = (gate: string | null) => view(world('village', 1), { ...KID, gate }).groups.flatMap((g) => g.rows.map((r) => r.text));
    expect(rows('forest')).toEqual(['Đi tới cổng Rừng (phía trên)']);
    expect(rows('crystal_mine')).toEqual([`Đi tới cổng ${content.regionById.get('crystal_mine')!.name}`]);
    expect(rows(null)).toEqual([]);
  });
  it('phòng trùm: dòng cuối "Ra cổng", khóa khi trùm còn sống, mở khi trùm hạ; trùm hạ rồi vẫn trong danh sách quái', () => {
    const w = world('boss:forest');
    expect(gate(w).rows.at(-1)).toEqual({ id: 'gate:exit', text: 'Ra cổng', state: 'lock' });
    w.boss!.set('defeated', 0);
    expect(gate(w).rows.at(-1)!.state).toBe('next');
    expect(view(w).foes.some((f) => f.boss)).toBe(true);
  });
  it('chơi chung: máy khách dựng từ ảnh đồng bộ ra cùng dữ liệu nhiệm vụ, quái, chú ý', () => {
    const sc = { id: 'm', level: 'gen:crystal_mine:net3', cls: 'ranger' as const, seed: 'n3', mode: 'bot' as const, ticks: 0, heroLevel: 20, mazeLevel: 20 };
    const host = buildWorld(sc, 2);
    const guest = buildWorld(sc, 2);
    guest.viewSeat = 1;
    const mirror = new NetMirror(guest);
    const q = host.quests[0]!;
    if (q) finish(host, [q.id]);
    host.heroes[0]!.keys = 1;
    host.enemies[0]!.setState('dead', host.time);
    const f = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(host.netFull())));
    mirror.apply(f, null, 0, f.t);
    const a = view(host);
    const b = view(guest);
    expect(b.groups.map((g) => [g.id, g.done, g.rows.map((r) => [r.id, r.progress, r.state === 'done', r.state === 'lock'])])).toEqual(a.groups.map((g) => [g.id, g.done, g.rows.map((r) => [r.id, r.progress, r.state === 'done', r.state === 'lock'])]));
    expect(b.foes).toEqual(a.foes);
    expect(b.notes).toEqual(a.notes);
  });
});
