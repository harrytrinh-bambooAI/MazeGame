// Probe QA 0.9.0 R1 (Helen): TC-090-8-1 (3 bản hỏng).
import { QuestChainsSchema } from './schemas';
import { getContent } from '@/content';
const good = JSON.parse(JSON.stringify(getContent().questChains));
const msg = (o: unknown) => { const r = QuestChainsSchema.safeParse(o); return r.success ? 'OK' : r.error.issues.map((i) => i.path.join('.')).join(' | '); };
describe('QA090 R1 · TC-090-8-1', () => {
  it('tệp thật parse OK; 3 bản hỏng ném lỗi nêu đúng trường', () => {
    expect(msg(good)).toBe('OK');
    const a = JSON.parse(JSON.stringify(good)); a.chains[0].steps.pop();
    const b = JSON.parse(JSON.stringify(good)); b.chains[1].steps[1].template = 'zzz';
    const c = JSON.parse(JSON.stringify(good)); delete c.chains[2].region;
    const d = JSON.parse(JSON.stringify(good)); d.chains[3].steps[0].region = 'moon'; // vùng lạ: schema không bắt (test nội dung bắt)
    console.log('R1-8-1', JSON.stringify([msg(a), msg(b), msg(c), msg(d)]));
    expect(msg(a)).toContain('chains.0.steps');
    expect(msg(b)).toContain('chains.1.steps.1.template');
    expect(msg(c)).toContain('chains.2.region');
  });
});
