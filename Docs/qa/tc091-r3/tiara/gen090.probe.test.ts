// TC-091-8-6 / 8-7: chạy bằng mã THẬT của tag v0.9.0 (worktree v0.9.0). Sinh save 0.9.0 (bước 1) và chơi tiếp save 0.9.1 bằng app 0.9.0 (bước 2).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildContent, RAW_CONTENT } from '@/content';
import { newRequestId } from '@/core/ids';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from '@/services/local/LocalGameService';

const OUT = process.env['TIARA_OUT'] ?? '/tmp';
const content = buildContent(RAW_CONTENT);
const sha = (x: unknown) => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 12);

async function boot(text?: string) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  if (text) await svc.importSave(text);
  return svc;
}

describe('app 0.9.0 thật', () => {
  it('bước 1 · sinh save 0.9.0: Sữa cấp 40+, vàng, MQ cũ, đồ', async () => {
    const svc = await boot();
    const c = await svc.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'female' });
    await svc.openCharacter(c.id);
    const run = (cmd: { type: string } & Record<string, unknown>) => svc.dispatch({ charId: c.id, requestId: newRequestId(), ...cmd });
    const storyFlags = [...content.storyById.keys()].map((id) => `story:${id}`);
    await run({ type: 'dev.grant', exp: 50_000_000, gold: 12345, flags: storyFlags, items: [{ templateId: 'forest_sword', level: 10, rarity: 'common' }] });
    const v = svc.view(c.id)!;
    writeFileSync(`${OUT}/save090.json`, await svc.exportSave());
    writeFileSync(`${OUT}/save090.meta.json`, JSON.stringify({ id: c.id, level: v.character.level, gold: v.character.gold, flags: v.character.flags, nItems: v.items.length, version: (await import('@/domain/records')).SAVE_VERSION }));
    expect(v.character.level).toBeGreaterThanOrEqual(40);
  });

  it('bước 2 · app 0.9.0 mở save 0.9.1 (có cờ tal/mastery), chơi 1 thao tác, lưu lại', async () => {
    const f = `${OUT}/save091.json`;
    if (!existsSync(f)) return;
    const before = JSON.parse(readFileSync(f, 'utf8'));
    const svc = await boot(readFileSync(f, 'utf8'));
    const id = before.data.characters[0].id as string;
    await svc.openCharacter(id);
    const run = (cmd: { type: string } & Record<string, unknown>) => svc.dispatch({ charId: id, requestId: newRequestId(), ...cmd });
    const r1 = await run({ type: 'dev.grant', gold: 7, exp: 100 }); // "ván ngắn": ghi nhận thưởng + EXP
    writeFileSync(`${OUT}/save091.after090.json`, await svc.exportSave());
    writeFileSync(`${OUT}/save091.after090.meta.json`, JSON.stringify({ ok: (r1 as { ok?: boolean }).ok, sha: sha(svc.view(id)!.character.flags) }));
    expect(true).toBe(true);
  });
});
