// K-260101-57b: chữ hiện cho bé và câu đọc to không được lọt mã nội bộ (PD-, K-, AC-, US-, TBD, TẠM…).
// Quét: mọi giá trị chuỗi trong src/content/data (trừ mã định danh `id` / `prereq` và ghi chú cho người làm `_…` / `note`, không màn nào đọc), mọi chuỗi / chữ JSX trong mã nguồn (chú thích không tính), index.html.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseSync } from 'vite';
import { describe, expect, it } from 'vitest';

const CODE = /\b(PD|AC|US|TC|BUG|DQ|RQ|BD|GT|IN|RV|NET|SKIN|DES|SKILL|SLOT|PET|NPC|EP|UI|ROOM|COS|ACC|REL|S9\d)-\d|\b[KBE]-\d{2,}|\bTBD\b|T\.B\.D|\bTẠM\b|\[tạm\]|\[cân bằng\]|\bTODO\b|\bFIXME\b/u;

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

function jsonStrings(v: unknown, path: string, out: [string, string][]) {
  if (typeof v === 'string') out.push([path, v]);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('_') && !['id', 'prereq', 'note'].includes(k)) jsonStrings(x, `${path}.${k}`, out);
}
function sourceStrings(file: string): [string, string][] {
  const out: [string, string][] = [];
  const visit = (n: unknown) => {
    if (!n || typeof n !== 'object') return;
    const o = n as { type?: string; value?: unknown; start?: number };
    const text = o.type === 'Literal' || o.type === 'JSXText' ? o.value : o.type === 'TemplateElement' ? (o.value as { cooked?: string }).cooked : undefined;
    if (typeof text === 'string') out.push([`${file}@${o.start}`, text]);
    Object.values(n).forEach(visit);
  };
  const r = parseSync(file, readFileSync(file, 'utf8'));
  expect(r.errors).toEqual([]);
  visit(r.program);
  return out;
}
const leaks = (all: [string, string][]) => all.filter(([, t]) => CODE.test(t)).map(([where, t]) => `${where}: ${t.trim()}`);

describe('chữ cho bé không lọt mã nội bộ', () => {
  it('dữ liệu nội dung', () => {
    const all: [string, string][] = [];
    for (const f of walk('src/content').filter((x) => x.endsWith('.json'))) jsonStrings(JSON.parse(readFileSync(f, 'utf8')), f, all);
    expect(all.length).toBeGreaterThan(1000);
    expect(leaks(all)).toEqual([]);
  });
  it('chuỗi trong mã nguồn và index.html', () => {
    const files = walk('src').filter((f) => /\.tsx?$/.test(f) && !/\.(test|d)\.tsx?$/.test(f));
    const strings = files.flatMap(sourceStrings);
    expect(strings.length).toBeGreaterThan(1000);
    expect(leaks([...strings, ['index.html', readFileSync('index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '')]])).toEqual([]);
  });
});
