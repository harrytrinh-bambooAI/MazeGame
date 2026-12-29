// TC-091-9-4 / 9-8 / 10-9 / 12-10 (Tiara, R1): quét mã + đổi ngày hệ thống giả lập.
import { readFileSync } from 'node:fs';
import { vi } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { masteryStars, masteryAfterRun } from '@/domain/character/mastery';
import { newRequestId } from '@/core/ids';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from '@/services/local/LocalGameService';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true } });
const src = (p: string) => readFileSync(`${process.env['ROOT']}/${p}`, 'utf8');
const MASTERY = ['src/domain/character/mastery.ts', 'src/domain/commands/talentCommands.ts', 'src/domain/character/talents.ts'];
const UI = ['src/ui/talentModel.ts', 'src/ui/talentTab.tsx', 'src/ui/talentTab.css', 'src/ui/talentQuest.css', 'src/app/questBoardApi.ts', 'src/game/view/engineGauge.ts'];

describe('TC-091-9-4 · nghỉ nhiều ngày', () => {
  it('⭐ 3 giữ nguyên ở +1/+7/+60/+365 ngày (đổi giờ hệ thống), qua mở lại nhân vật', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const t0 = new Date('2026-12-29T10:00:00Z').getTime();
    vi.setSystemTime(t0);
    const storage = new MemoryStorage();
    const svc = new LocalGameService(storage, live, { allowDev: true });
    await svc.init();
    const c = await svc.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'female' });
    await svc.openCharacter(c.id);
    await svc.dispatch({ charId: c.id, requestId: newRequestId(), type: 'dev.grant', flags: ['mastery:guardian:khien_day_len:3'] });
    const out: number[] = [];
    for (const d of [0, 1, 7, 60, 365]) {
      vi.setSystemTime(t0 + d * 86_400_000);
      const text = await svc.exportSave();
      const s2 = new LocalGameService(new MemoryStorage(), live, { allowDev: true });
      await s2.init();
      await s2.importSave(text);
      const ch = (await s2.openCharacter(c.id)).character;
      out.push(masteryStars(ch.flags, ch.classId, 'khien_day_len'));
    }
    vi.useRealTimers();
    console.log('SAO theo mốc ngày [0,1,7,60,365] =', JSON.stringify(out));
    expect(out).toEqual([3, 3, 3, 3, 3]);
  });
  it('mã Trấn Phái không dùng giờ / ngày (Date, Math.random) và UI không có chữ đếm ngược / streak / hạn', () => {
    const bad = /Date\.now|new Date\(|Math\.random/;
    for (const f of MASTERY) expect(bad.test(src(f)), f).toBe(false);
    const words = /streak|đếm ngược|countdown|sắp mất|hết hạn|còn \d+ ngày|expire|leaderboard|xếp hạng|bảng xếp/i;
    const hits = UI.filter((f) => words.test(src(f)));
    console.log('UI từ cấm:', JSON.stringify(hits));
    expect(hits).toEqual([]);
  });
});

describe('TC-091-9-8 · không có phép giảm sao', () => {
  it('mã mastery/lệnh: không trừ, không ghi mức thấp hơn; ván thua / thoát (đếm 0) không đổi ⭐', () => {
    const m = src('src/domain/character/mastery.ts');
    const dec = /stars?\s*(-=|--)|-\s*1\b|MASTERY_MIN|decrease|giảm sao|penalt/i;
    console.log('khớp phép trừ:', JSON.stringify((m.match(dec) ?? []).slice(0, 3)));
    expect(dec.test(m.replace(/\/\/.*$/gm, ''))).toBe(false);
    for (const cur of [0, 1, 3, 5]) {
      expect(masteryAfterRun(live, 'khien_day_len', 0, cur)).toBe(cur);
      for (const cnt of [1, 150, 1e6]) expect(masteryAfterRun(live, 'khien_day_len', cnt, cur)).toBeGreaterThanOrEqual(cur);
    }
    const eng = JSON.stringify(RAW_CONTENT.engines);
    expect(/"(minus|lose|penalty|decay_star|starLoss)"/.test(eng)).toBe(false);
  });
});

describe('TC-091-10-9 · Thử Luyện không đếm ngược / phạt / xếp hạng / ô nhập chữ', () => {
  it('dữ liệu 12 nhiệm vụ không có timer / limit / penalty; giao diện không có input chữ / xếp hạng', () => {
    const q = JSON.parse(src('src/content/data/talentQuests.json')) as { quests: Record<string, unknown>[] };
    expect(q.quests.length).toBe(12);
    const flat = JSON.stringify(q.quests);
    expect(/timer|timeLimit|seconds|deadline|penalt|rank|streak|countdown/i.test(flat)).toBe(false);
    for (const x of q.quests) expect([x['exp'], x['gold']]).toEqual([0, 0]);
    const ui = ['src/ui/talentTab.tsx', 'src/ui/talentModel.ts', 'src/app/questBoardApi.ts'].map(src).join('\n');
    expect(/<input|<textarea|contentEditable|type="text"/.test(ui)).toBe(false);
  });
});

describe('TC-091-12-10 · tab không giá tiền / may rủi / streak / xếp hạng / nhập chữ (quét)', () => {
  it('mã tab sạch', () => {
    const ui = ['src/ui/talentTab.tsx', 'src/ui/talentModel.ts'].map(src).join('\n');
    expect(/<input|<textarea|contentEditable|₫|USD|nạp|mua điểm|hộp quà|gacha|loot|streak|xếp hạng|random\(/i.test(ui)).toBe(false);
  });
});
