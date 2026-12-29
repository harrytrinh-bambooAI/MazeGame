// June · TC-091-X-11: ghi kết quả pickQuests (200 seed × mọi vùng × độ khó × số lượng) ra tệp JSON; chạy trên 0.9.1 (cờ tắt + bật) và trên v0.9.0 rồi so băm.
import { writeFileSync } from 'node:fs';
import { buildContent, getContent, RAW_CONTENT, type QuestDifficulty } from '@/content';
import { Rng } from '@/core/rng';
import { pickQuests } from '@/sim/quests';

const variants: Record<string, ReturnType<typeof getContent>> = { default: getContent() };
const raw = RAW_CONTENT as unknown as { talents?: object };
if (raw.talents) {
  variants['live0'] = buildContent({ ...RAW_CONTENT, talents: { ...raw.talents, live: false } } as never);
  variants['live1'] = buildContent({ ...RAW_CONTENT, talents: { ...raw.talents, live: true } } as never);
}
const DIFFS: QuestDifficulty[] = ['medium', 'hard', 'very_hard'];
describe('X-11 dump', () => {
  it('ghi', () => {
    const res: Record<string, string> = {};
    for (const [name, c] of Object.entries(variants)) {
      const lines: string[] = [];
      for (const r of c.regions) for (let s = 0; s < 200; s++) for (const d of DIFFS) for (const n of [1, 2, 3]) {
        const rng = new Rng(`x11-${s}`);
        const q = pickQuests(c, r.id, rng, d, n, s % 3 === 0 ? ['rescue'] : []);
        lines.push(`${r.id}|${s}|${d}|${n}|${q.map((x) => x.templateId + ':' + x.difficulty).join(',')}|${rng.next()}`);
      }
      res[name] = lines.join('\n');
    }
    writeFileSync(process.env['X11_OUT']!, JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, { n: v.split('\n').length, v }]))));
  });
});
