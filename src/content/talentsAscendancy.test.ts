// E1-6 (0.9.3 đợt 1) · AC-E1-6-1..11: dữ liệu 30 nút Trấn Phái kiểu Ascendancy + schema. Chỉ dữ liệu / nạp / kiểm: chưa có hiệu lực (E2).
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { EFFECT_PARAMS, TalentsSchema } from '@/content/talentSchemas';
import { legacyContent, legacyTalents } from '@/content/legacyTalents';

const content = legacyContent();
const trees = content.talents.trees;

/** Bản chụp giá trị 0.9.2 của 30 nút lớn cũ: id|tier|kind|cost|requires|gate.level|gate.story|gate.earlyLevel. */
const OLD_092 = [
  'khien_day_len.t0|0|major|0||1||',
  'khien_day_len.t1|1|major|1|khien_day_len.t0|10|TL-guardian-10|',
  'khien_day_len.t2|2|major|1|khien_day_len.t1|20|TL-guardian-20|',
  'khien_day_len.t3|3|major|1|khien_day_len.t2|30|TL-guardian-30|',
  'khien_day_len.t4|4|major|3|khien_day_len.t3|40|TL-guardian-40|35',
  'giao_xuyen_nay.t0|0|major|0||1||',
  'giao_xuyen_nay.t1|1|major|1|giao_xuyen_nay.t0|10|TL-guardian-10|',
  'giao_xuyen_nay.t2|2|major|1|giao_xuyen_nay.t1|20|TL-guardian-20|',
  'giao_xuyen_nay.t3|3|major|1|giao_xuyen_nay.t2|30|TL-guardian-30|',
  'giao_xuyen_nay.t4|4|major|3|giao_xuyen_nay.t3|40|TL-guardian-40|35',
  'set_nhay.t0|0|major|0||1||',
  'set_nhay.t1|1|major|1|set_nhay.t0|10|TL-mage-10|',
  'set_nhay.t2|2|major|1|set_nhay.t1|20|TL-mage-20|',
  'set_nhay.t3|3|major|1|set_nhay.t2|30|TL-mage-30|',
  'set_nhay.t4|4|major|3|set_nhay.t3|40|TL-mage-40|35',
  'phep_kich_phep.t0|0|major|0||1||',
  'phep_kich_phep.t1|1|major|1|phep_kich_phep.t0|10|TL-mage-10|',
  'phep_kich_phep.t2|2|major|1|phep_kich_phep.t1|20|TL-mage-20|',
  'phep_kich_phep.t3|3|major|1|phep_kich_phep.t2|30|TL-mage-30|',
  'phep_kich_phep.t4|4|major|3|phep_kich_phep.t3|40|TL-mage-40|35',
  'dau_chong.t0|0|major|0||1||',
  'dau_chong.t1|1|major|1|dau_chong.t0|10|TL-ranger-10|',
  'dau_chong.t2|2|major|1|dau_chong.t1|20|TL-ranger-20|',
  'dau_chong.t3|3|major|1|dau_chong.t2|30|TL-ranger-30|',
  'dau_chong.t4|4|major|3|dau_chong.t3|40|TL-ranger-40|35',
  'ha_mot_no_nhieu.t0|0|major|0||1||',
  'ha_mot_no_nhieu.t1|1|major|1|ha_mot_no_nhieu.t0|10|TL-ranger-10|',
  'ha_mot_no_nhieu.t2|2|major|1|ha_mot_no_nhieu.t1|20|TL-ranger-20|',
  'ha_mot_no_nhieu.t3|3|major|1|ha_mot_no_nhieu.t2|30|TL-ranger-30|',
  'ha_mot_no_nhieu.t4|4|major|3|ha_mot_no_nhieu.t3|40|TL-ranger-40|35',];

const nodesOf = (classId: string) => trees.find((t) => t.classId === classId)!.branches.flatMap((b) => b.nodes);
const raw = () => structuredClone(legacyTalents()) as { trees: { classId: string; branches: { id: string; laneId?: string; nodes: Record<string, unknown>[] }[] }[] };
const behaviors = new Set([...content.skills.values()].map((s) => s.behavior));

describe('E1-6 · talents.json 20 nút / nghề', () => {
  it('AC-E1-6-1 · mỗi nghề 20 nút = 12 lớn + 8 nhỏ, 4 nhánh (đúng 2 có laneId), tổng 60', () => {
    for (const t of trees) {
      const n = nodesOf(t.classId);
      expect([n.length, n.filter((x) => x.kind === 'major').length, n.filter((x) => x.kind === 'minor').length]).toEqual([20, 12, 8]);
      expect(t.branches).toHaveLength(4);
      expect(t.branches.filter((b) => b.laneId)).toHaveLength(2);
    }
    expect(trees.flatMap((t) => nodesOf(t.classId))).toHaveLength(60);
    expect(content.talents.budget).toBe(8);
    expect(content.talents.t4Live).toBe(false);
  });

  it('AC-E1-6-2 · 30 nút cũ trùng 100 % bản 0.9.2 (id, tier, kind, cost, requires, gate), không xoá / đổi id', () => {
    const now = new Map(trees.flatMap((t) => nodesOf(t.classId)).map((n) => [n.id, n]));
    expect(OLD_092).toHaveLength(30);
    for (const row of OLD_092) {
      const [id, tier, kind, cost, req, level, story, early] = row.split('|') as [string, string, string, string, string, string, string, string];
      const n = now.get(id)!;
      expect(n, id).toBeDefined();
      expect({ tier: n.tier, kind: n.kind, cost: n.cost, requires: n.requires, level: n.gate.level, story: n.gate.story ?? '', early: n.gate.earlyLevel ?? '' }).toEqual({ tier: +tier, kind, cost: +cost, requires: req ? req.split(',') : [], level: +level, story, early: early ? +early : '' });
    }
  });

  it('AC-E1-6-3 · giá: lớn ∈ {0,1,3} (0 chỉ T0), nhỏ = 1, tổng cây 24 > 8, Lối trọn 7, nhánh phụ ∈ {3,5}', () => {
    for (const t of trees) {
      const all = nodesOf(t.classId);
      for (const n of all) {
        if (n.kind === 'major') {
          expect([0, 1, 3]).toContain(n.cost);
          if (n.cost === 0) expect(n.tier).toBe(0);
        } else expect(n.cost).toBe(1);
      }
      expect(all.reduce((a, n) => a + n.cost, 0)).toBe(24);
      expect(24).toBeGreaterThan(content.talents.budget);
      const sum = (b: (typeof t.branches)[number]) => b.nodes.reduce((a, n) => a + n.cost, 0);
      // Lối trọn = T0..T4 (6) + 1 nút nhỏ rẽ T2 (chọn 1 trong 2)
      for (const b of t.branches.filter((x) => x.laneId)) expect(sum(b) - b.nodes.filter((n) => n.kind === 'minor').length + 1).toBe(7);
      expect(t.branches.filter((x) => !x.laneId).map((b) => b.nodes.reduce((a, n) => a + n.cost, 0)).sort()).toEqual([3, 5]);
    }
  });

  it('AC-E1-6-4 · đồ thị requires: không vòng, mọi nút tới được từ Tâm, mỗi nhánh có ngã rẽ + ≥ 2 nút nhỏ, nút nhỏ cần nút lớn cùng nhánh', () => {
    for (const t of trees) {
      const byId = new Map(nodesOf(t.classId).map((n) => [n.id, n]));
      // DFS ngược theo requires: gặp lại nút đang duyệt = vòng; nút requires rỗng = gốc (con của Tâm) → nút nào cũng tới được từ Tâm
      const state = new Map<string, 1 | 2>();
      const visit = (id: string) => {
        expect(state.get(id), `vòng tại ${id}`).not.toBe(1);
        if (state.get(id) === 2) return;
        state.set(id, 1);
        for (const r of byId.get(id)!.requires) {
          expect(byId.has(r), `${id} → ${r}`).toBe(true);
          visit(r);
        }
        state.set(id, 2);
      };
      for (const id of byId.keys()) visit(id);
      for (const b of t.branches) {
        const ids = new Set(b.nodes.map((n) => n.id));
        const majors = b.nodes.filter((n) => n.kind === 'major');
        expect(b.nodes.filter((n) => n.kind === 'minor').length).toBeGreaterThanOrEqual(2);
        expect(majors.some((m) => b.nodes.filter((n) => n.requires.includes(m.id)).length >= 2), b.id).toBe(true);
        for (const m of b.nodes.filter((n) => n.kind === 'minor')) {
          expect(m.requires.length).toBeGreaterThan(0);
          for (const r of m.requires) expect(ids.has(r) && byId.get(r)!.kind === 'major').toBe(true);
        }
      }
      expect([...byId.values()].filter((n) => n.requires.length === 0 && n.tier !== 0 && n.kind === 'minor')).toEqual([]);
    }
  });

  it('AC-E1-6-5 · excludes: đúng 3 cặp mỗi nghề, đối xứng, id tồn tại cùng nghề, không tự loại', () => {
    for (const t of trees) {
      const byId = new Map(nodesOf(t.classId).map((n) => [n.id, n]));
      const pairs = new Set<string>();
      for (const n of byId.values())
        for (const x of n.excludes ?? []) {
          expect(x).not.toBe(n.id);
          expect(byId.has(x), `${n.id} → ${x}`).toBe(true);
          expect(byId.get(x)!.excludes).toContain(n.id);
          pairs.add([n.id, x].sort().join('|'));
        }
      expect(pairs.size).toBe(3);
    }
  });

  it('AC-E1-6-6 · 6 nút lớn phụ (2 / nghề): skillId ∈ hành vi có sẵn trong skills.json; Cứu Hộ = dash, Núi Trấn = slow_zone (Q12 mặc định)', () => {
    const aux = trees.flatMap((t) => t.branches.filter((b) => !b.laneId).map((b) => ({ t, n: b.nodes.find((n) => n.kind === 'major')! })));
    expect(aux).toHaveLength(6);
    for (const { n } of aux) expect(behaviors.has(n.skillId!), n.id).toBe(true);
    expect(behaviors.size).toBe(10);
    expect(aux.find((a) => a.n.id === 'cuu_ho.a')!.n.skillId).toBe('dash');
    expect(aux.find((a) => a.n.id === 'nui_tran.a')!.n.skillId).toBe('slow_zone');
    for (const t of trees) expect(t.branches.filter((b) => !b.laneId).map((b) => b.nodes[0]!.skillId).length).toBe(2);
  });

  it('AC-E1-6-7 · 24 nút nhỏ: effect {param, delta, cap} hợp lệ, delta ≠ 0, |delta| ≤ cap, không nút nhỏ nào có skillId', () => {
    const minors = trees.flatMap((t) => nodesOf(t.classId)).filter((n) => n.kind === 'minor');
    expect(minors).toHaveLength(24);
    for (const n of minors) {
      expect(n.effect, n.id).toBeDefined();
      expect(EFFECT_PARAMS).toContain(n.effect!.param);
      expect(n.effect!.delta).not.toBe(0);
      expect(Math.abs(n.effect!.delta)).toBeLessThanOrEqual(n.effect!.cap);
      expect(n.skillId).toBeUndefined();
    }
  });

  it('AC-E1-6-10 · 30 nút mới có tên ≤ 2 từ, chỉ chữ tiếng Việt, không T.B.D / [tạm]; 30 nút cũ miễn', () => {
    const old = new Set(OLD_092.map((r) => r.split('|')[0]));
    const fresh = trees.flatMap((t) => nodesOf(t.classId)).filter((n) => !old.has(n.id));
    expect(fresh).toHaveLength(30);
    for (const n of fresh) {
      expect(n.name, n.id).toBeDefined();
      expect(n.name!.trim().split(/\s+/).length).toBeLessThanOrEqual(2);
      expect(n.name).toMatch(/^[\p{L} ]+$/u);
      expect(n.name).not.toMatch(/T\.B\.D|\[tạm\]/i);
    }
    expect(JSON.stringify(legacyTalents())).not.toMatch(/T\.B\.D|\[tạm\]/i);
  });

  it('AC-E1-6-11 · nút phụ tier 1 hoặc 3 (không 0, 4); nút nhỏ rẽ T2: tier 2, gate như T2, requires [<Lối>.t2]', () => {
    for (const t of trees) {
      for (const b of t.branches.filter((x) => !x.laneId)) for (const n of b.nodes) expect([1, 2, 3]).toContain(n.tier);
      expect(t.branches.filter((x) => !x.laneId).map((b) => b.nodes[0]!.tier).sort()).toEqual([1, 3]);
      for (const b of t.branches.filter((x) => x.laneId)) {
        const t2 = b.nodes.find((n) => n.id === `${b.id}.t2`)!;
        const m = b.nodes.filter((n) => n.kind === 'minor');
        expect(m.map((n) => n.id)).toEqual([`${b.id}.m2a`, `${b.id}.m2b`]);
        for (const n of m) expect([n.tier, n.requires, n.gate]).toEqual([2, [t2.id], t2.gate]);
      }
    }
  });
});

describe('E1-6 · schema (zod) từ chối dữ liệu lỗi và nhận tệp 0.9.2', () => {
  const find = (r: ReturnType<typeof raw>, id: string) => r.trees.flatMap((t) => t.branches.flatMap((b) => b.nodes)).find((n) => n.id === id)!;
  const msg = (r: unknown) => {
    const x = TalentsSchema.safeParse(r);
    return x.success ? '' : x.error.issues.map((i) => i.message).join(' | ');
  };

  it('AC-E1-6-8 · excludes trỏ nút không tồn tại → lỗi nêu nút', () => {
    const r = raw();
    find(r, 'cuu_ho.a').excludes = ['khong_co.a'];
    expect(msg(r)).toContain('cuu_ho.a');
    expect(msg(r)).toContain('khong_co.a');
  });
  it('AC-E1-6-8 · excludes không đối xứng / tự loại mình → lỗi', () => {
    const r = raw();
    find(r, 'nui_tran.a').excludes = [];
    expect(msg(r)).toContain('không đối xứng');
    const r2 = raw();
    find(r2, 'cuu_ho.a').excludes = ['cuu_ho.a'];
    expect(msg(r2)).toContain('tự loại');
  });
  it('R2 · hai nút nhỏ cùng Lối không loại trừ nhau → nạp lỗi nêu Lối và hai nút', () => {
    const r = raw();
    find(r, 'khien_day_len.m2a').excludes = [];
    find(r, 'khien_day_len.m2b').excludes = [];
    expect(msg(r)).toContain('loại trừ nhau');
    expect(msg(r)).toContain('khien_day_len.m2a');
    expect(msg(r)).toContain('khien_day_len.m2b');
  });
  it('AC-E1-6-8 · nút nhỏ có cost ≠ 1 → lỗi nêu nút', () => {
    const r = raw();
    find(r, 'khien_day_len.m2a').cost = 3;
    expect(msg(r)).toContain('khien_day_len.m2a');
  });
  it('AC-E1-6-8 · effect thiếu cap → lỗi', () => {
    const r = raw();
    find(r, 'khien_day_len.m2a').effect = { param: 'cap', delta: 1 };
    expect(msg(r)).not.toBe('');
    const r2 = raw();
    find(r2, 'khien_day_len.m2a').effect = { param: 'khong_co', delta: 1, cap: 1 };
    expect(msg(r2)).not.toBe('');
    const r3 = raw();
    find(r3, 'khien_day_len.m2a').effect = { param: 'cap', delta: 2, cap: 1 };
    expect(msg(r3)).not.toBe('');
  });
  it('AC-E1-6-8 · skillId không có trong skills.json → nạp nội dung báo lỗi nêu nút', () => {
    const r = raw();
    find(r, 'cuu_ho.a').skillId = 'khong_co';
    expect(() => buildContent({ ...RAW_CONTENT, talents: r })).toThrow(/cuu_ho\.a.*khong_co/);
  });
  it('AC-E1-6-8 · nhánh không laneId mà nút có gate của Lối (T0 / T4 / earlyLevel) → lỗi', () => {
    const r = raw();
    const b = r.trees[0]!.branches.find((x) => !x.laneId)!;
    b.nodes[0]!.tier = 4;
    expect(msg(r)).toContain('laneId');
  });
  it('AC-E1-6-9 · laneId, excludes, effect, skillId, icon, name đều tuỳ chọn; tệp 0.9.2 (30 nút, không trường mới) vẫn tải được', () => {
    const old = {
      live: true,
      t4Live: false,
      budget: 8,
      trees: raw().trees.map((t) => ({ ...t, kind: 'class', branches: t.branches.filter((b) => b.laneId).map((b) => ({ ...b, nodes: b.nodes.filter((n) => n.kind === 'major') })) })),
    };
    expect(msg(old)).toBe('');
    expect(old.trees.flatMap((t) => t.branches.flatMap((b) => b.nodes))).toHaveLength(30);
    expect(() => buildContent({ ...RAW_CONTENT, talents: old })).not.toThrow();
    const r = raw();
    find(r, 'cuu_ho.a').icon = 'x';
    expect(msg(r)).toBe('');
  });
});
