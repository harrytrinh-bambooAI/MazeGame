// Toạ độ cây vòng tròn theo nghề (TRAN-PHAI-RING v1.02 §5b, sinh bằng máy từ `Docs/design/tran-phai-ring/trees.js`, không sửa tay).
// Gốc = Tâm; x, y ∈ [−1, 1] theo phần của khung (a = nửa rộng, b = nửa cao); y dương là xuống. `joints` = điểm rẽ từ Tâm của nhánh HỆ CHIÊU (id nhánh).
// Thêm nghề = thêm một mục ở đây + dữ liệu cây có `dir`; nghề nào cũng có một mục.
import type { ClassId } from '@/content';

export interface RingLayout {
  nodes: Readonly<Record<string, readonly [number, number]>>;
  joints: Readonly<Record<string, readonly [number, number]>>;
}

export const RING_LAYOUT: Readonly<Partial<Record<ClassId, RingLayout>>> = {
  // Hộ vệ · "Khiên"
  guardian: {
    nodes: {
      'loi1.1': [-0.52, -0.3],
      'loi1.2': [-0.95, -0.4],
      'loi2.1': [-0.52, 0.3],
      'loi2.2': [-0.95, 0.4],
      'he1.f0': [-0.62, -1],
      'he1.f1': [-0.26, -1],
      'he2.f0': [0.26, -1],
      'he2.f1': [0.62, -1],
      'vk1.1': [-0.2, 0.55],
      'vk1.2': [-0.5, 0.97],
      'vk2.1': [0.2, 0.55],
      'vk2.2': [0.5, 0.97],
      'ht1.1': [0.52, -0.3],
      'ht1.2': [0.95, -0.4],
      'ht2.1': [0.52, 0.29],
      'ht2.2': [0.95, 0.4],
    },
    joints: { he1: [-0.38, -0.52], he2: [0.38, -0.52] },
  },
  // Pháp sư
  mage: {
    nodes: {
      'loi1.1': [-0.335, 0.032],
      'loi1.2': [-0.629, 0.304],
      'loi1.3': [-0.956, 0.015],
      'loi2.1': [-0.798, -0.776],
      'he1.f0': [-0.442, -0.864],
      'he1.f1': [0, -1],
      'he1.f2': [0.505, -0.953],
      'vk1.1': [-0.22, 0.62],
      'vk1.2': [-0.544, 1],
      'vk2.1': [0.22, 0.62],
      'vk2.2': [0.549, 1],
      'ht1.1': [0.34, -0.16],
      'ht1.2': [0.687, -0.336],
      'ht1.3': [0.978, -0.751],
      'ht2.1': [0.561, 0.319],
      'ht2.2': [0.95, 0.45],
    },
    joints: { he1: [0, -0.48] },
  },
  // Xạ thủ
  ranger: {
    nodes: {
      'loi1.1': [-0.48, -0.26],
      'loi1.2': [-0.95, -0.29],
      'loi2.1': [-0.48, 0.32],
      'loi2.2': [-0.95, 0.46],
      'he1.f0': [-0.7, -1],
      'he1.f1': [-0.16, -1],
      'he2.f0': [0.42, -1],
      'he2.f1': [0.92, -0.75],
      'vk1.1': [-0.66, 0.98],
      'vk2.1': [-0.22, 0.98],
      'vk3.1': [0.22, 0.98],
      'vk4.1': [0.66, 0.98],
      'ht1.1': [0.48, 0.12],
      'ht1.2': [0.95, 0.22],
    },
    joints: { he1: [-0.28, -0.55], he2: [0.4, -0.4] },
  },
  // Sát Thủ · "Dao chéo" (0.9.6, S96-12)
  assassin: {
    nodes: {
      'loi1.1': [-0.46, -0.44],
      'loi1.f0': [-0.692, -1],
      'loi1.f1': [-0.978, -0.571],
      'loi2.1': [-0.513, 0.208],
      'loi2.2': [-0.95, 0.143],
      'he1.f0': [-0.24, -1],
      'he1.f1': [0.189, -1],
      'vk1.1': [0.319, -0.407],
      'vk1.2': [0.62, -1],
      'vk2.1': [0.46, 0.1],
      'vk2.2': [0.762, 0.333],
      'vk2.3': [1, -0.202],
      'vk3.1': [0.591, 1],
      'ht1.1': [0.1, 0.98],
      'ht2.1': [-0.327, 0.652],
      'ht2.2': [-0.7, 0.98],
    },
    joints: { he1: [0, -0.5] },
  },
  // Dược Sĩ · "Bình thuốc" (0.9.7, S97-17; toạ độ DUOC-SI-RING-QA v1.00)
  alchemist: {
    nodes: {
      'loi1.1': [-0.38, -0.18],
      'loi1.2': [-0.7, -0.95],
      'loi1.f0': [-1, -0.22],
      'loi1.f1': [0.12, -1],
      'loi2.1': [-0.6, 0.53],
      'vk1.1': [0.36, -0.4],
      'vk1.2': [0.7, -0.92],
      'vk2.1': [0.55, 0.13],
      'vk2.2': [0.97, -0.05],
      'vk3.1': [0.8, 0.85],
      'ht1.1': [0.24, 0.63],
      'ht1.2': [-0.25, 1],
      'ht1.3': [-1, 0.89],
    },
    joints: {},
  },
  // Người Gọi Thú · "Bầy thú" (0.9.9, GT-7; trees.js)
  beastmaster: {
    nodes: {
      'loi1.1': [-0.42, -0.28],
      'loi1.2': [-0.66, -0.8],
      'loi1.3': [-0.97, -0.4],
      'loi2.1': [-0.22, -1],
      'he1.f0': [0.26, -1],
      'he1.f1': [0.62, -1],
      'vk1.1': [0.5, -0.29],
      'vk1.2': [0.95, -0.4],
      'vk2.1': [0.5, 0.29],
      'vk2.2': [0.95, 0.4],
      'vk3.1': [0.22, 0.66],
      'vk3.f0': [-0.12, 1],
      'vk3.f1': [0.54, 1],
      'ht1.1': [-0.42, 0.3],
      'ht1.2': [-0.659, 0.801],
      'ht1.3': [-0.971, 0.449],
    },
    joints: { he1: [0.38, -0.52] },
  },
};

/** Ô T4 theo Lối (T4-LAYOUT-098 §1.2): vị trí ô + nút cùng Lối phải nhích. Chỉ dùng khi cây có ô T4 (`t4Live`). Không làm tròn: có Lối chỉ hở 0,1 px. */
export const RING_T4: Readonly<Record<string, { at: readonly [number, number]; nodes?: RingLayout['nodes'] }>> = {
  khien_day_len: { at: [-1.059, -1.104], nodes: { 'loi1.2': [-0.94, -0.388] } },
  giao_xuyen_nay: { at: [-0.845, 1.08], nodes: { 'loi2.2': [-1, 0.4] } },
  set_nhay: { at: [-1.02, 1] },
  phep_kich_phep: { at: [-1.02, 1] },
  dau_chong: { at: [-1.051, -1.083] },
  ha_mot_no_nhieu: { at: [-1.058, 1.109], nodes: { 'loi2.2': [-0.905, 0.442] } },
};
