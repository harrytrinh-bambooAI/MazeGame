// K-260101-35: mỗi hệ của Lối / nhánh trên cây năng khiếu phải có màu riêng (trước đây hệ lạ rơi về màu Kim).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import engines from '../content/data/engines.json';
import talents from '../content/data/talents.json';
import { elOf } from './talentModel';

const css = (f: string) => readFileSync(`src/ui/${f}`, 'utf8');
const palette = css('../app/skillPopupApi.ts').match(/const LINE_COLOR[^{]*=\s*\{([^}]*)\}/)![1]!;
const lineColor = (el: string) => palette.match(new RegExp(`\\b${el}: '(#\\w+)'`))![1]!.toLowerCase();
const rule = (sheet: string, sel: string) => sheet.match(new RegExp(`^${sel.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`, 'm'))?.[1] ?? '';
const laneElements = [...new Set(engines.lanes.map((l) => l.element))];
const NAME: Record<string, string> = { thucvat: 'tv' };

describe('K-260101-35 màu hệ trên cây năng khiếu', () => {
  it.each(laneElements)('hệ %s của Lối có lớp màu riêng, không rơi về Kim', (element) => {
    const el = elOf(element);
    expect(el).toBe(NAME[element] ?? element);
    for (const v of ['--el:', '--el-main:', '--el-dark:']) expect(rule(css('talentTab.css'), `.el-${el}`), `.el-${el} ${v}`).toContain(v);
    expect(rule(css('talentRing.css'), `.tr-book .el-${el}`)).toContain('--el:');
  });
  it('mọi nhánh của mọi nghề đều có màu trên vòng', () => {
    const missing = talents.trees.flatMap((t) =>
      (t.branches as { id: string; el?: string; laneId?: string }[]).flatMap((b) => {
        const lane = engines.lanes.find((l) => l.id === b.laneId);
        const el = lane ? elOf(lane.element) : b.el;
        return el && !rule(css('talentRing.css'), `.tr-book .el-${el}`) ? [`${t.classId}/${b.id}: ${el}`] : [];
      }),
    );
    expect(missing).toEqual([]);
  });
  it('Lối Lửa của Pháp Sư lấy màu Lửa của bảng màu hệ', () => {
    expect(rule(css('talentTab.css'), `.el-lua`).toLowerCase()).toContain(`--el: ${lineColor('lua')}`);
    expect(rule(css('talentRing.css'), `.tr-book .el-lua`).toLowerCase()).toContain(`--el: ${lineColor('lua')}`);
  });
});
