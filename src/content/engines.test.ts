// US-091-6 · AC-091-6-1..7, FC-091-6-9 (TC-091-6-1..7, 6-9): dữ liệu 3 Lối × 5 tầng. AC-6-8 (bot đo) do Ben / QC, không ở đây.
import { buildContent, getContent, RAW_CONTENT } from '@/content';
import { EnginesSchema } from '@/content/talentSchemas';

const content = getContent();
const lanes = content.engines.lanes;
const raw = () => structuredClone(RAW_CONTENT.engines) as { lanes: Record<string, unknown>[]; elementStyles: unknown };

describe('engines.json', () => {
  it('B-317 · tên tham số khớp LaneParams của sim: khoá cũ (jumpMul, stackCap…) bị từ chối', () => {
    const r = raw() as unknown as { lanes: { tiers: { params: Record<string, number> }[] }[] };
    r.lanes[1]!.tiers[0]!.params.jumpMul = 1;
    expect(EnginesSchema.safeParse(r).success).toBe(false);
    for (const l of lanes) for (const t of l.tiers) for (const k of Object.keys(t.params)) expect(['jumps', 'growMul', 'decay', 'range', 'threshold', 'cap', 'radius', 'burstMul', 'bossBurstMul', 'onBlock', 'onCast', 'onKill']).toContain(k);
  });
  it('AC-091-6-1 / AC-092-3-1 · đúng 6 Lối, mỗi nghề đúng 2 (Lối cũ trước), classId có trong classes, không trùng id', () => {
    expect(lanes.map((l) => l.id)).toEqual(['khien_day_len', 'set_nhay', 'dau_chong', 'giao_xuyen_nay', 'phep_kich_phep', 'ha_mot_no_nhieu']);
    for (const c of ['guardian', 'mage', 'ranger'] as const) expect(lanes.filter((l) => l.classId === c)).toHaveLength(2);
    for (const l of lanes) expect(content.classes.has(l.classId)).toBe(true);
    expect(new Set(lanes.map((l) => l.id)).size).toBe(lanes.length);
  });

  it('AC-091-6-2 · mỗi Lối đúng 5 tầng T0..T4 có params; T0 không có skill', () => {
    for (const l of lanes) {
      expect(l.tiers.map((t) => t.id)).toEqual([0, 1, 2, 3, 4].map((i) => `${l.id}.t${i}`));
      for (const t of l.tiers) expect(Object.keys(t.params).length).toBeGreaterThan(0);
      expect(l.tiers[0]!.skill).toBeUndefined();
    }
  });

  it('AC-091-6-3 / AC-092-3-2 · 2 spread (Sét Nhảy, Giáo Xuyên Nảy), 2 stack, 2 chain (Phép Kích Phép, Hạ Một Nổ Nhiều)', () => {
    const by = (k: string) => lanes.filter((l) => l.engine === k).map((l) => l.id);
    expect(by('spread')).toEqual(['set_nhay', 'giao_xuyen_nay']);
    expect(by('stack')).toEqual(['khien_day_len', 'dau_chong']);
    expect(by('chain')).toEqual(['phep_kich_phep', 'ha_mot_no_nhieu']);
  });

  it('AC-091-6-4 · element + style khớp bảng, color / fx / icon thuộc họ hình của hệ (ART-SYNC-01)', () => {
    const want: Record<string, [string, string]> = { khien_day_len: ['kim', '🛡➕'], set_nhay: ['set', '⚡↗'], dau_chong: ['thucvat', '🌿🎯'], giao_xuyen_nay: ['kim', '⚔️↗'], phep_kich_phep: ['lua', '🔥🔗'], ha_mot_no_nhieu: ['thucvat', '🌿🔗'] };
    for (const l of lanes) {
      const st = content.engines.elementStyles[l.element]!;
      expect([l.element, l.style.icon]).toEqual(want[l.id]);
      expect(st.colors).toContain(l.style.color);
      expect(l.style.fx.startsWith(st.fxPrefix)).toBe(true);
      for (const t of l.tiers) expect(st.icons).toContain(t.icon);
    }
  });

  it('AC-091-6-5 · name, desc 6–10 chữ đúng bảng, icon; không số / công thức', () => {
    const desc: Record<string, string> = {
      khien_day_len: 'Mỗi đòn chặn thêm một lớp khiên',
      set_nhay: 'Sét nhảy sang quái gần, yếu dần',
      dau_chong: 'Mỗi phát bắn thêm dấu, đủ dấu thì nổ',
      giao_xuyen_nay: 'Giáo xuyên rồi nảy, mỗi nảy mạnh hơn',
      phep_kich_phep: 'Phép này làm phép kia tự bắn',
      ha_mot_no_nhieu: 'Hạ một quái, đạn tự bắn quái kề',
    };
    for (const l of lanes) {
      expect(l.name.length).toBeGreaterThan(0);
      expect(l.desc).toBe(desc[l.id]);
      const words = l.desc.split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(6);
      expect(words).toBeLessThanOrEqual(10);
      expect(l.desc).not.toMatch(/[0-9%×+=]|\bx\b/);
    }
  });

  it('AC-091-6-6 · earlyT4Stars = 4; perStar chỉ tăng quy mô, không khoá sát thương đơn', () => {
    for (const l of lanes) {
      expect(l.mastery.earlyT4Stars).toBe(4);
      for (const k of Object.keys(l.mastery.perStar)) expect(k).not.toMatch(/damage|atk|dmg|mul/i);
    }
  });

  it('AC-091-6-7 · dữ liệu sai báo lỗi zod rõ tên trường', () => {
    const cases: [string, (d: ReturnType<typeof raw>) => void, RegExp][] = [
      ['loại lạ', (d) => (d.lanes[0]!.engine = 'xyz'), /engine/],
      ['thiếu T4', (d) => ((d.lanes[0]!.tiers as unknown[]).length = 4), /tiers/],
      ['trùng id', (d) => (d.lanes[1]!.id = d.lanes[0]!.id), /trùng id/],
      ['style thiếu icon', (d) => delete (d.lanes[0]!.style as Record<string, unknown>).icon, /icon/],
    ];
    for (const [, mutate, re] of cases) {
      const d = raw();
      mutate(d);
      const r = EnginesSchema.safeParse(d);
      expect(r.success).toBe(false);
      expect(JSON.stringify(r.error?.issues)).toMatch(re);
      expect(() => buildContent({ ...RAW_CONTENT, engines: d })).toThrow(/engines/);
    }
  });

  it('FC-091-6-9 · không khoá giá / xác suất / hộp quà; style chỉ là mã, không chữ cho bé', () => {
    const keys = new Set<string>();
    const walk = (v: unknown) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object')
        for (const [k, x] of Object.entries(v)) {
          keys.add(k);
          walk(x);
        }
    };
    walk(content.engines);
    for (const k of ['price', 'cost', 'chance', 'prob', 'roll', 'box', 'drop']) expect(keys.has(k)).toBe(false);
    for (const l of lanes) for (const v of [l.style.fx, l.style.sfx]) expect(v).toMatch(/^[a-z0-9_]+$/);
  });
  it('AC-092-16-1 · mỗi Lối có starAt riêng: 5 ngưỡng tăng dần, không hai Lối chung một mảng; capPerRun = 1 (PD-523, PD-534)', () => {
    const seen = new Set<string>();
    for (const l of lanes) {
      const a = l.mastery.starAt;
      expect(a).toHaveLength(5);
      for (let i = 1; i < 5; i++) expect(a[i]!).toBeGreaterThan(a[i - 1]!);
      expect(l.mastery.capPerRun).toBe(1);
      seen.add(a.join(','));
    }
    expect(seen.size).toBe(lanes.length);
    // PD-545 (thay PD-523): ⭐1 8–12 phút tính ở T0–T1, đo kích hoạt/phút K-251229-377: Khiên 12, Dấu Chồng 460, Sét Nhảy 1050, Giáo Xuyên Nảy 1450.
    const at = (id: string) => lanes.find((l) => l.id === id)!.mastery.starAt[0]!;
    expect(at('khien_day_len')).toBe(12);
    expect(at('dau_chong')).toBe(460);
    expect(at('set_nhay')).toBe(1050);
    expect(at('giao_xuyen_nay')).toBe(1450);
  });

  it('PD-526 · laneHints: mỗi Lối có điểm 2 / 1 / 0 cho 👥 💥 🛡; mỗi nghề 2 Lối khác nhau về biểu tượng điểm 2', () => {
    for (const l of lanes) {
      const h = l.laneHints!;
      expect(Object.keys(h).sort()).toEqual(['👥', '💥', '🛡'].sort());
      expect(Object.values(h).sort()).toEqual([0, 1, 2]);
    }
    for (const c of ['guardian', 'mage', 'ranger'] as const) {
      const two = lanes.filter((l) => l.classId === c).map((l) => Object.entries(l.laneHints!).find(([, v]) => v === 2)![0]);
      expect(new Set(two).size).toBe(2);
    }
  });

  it('AC-092-3-5 · Lối Lửa có elementStyles.lua đủ colors, icons, fxPrefix', () => {
    const st = content.engines.elementStyles['lua']!;
    expect(st.colors.length).toBeGreaterThan(0);
    expect(st.icons.length).toBeGreaterThan(0);
    expect(st.fxPrefix).toBe('kit_mage_lua_');
  });
});
