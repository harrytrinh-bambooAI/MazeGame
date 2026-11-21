import { readFileSync } from 'node:fs';
import { analyze, ADVICE, parseNdjson, render, splitSessions } from './log-report.mjs';

const fixture = readFileSync(new URL('./fixtures/sample-session.ndjson', import.meta.url), 'utf8');

describe('log-report trên file mẫu', () => {
  const rep = analyze(fixture);
  const s = rep.sessions[0];

  it('đọc đủ dòng, không dòng hỏng, một phiên', () => {
    expect(rep.bad).toEqual([]);
    expect(rep.sessions).toHaveLength(1);
    expect(s.lines).toBeGreaterThan(500);
    expect(s.hdr).toMatchObject({ logVersion: 1, ver: '0.1.0' });
  });

  it('thống kê sát thương gây ra / nhận theo nguồn, tỉ lệ trúng của quái', () => {
    expect(s.dealt.total).toBeGreaterThan(0);
    expect(Object.keys(s.dealt.byVia)).toContain('basic');
    expect(s.taken.hits).toBeGreaterThan(0);
    const total = Object.values(s.taken.bySrc).reduce((a: number, b) => a + (b as number), 0);
    expect(total).toBe(s.taken.total);
    const wolf = s.enemyAtk['moss_wolf'];
    expect(wolf.attacks).toBeGreaterThan(0);
    expect(wolf.hits).toBeLessThanOrEqual(wolf.attacks);
  });

  it('WARN có số dòng tham chiếu + gợi ý; lệnh lỗi được liệt kê', () => {
    const w = s.warns.find((x: { code: string }) => x.code === 'hp_over_max');
    expect(w).toBeTruthy();
    expect(fixture.split('\n')[w.ln - 1]).toContain('hp_over_max');
    expect(s.cmds.failures[0]).toMatchObject({ cmd: 'shop.buy', err: 'NOT_ENOUGH_GOLD' });
  });

  it('báo cáo tiếng Việt có đủ mục và dẫn gợi ý', () => {
    const txt = render(rep);
    for (const h of ['BÁO CÁO NHẬT KÝ', 'Màn đã chơi', 'Dòng thời gian', 'Sát thương gây ra', 'Sát thương nhận', 'Đòn của quái', 'Bị hạ', 'Đứng kẹt', 'Tầm nhìn', 'WARN bất biến', 'Nghi vấn']) expect(txt).toContain(h);
    expect(txt).toContain(ADVICE['hp_over_max']);
    expect(txt).toMatch(/dòng \d+ @/);
  });
});

describe('log-report: trường hợp riêng', () => {
  const L = (o: object) => JSON.stringify(o);
  it('dòng hỏng được bỏ qua; nhiều phiên được tách', () => {
    const text = [L({ n: 0, k: 'hdr', ver: 'a' }), 'không phải json', L({ n: 1, w: 1, k: 'h' }), L({ n: 0, k: 'hdr', ver: 'b' }), L({ n: 1, w: 2, k: 'h' })].join('\n');
    const p = parseNdjson(text);
    expect(p.bad).toHaveLength(1);
    expect(splitSessions(p.lines)).toHaveLength(2);
    expect(analyze(text).sessions).toHaveLength(2);
  });

  it('bị hạ, kẹt và tầm nhìn đêm được tóm tắt', () => {
    const lines = [
      { n: 0, k: 'hdr', ver: 'x' },
      { n: 1, w: 0, t: 0, k: 'lvl.enter', level: 'm', name: 'M', region: 'forest', seed: 's' },
      { n: 2, w: 1, t: 1000, k: 'hero.hurt', dmg: 30, src: 'boss:crab', x: 1, y: 2 },
      { n: 3, w: 2, t: 1200, k: 'hero.down', x: 1, y: 2, lastSrc: 'boss:crab' },
      { n: 4, w: 3, t: 5000, k: 'warn', code: 'hero_stuck', ms: 3100, x: 10, y: 10, tile: [0, 0], solidNESW: '1010' },
      { n: 5, w: 4, t: 6000, k: 'vis', r: 9, phase: 'day' },
      { n: 6, w: 5, t: 90000, k: 'vis', r: 4.5, phase: 'night' },
      { n: 7, w: 6, t: 91000, k: 'err', kind: 'error', msg: 'boom' },
    ].map(L).join('\n');
    const s = analyze(lines).sessions[0];
    expect(s.deaths[0]).toMatchObject({ lastSrc: 'boss:crab', recent: ['boss:crab-30'] });
    expect(s.stuck[0].ms).toBe(3100);
    expect(s.vision['night']).toMatchObject({ min: 4.5, max: 4.5 });
    expect(s.errors[0].msg).toBe('boom');
    const txt = render({ sessions: [s], bad: [] });
    expect(txt).toContain('boss:crab');
    expect(txt).toContain('boom');
  });
});
