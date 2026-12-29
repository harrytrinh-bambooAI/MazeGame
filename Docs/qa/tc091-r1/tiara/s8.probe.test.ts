// TC-091-8-6 / 8-7 / 8-9 (Tiara, R1). Chạy trong worktree 0.9.1. Cần TIARA_OUT có save090.json (sinh bằng gen090 trên mã thật tag v0.9.0).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { buildContent, RAW_CONTENT } from '@/content';
import { newRequestId } from '@/core/ids';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from '@/services/local/LocalGameService';
import { talentOwned, talentSpend, talentTreeOf, talentLive } from '@/domain/character/talents';
import { masteryStars } from '@/domain/character/mastery';
import { LocalAccountStore } from '@/app/accountId';
import { SyncedAccountStore, type AccountApi } from '@/app/accountServer';

const OUT = process.env['TIARA_OUT'] ?? '/tmp';
const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const L = 'khien_day_len';
const strip = (x: unknown): unknown => JSON.parse(JSON.stringify(x, (k, v) => (k === 'updatedAt' || k === 'exportedAt' || k === 'checksum' ? undefined : v)));

async function boot(content: typeof live, text: string) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  await svc.importSave(text);
  return svc;
}

describe('TC-091-8-6 · save 0.9.0 thật mở bằng 0.9.1 (TALENT_LIVE bật)', () => {
  it('cây trống, 8 điểm, mọi tầng khoá (📜/prev) kể cả cấp 40+, ⭐ 0, mọi thứ khác nguyên', async () => {
    const text = readFileSync(`${OUT}/save090.json`, 'utf8');
    expect(talentLive(live)).toBe(true);
    const before = JSON.parse(text).data;
    const svc = await boot(live, text);
    const id = before.characters[0].id as string;
    const v = (await svc.openCharacter(id));
    const c = v.character;
    expect(c.level).toBeGreaterThanOrEqual(40);
    const tree = talentTreeOf(live, c.classId)!;
    const s = talentSpend(live, tree, talentOwned(live, c.classId, c.flags), c.level, c.flags);
    const states = Object.fromEntries(s.nodes.map((n) => [n.id, n.state]));
    console.log('STATES', JSON.stringify(states), 'spent', s.spent, 'left', s.left, 'stars', masteryStars(c.flags, c.classId, L), 'cờ tal/mastery', Object.keys(c.flags).filter((f) => /^(tal|mastery):/.test(f)).length);
    expect([s.spent, s.left]).toEqual([0, 8]);
    expect(s.nodes.filter((n) => n.tier > 0).every((n) => n.state === 'quest' || n.state === 'prev')).toBe(true);
    expect(masteryStars(c.flags, c.classId, L)).toBe(0);
    // băm phần không thuộc Lối: toàn bộ dữ liệu save trước = sau (trừ cờ thời gian)
    const after = JSON.parse(await svc.exportSave()).data;
    expect(strip(after.characters)).toEqual(strip(before.characters));
    for (const k of ['items', 'stacks', 'grants', 'sales', 'shops', 'mazes', 'ledger']) expect(strip(after[k]), k).toEqual(strip(before[k]));
    const keep = ['gold', 'level', 'exp', 'classId'];
    for (const k of keep) expect((c as never)[k]).toEqual(before.characters[0][k]);
  });
});

describe('TC-091-8-7 · round trip qua app 0.9.0 thật', () => {
  it('bước A: tạo save 0.9.1 có tal t0..t2 + mastery (ghi save091.json)', async () => {
    const text = readFileSync(`${OUT}/save090.json`, 'utf8');
    const svc = await boot(live, text);
    const id = JSON.parse(text).data.characters[0].id as string;
    await svc.openCharacter(id);
    const run = (cmd: { type: string } & Record<string, unknown>) => svc.dispatch<{ ok?: boolean }>({ charId: id, requestId: newRequestId(), ...cmd });
    await run({ type: 'dev.grant', flags: ['story:TL-guardian-10', 'story:TL-guardian-20', 'story:TL-guardian-30'] });
    for (const n of [1, 2, 3]) await run({ type: 'talent.buy', nodeId: `${L}.t${n}` });
    await run({ type: 'talent.pick', laneId: L });
    await run({ type: 'talent.mastery', counts: { [L]: 1e6 } });
    const flags = Object.keys(svc.view(id)!.character.flags).filter((f) => /^(tal|mastery):/.test(f)).sort();
    console.log('CỜ 0.9.1', JSON.stringify(flags));
    expect(flags.length).toBeGreaterThanOrEqual(4);
    writeFileSync(`${OUT}/save091.json`, await svc.exportSave());
    writeFileSync(`${OUT}/save091.flags.json`, JSON.stringify(flags));
  });
  it('bước C (sau khi chạy gen090 bước 2 bằng 0.9.0): đọc lại bằng 0.9.1, diff cờ rỗng', async () => {
    const f = `${OUT}/save091.after090.json`;
    if (!existsSync(f)) return console.log('CHƯA có save091.after090.json — chạy gen090 bước 2');
    const want = JSON.parse(readFileSync(`${OUT}/save091.flags.json`, 'utf8')) as string[];
    const svc = await boot(live, readFileSync(f, 'utf8'));
    const id = JSON.parse(readFileSync(f, 'utf8')).data.characters[0].id as string;
    const got = Object.keys((await svc.openCharacter(id)).character.flags).filter((x) => /^(tal|mastery):/.test(x)).sort();
    console.log('CỜ SAU 0.9.0', JSON.stringify(got));
    expect(got).toEqual(want);
  });
});

// ---- TC-091-8-9 · đồng bộ 2 máy: luật hiện có (SyncedAccountStore) ----
const mem = () => { const m = new Map<string, string>(); return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) }; };
function fake() {
  const accounts = new Map<string, { name: string; save: object | null; updatedAt: number }>();
  const o: AccountApi & { accounts: typeof accounts } = {
    accounts,
    async create(name: string, save?: object, updatedAt?: number) { accounts.set('K4821', { name, save: save ?? null, updatedAt: updatedAt ?? 1 }); return { id: 'K4821', name, updatedAt: updatedAt ?? 1 }; },
    async get(id: string) { const a = accounts.get(id)!; return { id, ...a }; },
    async put(id: string, save: object, updatedAt: number) { const a = accounts.get(id)!; if (updatedAt > a.updatedAt) return Object.assign(a, { save, updatedAt }), { saved: true, updatedAt }; return { saved: false, save: a.save!, updatedAt: a.updatedAt, name: a.name }; },
  } as never;
  return o;
}
const sv = (flags: string[]) => ({ character: { level: 20, exp: 5, gold: 0, flags: Object.fromEntries(flags.map((f) => [f, true])) } });
const A = ['tal:guardian:khien_day_len.t1', 'mastery:guardian:khien_day_len:1', 'mastery:guardian:khien_day_len:2'];
const B = ['tal:guardian:khien_day_len.t1', 'tal:guardian:khien_day_len.t2', 'mastery:guardian:khien_day_len:1', 'mastery:guardian:khien_day_len:2', 'mastery:guardian:khien_day_len:3'];
const bossA = ['boss:forest_a'];
const bossB = ['boss:forest_a', 'boss:forest_b'];

async function twoDevices(a: string[], b: string[], serverNewer: boolean) {
  const api = fake();
  let local = sv(a);
  const clock = { at: 100 };
  const imported: unknown[] = [];
  const bridge = { exportSave: async () => ({ save: local, updatedAt: clock.at }), importSave: async (x: object) => (imported.push(x), local = x as never, 'c') };
  const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge as never, mem());
  await s.ensure('c1', 'Kem');
  clock.at = serverNewer ? 400 : 900;
  api.accounts.set('K4821', { name: 'Kem', save: sv(b), updatedAt: 500 });
  const res = await s.sync('c1');
  return { res, flags: Object.keys((local as { character: { flags: object } }).character.flags).sort(), serverFlags: Object.keys(((api.accounts.get('K4821')!.save as ReturnType<typeof sv>).character.flags)).sort() };
}

describe('TC-091-8-9 · đồng bộ 2 máy cùng bé theo luật cờ hiện có', () => {
  for (const newer of [true, false]) {
    it(`máy B (T1+T2, ⭐3) ${newer ? 'mới hơn' : 'cũ hơn'} máy A (T1, ⭐2): tal/mastery xử như cờ boss:*`, async () => {
      const t = await twoDevices(A, B, newer);
      const boss = await twoDevices(bossA, bossB, newer);
      console.log('SYNC', newer, JSON.stringify({ tal: t.res, boss: boss.res, flagsTal: t.flags.length, serverTal: t.serverFlags.length }));
      expect(t.res).toBe(boss.res); // cùng hành vi: không luật riêng
      const star = (fl: string[]) => Math.max(0, ...fl.filter((f) => f.startsWith('mastery:')).map((f) => Number(f.split(':')[3])));
      console.log('⭐ máy A sau sync =', star(t.flags), '· server =', star(t.serverFlags));
    });
  }
});
void off;
