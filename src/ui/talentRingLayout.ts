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
};
