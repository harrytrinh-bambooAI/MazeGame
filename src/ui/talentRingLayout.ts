// Toạ độ cây vòng tròn theo nghề (TRAN-PHAI-RING v1.02 §5b, sinh bằng máy từ `Docs/design/tran-phai-ring/trees.js`, không sửa tay).
// Gốc = Tâm; x, y ∈ [−1, 1] theo phần của khung (a = nửa rộng, b = nửa cao); y dương là xuống. `joints` = điểm rẽ từ Tâm của nhánh HỆ CHIÊU (id nhánh).
// Thêm nghề = thêm một mục ở đây + dữ liệu cây có `dir`; nghề chưa có mục dùng giao diện cũ.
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
};
