// K-260101-60 (US-102 mục 6) · Danh sách chế độ: một chỗ dữ liệu duy nhất.
import { describe, expect, it } from 'vitest';
import modesJson from '@/content/data/modes.json';
import regionsJson from '@/content/data/regions.json';
import { buildContent, RAW_CONTENT } from '@/content';
import { appModes, modeOfPick, peerCodes, trialModes } from './modes';

const modes = buildContent(RAW_CONTENT).modes;

describe('danh sách chế độ', () => {
  it('đủ 6 chỗ theo thứ tự US; Giữ Cổng, Giữ Đèn, Đố Vui tắt và không hiện cho bé', () => {
    expect(modes.map((m) => m.id)).toEqual(['story', 'free', 'coop', 'gate', 'lamp', 'quiz']);
    expect(appModes(modes, { coop: true }).map((m) => m.id)).toEqual(['story', 'free', 'coop']);
    expect(appModes(modes, { coop: false }).map((m) => m.id)).toEqual(['story', 'free']);
    expect(modes.filter((m) => !m.open).map((m) => m.name)).toEqual(['Giữ Cổng', 'Giữ Đèn', 'Đố Vui']);
  });
  it('công tắc thử ?gate: chỉ khi bật mới hiện 🏰 và báo mã `gate`; Giữ Đèn vẫn tắt', () => {
    const trial = trialModes(modes, ['gate']);
    expect(appModes(modes, { coop: false, gate: true }).map((m) => m.id)).toEqual(['story', 'free']);
    expect(appModes(trial, { coop: false, gate: true }).map((m) => m.id)).toEqual(['story', 'free', 'gate']);
    expect(peerCodes(modes, { coop: true, gate: true })).toEqual([]);
    expect(peerCodes(trial, { coop: true, gate: true })).toEqual(['gate']);
  });
  it('?lamp tách riêng với ?gate: chỉ bật 💡 thì chỉ có 💡 và mã `lamp`', () => {
    const trial = trialModes(modes, ['lamp']);
    expect(appModes(trial, { coop: false, lamp: true }).map((m) => m.id)).toEqual(['story', 'free', 'lamp']);
    expect(peerCodes(trial, { coop: true, lamp: true })).toEqual(['lamp']);
  });
  it('?quiz (PD-1119): cờ tắt thì không thẻ, không mã trên dây; bật thì thẻ 🧩 1–6 bé', () => {
    expect(appModes(modes, { coop: false, quiz: true }).map((m) => m.id)).toEqual(['story', 'free']);
    const trial = trialModes(modes, ['quiz']);
    expect(peerCodes(trial, { coop: true })).toEqual([]);
    expect(peerCodes(trial, { coop: false, quiz: true })).toEqual(['quiz']);
    expect(appModes(trial, { coop: false, quiz: true }).at(-1)).toMatchObject({ id: 'quiz', icon: '🧩', name: 'Đố Vui', min: 1, max: 6, region: false, boss: false });
  });
  it('hai thẻ không trùng mã, icon, tên hình; câu đọc ≤ 20 từ; chữ ≤ 3 từ', () => {
    const uniq = (a: unknown[]) => expect(new Set(a).size).toBe(a.length);
    uniq(modes.map((m) => m.id));
    uniq(modes.map((m) => m.icon));
    uniq(modes.flatMap((m) => [m.card, ...m.steps]));
    uniq(modes.flatMap((m) => (m.peer ? [m.peer] : [])));
    for (const m of modes) {
      expect(m.line.split(/\s+/).length, m.id).toBeLessThanOrEqual(20);
      expect(m.name.split(/\s+/).length, m.id).toBeLessThanOrEqual(3);
      expect(m.min).toBeLessThanOrEqual(m.max);
    }
  });
  it('thiếu ảnh / câu đọc / hình / icon / số bé → kiểm đỏ, chỉ đúng mục và trường (AC-6-5)', () => {
    for (const field of ['card', 'line', 'steps', 'icon', 'min', 'max'] as const) {
      const bad = modesJson.map((m, i) => (i === 1 ? { ...m, [field]: undefined } : m));
      expect(() => buildContent({ ...RAW_CONTENT, modes: bad }), field).toThrow(new RegExp(`modes[\\s\\S]*\\[1\\]\\.${field}`));
    }
    const two = modesJson.map((m, i) => (i === 0 ? { ...m, steps: m.steps.slice(0, 2) } : m));
    expect(() => buildContent({ ...RAW_CONTENT, modes: two })).toThrow(/steps/);
  });
  it('năm vùng chiến đấu có câu đọc riêng + tên hình; Làng không có; blurb giữ nguyên (PD-916)', () => {
    const regions = buildContent(RAW_CONTENT).regions;
    const fight = regions.filter((r) => r.levelRange);
    expect(fight).toHaveLength(5);
    for (const r of fight) {
      expect(r.modeLine, r.id).toBeTruthy();
      expect(r.modeArt, r.id).toBeTruthy();
      expect(r.modeLine).not.toBe(r.blurb);
    }
    expect(regions.find((r) => r.id === 'village')!.modeLine).toBeUndefined();
    expect(regionsJson.find((r) => r.id === 'forest')!.blurb).toBe('Lối rêu, chìa khóa hình lá, bẫy gai');
  });
  it('chế độ của một tin pick; mã chưa biết → null (thẻ 🔄)', () => {
    expect(modeOfPick(modes, { r: 'forest' })?.id).toBe('free');
    expect(modeOfPick(modes, { r: 'forest', m: 's' })?.id).toBe('story');
    expect(modeOfPick(modes, { r: 'forest', m: 'f', md: 'coop' })?.id).toBe('coop');
    expect(modeOfPick(modes, { r: 'forest', m: 'f', md: 'zzz' })).toBeNull();
  });
  it('mã khả năng mới gửi trong hello.x: chỉ chế độ mới đang mở (hôm nay rỗng)', () => {
    expect(peerCodes(modes, { coop: true })).toEqual([]);
    expect(peerCodes(modes.map((m) => ({ ...m, open: true })), { coop: true, gate: true, lamp: true })).toEqual(['gate', 'lamp']);
  });
});
