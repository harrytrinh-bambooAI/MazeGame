// June · TC-092 R1 · ca quét máy (không cần trình duyệt): TC-092-7-10, 8-7, 9-7, 10-6, 18-7 (FC an toàn của US dời 0.9.3 = quét ra rỗng),
// 19-6 + X-13 (an toàn trẻ em toàn thẻ), 19-8 (CHANGELOG mỗi commit), 16-7 (không phép trừ ⭐). Nguồn so: tag v0.9.1 → HEAD (nhánh phát hành 0.9.2).
// Chạy: PW_PORT=5273 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_june_scan.spec.ts
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const sh = (c: string) => execSync(c, { cwd: process.cwd(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const added = (paths: string) =>
  sh(`git diff v0.9.1 HEAD -U0 -- ${paths}`)
    .split('\n')
    .filter((l) => l.startsWith('+') && !l.startsWith('+++'))
    .map((l) => l.slice(1))
    .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)); // bỏ dòng chú thích
const walk = (d: string, out: string[] = []) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|json)$/.test(f) && !/\.test\.ts$/.test(f)) out.push(p);
  }
  return out;
};
const SRC = "src ':!*.test.ts'";
const RISK = /(chat|lootbox|loot box|streak|leaderboard|countdown|timeLeft|penalt|giá tiền|nạp tiền|xếp hạng|đếm ngược|type=["']text["']|type: ['"]text['"])/i;

test.describe('TC-092 R1 · June · quét máy', () => {
  test('7-10: không đổi hành vi src/sim/quests; cờ coopQuests / loại bước mới không tồn tại ở 0.9.2', () => {
    expect(sh('git diff --stat v0.9.1 HEAD -- src/sim/quests').trim(), 'diff src/sim/quests so v0.9.1').toBe('');
    const hits = walk('src').filter((f) => /coopQuests|together|stepKind.*coop/.test(readFileSync(f, 'utf8')));
    expect(hits, 'tệp nhắc coopQuests / together (ngoài test)').toEqual([]);
  });
  test('8-7 · 9-7 · 10-6 · 18-7: Hội Đom Đóm / Xe Mỏ / Huy hiệu vai / Thử Đội co-op chưa có (dời 0.9.3) → quét ra rỗng; dữ liệu nhiệm vụ + kết trận + Thử Đội không đổi so v0.9.1', () => {
    const names = /(Hội Đom Đóm|Hai Đèn Một Cổng|Xe Mỏ Hộ Tống|huy hiệu vai|roleBadge|coopTrial|Thử Đội co-op)/i;
    const hits = walk('src').filter((f) => names.test(readFileSync(f, 'utf8')));
    expect(hits, 'tính năng dời 0.9.3 xuất hiện trong mã').toEqual([]);
    for (const p of ['src/content/data/quests*.json', 'src/content/data/questSteps*.json', 'src/sim/quests', 'src/ui/Victory*', 'src/ui/victory*']) {
      const d = sh(`git diff --stat v0.9.1 HEAD -- '${p}' || true`).trim();
      expect(d, `diff ${p}`).toBe('');
    }
    const trial = sh("git diff --stat v0.9.1 HEAD -- 'src/**/*rial*' || true").trim();
    expect(trial, 'diff Thử Đội').toBe('');
  });
  test('19-6 · X-13: dòng thêm (không tính chú thích) so v0.9.1 không có chat / ô nhập chữ / loot box / giá tiền / streak / xếp hạng / đếm ngược / phạt', () => {
    const lines = added(SRC);
    const bad = lines.filter((l) => RISK.test(l));
    // ghi tất cả dòng khớp để người duyệt xem; ngoại lệ đã biết: hằng NO_LOS_PENALTY có từ trước 0.9.2
    const unknown = bad.filter((l) => !/NO_LOS_PENALTY/.test(l));
    console.log(`SCAN added=${lines.length} risk=${bad.length} unknown=${unknown.length}`);
    for (const l of bad) console.log('SCAN-HIT', l.trim().slice(0, 200));
    expect(unknown).toEqual([]);
    // không thêm ô nhập chữ trong màn mới
    const inputs = lines.filter((l) => /<input|createElement\(['"]input['"]\)|<textarea/i.test(l));
    expect(inputs, 'ô nhập mới').toEqual([]);
  });
  test('19-8: mỗi commit (không tính merge) từ v0.9.1 có thêm dòng vào CHANGELOG.md', () => {
    const rows = sh("git log v0.9.1..HEAD --no-merges --format=%h").trim().split('\n');
    const miss: string[] = [];
    for (const h of rows) {
      const files = sh(`git show --name-only --format= ${h}`).trim().split('\n');
      if (!files.includes('CHANGELOG.md')) miss.push(`${h} ${sh(`git log -1 --format=%s ${h}`).trim().slice(0, 100)}`);
    }
    console.log(`SCAN commits=${rows.length} thiếu CHANGELOG=${miss.length}`);
    for (const m of miss) console.log('SCAN-MISS', m);
    expect(miss).toEqual([]);
  });
  test('16-7: không có phép trừ ⭐ / hạn / streak ở mastery.ts, talentCommands.ts, engines.json', () => {
    const mastery = readFileSync('src/domain/character/mastery.ts', 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    const cmds = readFileSync('src/domain/commands/talentCommands.ts', 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    expect(mastery + cmds).not.toMatch(/(stars?|⭐|mastery)\w*\s*(-=|--)|(streak|expire|decay|deadline|countdown)/i);
    expect(readFileSync('src/content/data/engines.json', 'utf8')).not.toMatch(/streak|expire|deadline|countdown/i);
  });
});
