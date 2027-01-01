import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import { ClassId } from '@/content';
import { Rng } from '@/core/rng';
import { canEquip } from '@/domain/items/equipment';
import { makeItemRecord, rollItemSpec } from '@/domain/items/items';
import { kitSkillsFor } from '@/domain/character/classKit';
import { variantFlag } from '@/domain/character/skillBooks';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness } from './testkit';

const out = (id: string, v: unknown) => process.stdout.write(`@@ ${id} ${JSON.stringify(v)}\n`);
const WS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const all = () => [...content.itemTemplates.values()] as any[];

it('4-1/7-8 tên, icon, chỉ số', () => {
  const icons = new Set<string>();
  const dir = new URL('../../../public/', import.meta.url);
  out('4-1', { items: all().filter((t) => t.cls4Only && t.slot === 'weapon').map((t) => [t.id, t.name, t.weaponType, t.icon]), stats: WS.map((w) => content.itemization.weaponStats[w]) });
  void icons; void dir;
});
it('4-2 5 nghề × 3 vũ khí', async () => {
  const res: any[] = [];
  for (const cls of ClassId.options.filter((c) => c !== 'beastmaster')) {
    const h = await harness(new MemoryStorage(), cls);
    for (const w of WS) {
      const spec = rollItemSpec(content, new Rng(cls + w), { template: content.itemTemplates.get(`guide_${w}`)!, level: 1, rarity: 'common', forClass: 'beastmaster' });
      const item = makeItemRecord(spec, { id: w, charId: h.charId, source: 'STARTER', now: 1 });
      res.push([cls, w, canEquip(content, h.view().character, new Map([[item.id, item]]), item)]);
    }
  }
  out('4-2', { n: res.length, wrong: res.filter((r) => r[2] === 'WRONG_CLASS').length, other: res.filter((r) => r[2] !== 'WRONG_CLASS') });
});
it('7-1/7-2/7-5 bộ', () => {
  const set: any = content.sets.get('beast_friend');
  const p = all().filter((t) => t.setId === 'beast_friend');
  const chests = [...content.storyById.values()].flatMap((q: any) => (q.grants.chest?.options ? [q.grants.chest] : []));
  out('7-1', { name: set.name, el: set.element, aff: set.classAffinity, wearSlots: [...new Set(p.filter((t) => t.slot !== 'weapon').map((t) => t.slot))], weapons: p.filter((t) => t.slot === 'weapon').length });
  const st: any = content.setTiers;
  out('7-2', { mult: Object.entries(st.tiers).map(([k, v]: any) => [k, v.name, v.mult]), colorByElement: Object.keys(st.colorByElement ?? {}), pieces2: st.pieces2.stat.beast_friend, rows: st.bySet.beast_friend });
  out('7-5', { chestsWithSetPick: chests.flatMap((c: any) => c.options.filter((o: string) => o.startsWith('set:'))).length, milestones: [...content.storyById.values()].filter((q: any) => q.grants.milestone).map((q: any) => q.id) });
});
it('7-11 công thức 6 vũ khí + 8 đồ', () => {
  const r = [...content.recipes.values()].flatMap((x: any) => ('byClass' in x.output ? [content.itemTemplates.get(x.output.byClass.beastmaster) as any] : []));
  out('7-11', { total: r.length, weapon: r.filter((t) => t.slot === 'weapon').length, gear: r.filter((t) => t.setId === 'beast_friend').length });
});
it('7-17 hai sách → +12', async () => {
  const h = await harness(new MemoryStorage(), 'beastmaster');
  await h.ok('dev.grant', { stacks: { 'book:variant_1': 1, 'book:variant_2': 1 }, flags: [variantFlag('x')] });
  const get = (x: any) => ({ pages: x.view().stacks.get('page:skill')?.qty ?? 0, books: ['book:variant_1', 'book:variant_2', 'book:variant'].reduce((a, k) => a + (x.view().stacks.get(k)?.qty ?? 0), 0) });
  const a = await h.reopen(); const b = await a.reopen();
  out('7-17', { first: get(a), second: get(b), saveVersion: await b.storage.getMeta('saveVersion') });
});
it('5-22 cấp 9 → 10, mở lại', async () => {
  for (const w of WS) {
    const h = await harness(new MemoryStorage(), 'beastmaster');
    const view = (x: any) => { const c = x.view().character; const k = kitSkillsFor(content, 'beastmaster', c.level, c.flags, w); return { lv: c.level, K: k.K?.id, keys: Object.keys(k) }; };
    let exp = 0;
    while (h.view().character.level < 9) { await h.ok('dev.grant', { exp: 100 }); if (++exp > 5000) break; }
    const before = view(h);
    while (h.view().character.level < 10) await h.ok('dev.grant', { exp: 100 });
    const after = view(h); const re = view(await h.reopen());
    out('5-22', { w, before, after, reopen: re });
  }
});
