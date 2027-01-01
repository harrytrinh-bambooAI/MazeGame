import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';
import { content } from './testkit';

const sort = (d: any) => JSON.stringify(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => JSON.stringify(x)).sort() : v])));
describe('X-1', () => {
  it('bản 4 thật (app 0.9.6) → 6, tạo bé Gọi Thú, xuất, nhập lại, mở 2 lần', async () => {
    const text = readFileSync('/Users/harry/.claude/jobs/51cfd598/tmp/hl18-tmp/shots/save-096.json', 'utf8');
    const src = JSON.parse(text);
    const a = new MemoryStorage();
    const s = new LocalGameService(a, content, { allowDev: true, now: () => Date.now() });
    await s.init();
    await s.importSave(text);
    for (const c of src.data.characters) await s.openCharacter(c.id);
    const made: any = await s.createCharacter({ name: 'Thu', classId: 'beastmaster', gender: 'female' });
    await s.openCharacter(made.id);
    const out1 = await s.exportSave();
    const b = new MemoryStorage();
    const t = new LocalGameService(b, content, { allowDev: true, now: () => Date.now() });
    await t.init();
    await t.importSave(out1);
    const d0 = await b.exportData();
    for (let i = 0; i < 2; i++) for (const c of d0.characters) await t.openCharacter(c.id);
    const d2 = await b.exportData();
    for (const c of d0.characters) await t.openCharacter(c.id);
    const d3 = await b.exportData();
    const old = src.data.characters.map((c: any) => { const n: any = d2.characters.find((x) => x.id === c.id); return [c.name, Object.keys(c).filter((k) => k !== 'updatedAt' && JSON.stringify(c[k]) !== JSON.stringify(n[k])), d2.items.filter((x: any) => x.charId === c.id).length, src.data.items.filter((x: any) => x.charId === c.id).length]; });
    const nb: any = d2.characters.find((x) => x.id === made.id);
    process.stdout.write(`@@ X1 ${JSON.stringify({ saveVersion: JSON.parse(out1).saveVersion, meta: await b.getMeta('saveVersion'), chars: d2.characters.map((c: any) => c.classId), old, beMoi: [nb.name, nb.classId, nb.gender, d2.items.filter((x: any) => x.charId === made.id).length], nhapLai_giong: sort(JSON.parse(out1).data) === sort(d0), mo2_giong: sort(d2) === sort(d3) })}\n`);
    expect(d2.characters).toHaveLength(5);
  });
});
