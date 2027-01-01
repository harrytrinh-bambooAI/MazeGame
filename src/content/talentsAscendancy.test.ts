// E1-6 → TRAN-PHAI-ASCENDANCY v1.07 (0.9.5) · AC-TP-2: dữ liệu cây vòng tròn của 3 nghề có sẵn + schema. Chỉ dữ liệu / nạp / kiểm.
import { describe, expect, it } from 'vitest';
import { buildContent, getContent, RAW_CONTENT } from '@/content';
import { EFFECT_PARAMS, TalentsSchema } from '@/content/talentSchemas';

const content = getContent();
// 3 nghề cũ (0.9.5); cây Sát Thủ (0.9.6) / Dược Sĩ (0.9.7) kiểm ở talentsAssassin / talentsAlchemist.test.ts.
const trees = content.talents.trees.filter((t) => t.classId !== 'assassin' && t.classId !== 'alchemist' && t.classId !== 'beastmaster');

const nodesOf = (classId: string) => trees.find((t) => t.classId === classId)!.branches.flatMap((b) => b.nodes);
/** Nút người chơi mua được (bỏ T0 và tầng tự mở của Lối). */
const buyable = (classId: string) => nodesOf(classId).filter((n) => !n.auto && n.tier > 0);
const raw = () => structuredClone(RAW_CONTENT.talents) as { trees: { classId: string; branches: { id: string; laneId?: string; nodes: Record<string, unknown>[] }[] }[] };
const behaviors = new Set([...content.skills.values()].map((s) => s.behavior));
/** [nghề, số nút, tổng mở hết (rẽ tính 1 nút), chuỗi dir các nhánh] theo TRAN-PHAI-ASCENDANCY v1.07 §3. */
const SHAPE: [string, number, number, string][] = [
  ['guardian', 16, 24, 'LLFFVVHH'],
  ['mage', 16, 22, 'LLFVVHH'],
  ['ranger', 14, 22, 'LLFFVVVVH'],
];
/** Tổng giá mở hết, mỗi rẽ chỉ tính một nút (chọn 1). */
const fullCost = (classId: string) => {
  const t = trees.find((x) => x.classId === classId)!;
  return t.branches.reduce((a, b) => {
    const ns = b.nodes.filter((n) => !n.auto && n.tier > 0);
    return a + (b.dir === 'F' ? ns[0]!.cost : ns.reduce((c, n) => c + n.cost, 0));
  }, 0);
};

describe('TRAN-PHAI v1.07 · cây vòng tròn của 3 nghề', () => {
  it('AC-TP-2 · mỗi nghề đúng 1 cây theo bảng §3: số nút, hình nhánh, tổng mở hết 22–24, 2 Lối có laneId', () => {
    expect(trees.map((t) => t.classId).sort()).toEqual(['guardian', 'mage', 'ranger']);
    for (const [c, count, total, dirs] of SHAPE) {
      const t = trees.find((x) => x.classId === c)!;
      expect(buyable(c), c).toHaveLength(count);
      expect(fullCost(c), c).toBe(total);
      expect(t.branches.map((b) => b.dir).join(''), c).toBe(dirs);
      expect(t.branches.filter((b) => b.laneId), c).toHaveLength(2);
    }
    expect(content.talents.budget).toBe(8);
    expect(content.talents.t4Live).toBe(false);
  });

  it('AC-TP-2 · 0 cặp cây cùng chuỗi cấu trúc (hình khác nhau)', () => {
    const sig = SHAPE.map(([c]) => trees.find((t) => t.classId === c)!.branches.map((b) => `${b.dir}${b.nodes.filter((n) => !n.auto && n.tier > 0).map((n) => n.cost).join('')}`).join('|'));
    expect(new Set(sig).size).toBe(3);
  });

  it('giá nút 1 / 2 / 3; nút giá 3 cấp 30; tầng tự mở giá 0; cổng cấp theo vị trí (L4)', () => {
    for (const [c] of SHAPE) {
      for (const n of nodesOf(c).filter((x) => x.auto)) expect(n.cost).toBe(0);
      for (const n of buyable(c)) {
        expect([1, 2, 3], n.id).toContain(n.cost);
        if (n.cost === 3) expect(n.gate.level, n.id).toBe(30);
        expect([10, 20, 30], n.id).toContain(n.gate.level);
        expect(n.gate.story, n.id).toBe(`TL-${c}-${n.gate.level}`);
      }
    }
  });

  it('đồ thị requires: không vòng, mọi nút tới được từ Tâm; nút nhỏ có requires cùng nhánh', () => {
    for (const t of trees) {
      const byId = new Map(nodesOf(t.classId).map((n) => [n.id, n]));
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
        for (const n of b.nodes) for (const r of n.requires) expect(ids.has(r), `${n.id} → ${r}`).toBe(true);
      }
    }
  });

  it('excludes: mỗi rẽ chọn 1, đối xứng, cùng nghề, không tự loại; số cặp = Hộ vệ 2, Pháp sư 3 (rẽ 3 nút), Xạ thủ 2', () => {
    const PAIRS: Record<string, number> = { guardian: 2, mage: 3, ranger: 2 };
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
      expect(pairs.size, t.classId).toBe(PAIRS[t.classId]);
    }
  });

  it('nút nhánh HỆ CHIÊU có chiêu phụ: skillId ∈ hành vi có sẵn, id tal_<nghề>_<nút>, chiêu khác nhau trong cùng rẽ', () => {
    const forks = trees.flatMap((t) => t.branches.filter((b) => b.dir === 'F').map((b) => ({ t, b })));
    expect(forks).toHaveLength(5);
    for (const { t, b } of forks) {
      const ids = b.nodes.map((n) => n.skillId);
      for (const n of b.nodes) {
        expect(behaviors.has(n.skillId!), n.id).toBe(true);
        expect(n.skill!.id).toBe(`tal_${t.classId}_${n.id.replace('.', '_')}`);
        expect(n.skill!.classId).toBe(t.classId);
      }
      expect(new Set(ids).size, `${t.classId} ${b.id}`).toBe(ids.length);
    }
  });

  it('nút VŨ KHÍ / HỖ TRỢ / Lối có effect {param, delta, cap} hợp lệ, delta ≠ 0, |delta| ≤ cap, không có skillId', () => {
    for (const [c] of SHAPE) {
      const t = trees.find((x) => x.classId === c)!;
      for (const b of t.branches.filter((x) => x.dir !== 'F'))
        for (const n of b.nodes.filter((x) => !x.auto && x.tier > 0)) {
          expect(n.effect, n.id).toBeDefined();
          expect(EFFECT_PARAMS).toContain(n.effect!.param);
          expect(n.effect!.delta).not.toBe(0);
          expect(Math.abs(n.effect!.delta)).toBeLessThanOrEqual(n.effect!.cap);
          expect(n.skillId).toBeUndefined();
        }
    }
  });

  it('nhánh VŨ KHÍ đúng một loại vũ khí; Xạ thủ có 4 loại; mỗi cây có ≥ 1 nhánh HỖ TRỢ (AC-TP-18)', () => {
    const W: Record<string, string[]> = { guardian: ['sword', 'hammer'], mage: ['wand', 'scepter'], ranger: ['bow', 'crossbow', 'beam_cannon', 'gun'] };
    for (const t of trees) {
      expect(t.branches.filter((b) => b.dir === 'V').map((b) => b.weapon), t.classId).toEqual(W[t.classId]);
      expect(t.branches.filter((b) => b.dir === 'H').length, t.classId).toBeGreaterThanOrEqual(1);
    }
  });

  it('tên nút ≤ 2 từ, chỉ chữ tiếng Việt, không T.B.D / [tạm]; không trùng giữa 46 nút', () => {
    const all = SHAPE.flatMap(([c]) => buyable(c));
    expect(all).toHaveLength(46);
    for (const n of all) {
      expect(n.name, n.id).toBeDefined();
      expect(n.name!.trim().split(/\s+/).length).toBeLessThanOrEqual(2);
      expect(n.name).toMatch(/^[\p{L} ]+$/u);
    }
    expect(JSON.stringify(RAW_CONTENT.talents)).not.toMatch(/T\.B\.D|\[tạm\]/i);
    // Hộ vệ / Pháp sư / Xạ thủ không trùng tên trong cùng cây (3 nghề khác nhau được dùng chung tên nhánh hỗ trợ cũ)
    for (const [c] of SHAPE) expect(new Set(buyable(c).map((n) => n.name)).size, c).toBe(buyable(c).length);
  });

  it('mỗi cờ cũ 0.9.2 / 0.9.3 (`legacy`) chỉ thuộc nhóm nút cũ của chính nghề đó (Lối hoặc chiêu phụ cũ)', () => {
    const OLD: Record<string, string[]> = {
      guardian: ['khien_day_len', 'giao_xuyen_nay', 'cuu_ho', 'nui_tran'],
      mage: ['set_nhay', 'phep_kich_phep', 'tuong_bang', 'mua_phep'],
      ranger: ['dau_chong', 'ha_mot_no_nhieu', 'bay_day', 'phat_xuyen'],
    };
    for (const [c] of SHAPE)
      for (const n of nodesOf(c))
        for (const l of n.legacy ?? []) expect(OLD[c], `${n.id} ← ${l}`).toContain(l.split('.')[0]);
  });
});

describe('TRAN-PHAI · schema (zod) từ chối dữ liệu lỗi', () => {
  const find = (r: ReturnType<typeof raw>, classId: string, id: string) => r.trees.find((t) => t.classId === classId)!.branches.flatMap((b) => b.nodes).find((n) => n.id === id)!;
  const msg = (r: unknown) => {
    const x = TalentsSchema.safeParse(r);
    return x.success ? '' : x.error.issues.map((i) => i.message).join(' | ');
  };

  it('AC-E1-6-8 · excludes trỏ nút không tồn tại → lỗi nêu nút', () => {
    const r = raw();
    find(r, 'guardian', 'he1.f0').excludes = ['khong_co.a'];
    expect(msg(r)).toContain('he1.f0');
    expect(msg(r)).toContain('khong_co.a');
  });
  it('AC-E1-6-8 · excludes không đối xứng / tự loại mình → lỗi (cả Pháp sư rẽ 3)', () => {
    const r = raw();
    find(r, 'mage', 'he1.f1').excludes = [];
    expect(msg(r)).toContain('không đối xứng');
    const r2 = raw();
    find(r2, 'ranger', 'he2.f0').excludes = ['he2.f0'];
    expect(msg(r2)).toContain('tự loại');
  });
  it('cây vòng tròn: giá nút ngoài 1 / 2 / 3, hoặc tầng tự mở giá ≠ 0 → lỗi nêu nút', () => {
    const r = raw();
    find(r, 'mage', 'vk1.1').cost = 4;
    expect(msg(r)).toContain('vk1.1');
    const r2 = raw();
    find(r2, 'ranger', 'dau_chong.t1').cost = 1;
    expect(msg(r2)).toContain('dau_chong.t1');
  });
  it('AC-E1-6-8 · effect thiếu cap / khoá lạ / |delta| > cap → lỗi', () => {
    const r = raw();
    find(r, 'mage', 'ht1.1').effect = { param: 'cap', delta: 1 };
    expect(msg(r)).not.toBe('');
    const r2 = raw();
    find(r2, 'mage', 'ht1.1').effect = { param: 'khong_co', delta: 1, cap: 1 };
    expect(msg(r2)).not.toBe('');
    const r3 = raw();
    find(r3, 'ranger', 'ht1.1').effect = { param: 'cap', delta: 2, cap: 1 };
    expect(msg(r3)).not.toBe('');
  });
  it('AC-E1-6-8 · skillId không có trong skills.json → nạp nội dung báo lỗi nêu nút', () => {
    const r = raw();
    find(r, 'mage', 'he1.f0').skillId = 'khong_co';
    expect(() => buildContent({ ...RAW_CONTENT, talents: r })).toThrow(/he1\.f0.*khong_co/);
  });
  it('AC-E1-6-8 · nhánh không laneId mà nút có gate của Lối (T4) → lỗi', () => {
    const r = raw();
    const b = r.trees.find((t) => t.classId === 'ranger')!.branches.find((x) => !x.laneId)!;
    b.nodes[0]!.tier = 4;
    expect(msg(r)).toContain('laneId');
  });
  it('AC-E1-6-9 · tệp 0.9.2 (30 nút lớn, không dir / legacy / fx) vẫn tải được', () => {
    const old = {
      live: true,
      t4Live: false,
      budget: 8,
      trees: raw().trees.map((t) => ({
        ...t,
        kind: 'class',
        branches: t.branches
          .filter((b) => b.laneId)
          .map((b) => ({ id: b.id, laneId: b.laneId, nodes: b.nodes.filter((n) => n['tier'] === 0 || n['auto']).map((n) => ({ ...n, auto: undefined, cost: (n['tier'] as number) === 0 ? 0 : (n['tier'] as number) === 4 ? 3 : 1 })) })),
      })),
    };
    expect(msg(old)).toBe('');
    expect(() => buildContent({ ...RAW_CONTENT, talents: old })).not.toThrow();
    const r = raw();
    find(r, 'guardian', 'he1.f0').icon = 'x';
    expect(msg(r)).toBe('');
  });
});
