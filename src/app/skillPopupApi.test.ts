import { getContent } from '@/content';
import { skillPopupInfo, skillPopupLines } from './skillPopupApi';

// K-251227-198: pop-up chiêu dựng từ params × Công; số khớp công thức sim (round(atk × damageMul)).
const c = getContent();
const ATK = 137;
const all = [...c.skills.values(), ...c.classKit.skills];
const pick = (behavior: string, pred: (p: Record<string, number | string>) => boolean = () => true) => all.find((s) => s.behavior === behavior && pred(s.params))!;
const num = (v: unknown) => v as number;

describe('skillPopupLines', () => {
  it('đánh đơn (power_shot): % Công và số thật = round(Công × hệ số)', () => {
    const s = pick('power_shot', (p) => !p['count'] && !p['aoeMul']);
    const d = skillPopupLines(s, ATK);
    expect(d.kind).toContain('Bắn');
    expect(d.lines[0]).toBe(`⚔️ ${Math.round(num(s.params['damageMul']) * 100)}% Công = ${Math.round(ATK * num(s.params['damageMul']))}`);
    expect(d.tip).toBeTruthy();
  });
  it('vùng (rain): số đợt + số sát thương mỗi đợt', () => {
    const s = pick('rain');
    const d = skillPopupLines(s, ATK);
    expect(d.lines[0]).toContain(`= ${Math.round(ATK * num(s.params['damageMul']))} × ${s.params['waves']} đợt`.replace(' × ', ' × '));
  });
  it('choáng (slam): dòng 😵 đúng giây', () => {
    const s = pick('slam', (p) => num(p['stunMs']) > 0);
    const d = skillPopupLines(s, ATK);
    expect(d.lines.join('|')).toContain(`😵 Choáng ${(Math.round(num(s.params['stunMs']) / 100) / 10).toString().replace('.', ',')} giây`);
    expect(d.lines[0]).toContain(`= ${Math.round(ATK * num(s.params['damageMul']))}`);
  });
  it('làm chậm (slow_zone): % chậm = 100 − slowMul%, thời gian', () => {
    const s = pick('slow_zone');
    const line = skillPopupLines(s, ATK).lines.find((l) => l.startsWith('🐌'))!;
    expect(line).toContain(`${100 - Math.round(num(s.params['slowMul']) * 100)}%`);
    expect(line).toContain(`${(Math.round(num(s.params['durationMs']) / 100) / 10).toString().replace('.', ',')} giây`);
  });
  it('mẹo vùng theo tác dụng thật (K-744): chậm → mẹo vùng chậm; độc → mẹo đặt vào chỗ quái tụ; hồi / màn đêm → không mẹo', () => {
    const SLOW = 'Đặt vùng chậm trên đường quái đi tới.';
    const tipOf = (params: Record<string, number>) => skillPopupLines({ behavior: 'slow_zone', params }).tip;
    expect(tipOf({ slowMul: 0.6, radius: 128, durationMs: 3000 })).toBe(SLOW);
    expect(tipOf({ slowMul: 1, radius: 128, durationMs: 5000, poisonStacks: 1 })).toBe('Đặt vào chỗ quái tụ lại.');
    expect(tipOf({ slowMul: 1, radius: 160, durationMs: 5000, healTeamPct: 0.01 })).toBeUndefined();
    expect(tipOf({ slowMul: 1, radius: 128, durationMs: 5000, veil: 1 })).toBeUndefined();
  });
  it('khiên (shield): thời gian chặn, không có dòng sát thương nếu thiếu phản đòn', () => {
    const s = pick('shield', (p) => !p['counterMul']);
    const d = skillPopupLines(s, ATK);
    expect(d.kind).toContain('Khiên');
    expect(d.lines[0]).toContain('🛡️ Chặn đòn phía trước');
    expect(d.lines.some((l) => l.includes('Công'))).toBe(false);
  });
  it('bắn nảy: số lần nảy và sát thương mỗi lần nảy', () => {
    const s = pick('bounce_shot');
    const d = skillPopupLines(s, ATK);
    expect(d.lines[1]).toContain(`Nảy ${s.params['bounces']} lần`);
    expect(d.lines[1]).toContain(`= ${Math.round(ATK * num(s.params['damageMul']) * num(s.params['bounceMul']))}`);
  });
  it('không có Công thì chỉ hiện %', () => {
    expect(skillPopupLines(pick('power_shot')).lines[0]).not.toContain('=');
  });
  it('skillPopupInfo gắn cấp mở, hệ (chiêu mốc), mana, hồi chiêu từ dữ liệu', () => {
    const k = c.classKit.skills.find((s) => s.line === 'tho')!;
    const i = skillPopupInfo(k, { atk: ATK, content: c, tier: 2 });
    expect(i.lvl).toBe(k.level);
    expect(i.elem?.name).toBe('Thổ');
    expect(i.tier).toBe(2);
    expect(i.mana).toBe(k.manaCost);
    expect(i.cdSec).toBe(Math.round(k.cooldownMs / 100) / 10);
    expect(i.lines!.length).toBeGreaterThan(0);
  });
  it('mọi chiêu trong dữ liệu đều dựng được, không có NaN/undefined', () => {
    for (const s of all) {
      const d = skillPopupLines(s, ATK);
      expect(d.lines.join(' '), s.id).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('ATK_FRAME (Sát Thủ)', () => {
  it('3 vũ khí Sát Thủ có khung icon đòn thường riêng; popup đòn dùng khung đó', async () => {
    const { ATK_FRAME, attackPopupInfo } = await import('./skillPopupApi');
    expect(Object.keys(ATK_FRAME).sort()).toEqual(['claw', 'dagger', 'shuriken']);
    for (const w of Object.keys(ATK_FRAME)) expect(attackPopupInfo(c, w, 'assassin').frame).toBe(ATK_FRAME[w]);
    expect(attackPopupInfo(c, 'sword', 'guardian').frame).toBe('atk_sword');
  });
});
