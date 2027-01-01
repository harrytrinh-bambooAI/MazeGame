// S98-02 / BD-1: chia trang hai cột (AC-098M-5-3) và câu chữ màn bản đồ to (MAP-GUIDE-TEXT v1.02).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { MapGuideSchema } from '@/content/schemas';
import raw from '@/content/data/mapGuide.json';
import { foeLine, paginate, words } from './mapScreen';

const content = getContent();
const t = content.mapGuide;
const enemies = [...content.enemies.values()];

describe('AC-098M-5-3 chia trang', () => {
  const g = (head: number, ...rows: number[]) => ({ head, rows });
  const shape = (pages: ReturnType<typeof paginate>) => pages.map((p) => p.map((s) => `${s.group}:${s.from}-${s.to}`));

  it('AC-098M-5-3 vừa một trang → một trang', () => {
    expect(shape(paginate([g(10, 10, 10), g(10, 10)], 100, 5))).toEqual([['0:0-2', '1:0-1']]);
  });
  it('AC-098M-5-3 ngắt giữa các nhóm, không cắt ngang một nhóm', () => {
    expect(shape(paginate([g(10, 20, 20), g(10, 20, 20), g(10, 20)], 100, 5))).toEqual([['0:0-2'], ['1:0-2', '2:0-1']]);
  });
  it('AC-098M-5-3 khe giữa hai nhóm có tính vào chiều cao', () => {
    expect(shape(paginate([g(10, 40), g(10, 40)], 100, 0))).toEqual([['0:0-1', '1:0-1']]);
    expect(shape(paginate([g(10, 40), g(10, 40)], 100, 1))).toEqual([['0:0-1'], ['1:0-1']]);
  });
  it('AC-098M-5-3 nhóm cao hơn cả cột mới ngắt giữa hai dòng, sang trang mới, lặp đầu nhóm', () => {
    expect(shape(paginate([g(10, 20), g(10, 40, 40, 40, 40), g(10, 5)], 100, 0))).toEqual([['0:0-1'], ['1:0-2'], ['1:2-4'], ['2:0-1']]);
  });
  it('AC-098M-5-3 một dòng cao hơn trang vẫn được xếp (không lặp vô hạn); không nhóm → không trang', () => {
    expect(shape(paginate([g(10, 500, 5)], 100, 0))).toEqual([['0:0-1'], ['0:1-2']]);
    expect(paginate([], 100, 0)).toEqual([]);
  });
});

describe('câu chữ màn bản đồ to', () => {
  const lines = (): string[] => [
    ...Object.values(t.foes), ...Object.values(t.roles), ...Object.values(t.bosses), ...Object.values(t.chains), ...Object.values(t.lockedSteps),
    ...t.notes.map((n) => n.line), t.trialLocked, t.gate.key, t.gate.door, t.gate.exit, t.gate.bossExit, t.village.step, t.village.title,
    t.empty.foes, t.empty.sides, t.empty.locked,
  ];

  it('AC-098M-4-2 đủ 22 quái có câu riêng (quái mới chưa có câu → test này đỏ)', () => {
    expect(enemies.length).toBeGreaterThanOrEqual(22);
    expect(enemies.filter((e) => !t.foes[e.id]).map((e) => e.id)).toEqual([]);
    expect(Object.keys(t.foes).filter((id) => !content.enemies.has(id))).toEqual([]);
  });
  it('AC-098M-4-2 22 id ra đúng câu bảng mục 1', () => {
    expect(Object.fromEntries(enemies.map((e) => [e.id, foeLine(content, e)]))).toEqual({
      moss_wolf: 'Nó khựng lại là sắp lao. Né sang bên!',
      leaf_beetle: 'Đi chéo né đạn, rồi chạy lại đánh.',
      leaf_pangolin: 'Vòng ra sau lưng nó rồi đánh.',
      golem_dam: 'Thấy vòng cam thì chạy ra, rồi đánh.',
      tinh_the: 'Nó bắn ba mảnh. Chạy hẳn sang bên!',
      golem_khien: 'Khiên làm đạn lệch. Vòng ra sau lưng!',
      tru_cong_huong: 'Đập trụ trước, quái khác hết khiên.',
      golem_thach_anh: 'Nửa máu nó phóng gai. Tránh ô cam!',
      nam_dam: 'Né cú húc, rồi đánh lúc nó nghỉ.',
      nam_den: 'Đánh nó trước kẻo quái khác hồi máu.',
      nam_bao_tu: 'Né quả bào tử, nó vỡ thành nhiều hạt.',
      nam_lao: 'Chạy khỏi vòng cam trước khi nó trồi lên.',
      linh_cot: 'Lùi khỏi lưỡi cưa, đánh lúc nó nghỉ.',
      phao_banh_rang: 'Thấy tia ngắm thì bước sang bên.',
      linh_khien: 'Nó quay chậm. Chạy vòng ra sau lưng!',
      tho_van_oc: 'Đánh nó trước để quái khác hết được sửa.',
      linh_chot_bua: 'Tránh ô cam, búa cắm đất thì đánh.',
      long_giap: 'Chạy khỏi vòng cam chỗ nó sẽ đáp.',
      long_phun: 'Né cầu sáng, rồi chạy lại đánh.',
      long_vuot: 'Nó nhún là né, nó dừng thì đánh.',
      long_khien: 'Mai nó dội đạn. Vòng ra sau lưng!',
      xa_long: 'Đánh nó trước kẻo quái khác hồi máu.',
    });
  });
  it('AC-098M-4-2 id lạ: theo hành vi / loại hỗ trợ trước, rồi theo vai', () => {
    const like = (id: string) => ({ ...content.enemies.get(id)!, id: 'quai_moi' });
    expect(foeLine(content, like('moss_wolf'))).toBe(t.foes.moss_wolf);
    expect(foeLine(content, like('tho_van_oc'))).toBe(t.foes.tho_van_oc);
    expect(foeLine(content, { ...like('moss_wolf'), behavior: 'chua_co' as never, role: 'ranged' })).toBe('Né đạn, rồi chạy lại gần đánh.');
  });
  it('AC-098M-4-3 đủ trùm của mọi vùng; AC-098M-3-10 đủ chuỗi thư', () => {
    for (const r of content.regions) if (r.bossId) expect(t.bosses[r.bossId], r.bossId).toBeTruthy();
    expect(t.chains).toEqual({ L1: 'Thư tới Rừng', L2: 'Thư tới Mỏ', L3: 'Thư tới Đầm Lầy', L4: 'Thư tới Thành Cổ', L5: 'Thư tới Lâu Đài' });
    expect(Object.keys(t.chains)).toEqual(content.questChains.chains.map((c) => c.id));
  });
  it('AC-098M-3-8 câu ≤ 10 từ, tên mục Chú ý ≤ 3 từ, không mũi tên / mã', () => {
    expect(lines().filter((l) => words(l) > 10)).toEqual([]);
    expect(t.notes.filter((n) => words(n.name) > 3).map((n) => n.name)).toEqual([]);
    expect(lines().filter((l) => /→|\bL[1-5]\b|MQ\d/.test(l))).toEqual([]);
  });
  it('AC-098M-3-8 schema bắt được thiếu câu và câu quá 10 từ', () => {
    expect(MapGuideSchema.safeParse(raw).success).toBe(true);
    const long = 'một hai ba bốn năm sáu bảy tám chín mười mốt.';
    expect(MapGuideSchema.safeParse({ ...raw, foes: { ...raw.foes, moss_wolf: long } }).success).toBe(false);
    expect(MapGuideSchema.safeParse({ ...raw, foes: { ...raw.foes, moss_wolf: '' } }).success).toBe(false);
    const { melee: _melee, ...roles } = raw.roles;
    expect(MapGuideSchema.safeParse({ ...raw, roles }).success).toBe(false);
  });
  it('17 hàng chữ thay của bước dễ lộ truyện trỏ đúng bước có thật (MAP-GUIDE-TEXT mục 7)', () => {
    const keys = Object.keys(t.lockedSteps);
    expect(keys.length).toBe(17);
    for (const k of keys) {
      const [id, n] = k.split(':');
      expect(content.storyById.get(id!)?.stages[Number(n) - 1], k).toBeTruthy();
    }
  });
});
