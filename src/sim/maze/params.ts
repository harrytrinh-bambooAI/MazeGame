// Thông số sinh mê cung theo vùng [cân bằng]. Độ khó tăng bằng số chặng khóa, vòng nối, phòng, bẫy,
// mật độ quái — không chỉ tăng diện tích (Input 8.1). TODO: chuyển sang content/data khi E7–E9 xong phần content.

export interface MazeGenParams {
  /** Kích thước tham chiếu (ô) — thực tế làm tròn theo lưới ô lớn. */
  size: number;
  /** Cạnh ô lớn (gồm 1 tường). */
  cellSize: number;
  /** Số cửa khóa trên tuyến chính (chia maze thành locks+1 chặng). */
  locks: number;
  /** Xác suất thêm vòng nối giữa hai ô lớn kề nhau cùng chặng. */
  loopChance: number;
  /** Xác suất phá hẳn tường giữa hai ô đã nối (tạo phòng rộng). */
  mergeChance: number;
  /** Số rương thường (đặt ở ngõ cụt ngoài tuyến chính). */
  chests: number;
  /** Xác suất một ô lớn (ngoài ô an toàn) có nhóm quái. */
  enemyCellChance: number;
  /** Số quái mỗi nhóm [min, max]. */
  groupSize: [number, number];
  /** Quái của vùng và trọng số xuất hiện. */
  enemies: Record<string, number>;
  /** Quái được chọn làm tinh anh (nhiệm vụ Săn thủ lĩnh); mặc định mọi quái vùng. */
  elites?: string[];
  /** Xác suất đặt bẫy gai ở lối nối hai ô. */
  trapChance: number;
  /** Xác suất đặt chướng ngại trong ô (cột, tường ngắn). */
  obstacleChance: number;
  /** Bảng sinh quái theo độ khó (US-M4MINE-13, PD-421). Vắng = như cũ. */
  difficulty?: DifficultySpawns;
}

/** Quái thêm theo độ khó của mê cung (độ khó cao nhất trong các nhiệm vụ của màn). */
export interface DifficultyExtra {
  /** Quái đặt SAU cửa cơ chế (cửa pha lê `cdoor`): bé phải mở cửa / đi đường vòng mới tới. */
  behindGate?: string[];
  /** Quái đứng chắn ngay trước quái `behindGate` đầu tiên (cùng phía cửa). */
  guardFront?: string;
  /** Một nhóm quái thêm trong ô lớn trống xa xuất phát nhất (`elite` = tinh anh). */
  group?: { enemyId: string; elite?: boolean }[];
  /** `group` đứng theo thứ tự gần lối vào trước (quái đầu danh sách "đi trước", vd khiên che Đội Trưởng). */
  groupFrontFirst?: boolean;
  /** Nhóm quái thường loại `of` luôn có 1 con `with` đi kèm (con đầu nhóm đổi loại, không gọi thêm rng). */
  escort?: { of: string; with: string };
}

export interface DifficultySpawns {
  /** Mọi độ khó: quái `ids` không đứng canh cửa cơ chế (Chebyshev ≤ `tiles` ô) → đổi sang `swapTo`. Không gọi thêm rng. */
  gateShy?: { ids: string[]; tiles: number; swapTo: string };
  /** Mọi độ khó: mỗi nhóm quái thường chỉ 1 loại (loại con đầu nhóm; số lần gọi rng giữ nguyên). */
  oneTypeGroups?: boolean;
  /** Mọi độ khó: không đặt quái trong ô vuông bán kính `tiles` quanh vật `kind` (vd phòng xoay `rroom`). Không gọi thêm rng. */
  avoid?: { kind: string; tiles: number }[];
  hard?: DifficultyExtra;
  very_hard?: DifficultyExtra;
}

export const REGION_MAZE_PARAMS: Record<string, MazeGenParams> = {
  forest: {
    size: 25,
    cellSize: 5,
    locks: 2,
    loopChance: 0.12,
    mergeChance: 0.18,
    chests: 3,
    enemyCellChance: 0.32,
    groupSize: [1, 2],
    enemies: { moss_wolf: 4, leaf_beetle: 3, leaf_pangolin: 2 },
    elites: ['moss_wolf', 'leaf_pangolin'],
    trapChance: 0.12,
    obstacleChance: 0.35,
  },
  crystal_mine: {
    size: 35,
    cellSize: 6,
    locks: 3,
    loopChance: 0.18,
    mergeChance: 0.15,
    chests: 4,
    enemyCellChance: 0.35,
    groupSize: [2, 3],
    enemies: { golem_dam: 4, tinh_the: 3, golem_khien: 2, tru_cong_huong: 1 },
    elites: ['golem_dam', 'tinh_the', 'golem_khien'], // quái hỗ trợ không làm tinh anh
    trapChance: 0.15,
    obstacleChance: 0.4,
    // US-M4MINE-13 (M4-REGIONS §2.1 "Biến thể độ khó"). Báo trước giữ nguyên bản Trung bình (không đổi số đòn quái).
    difficulty: {
      gateShy: { ids: ['tinh_the'], tiles: 3, swapTo: 'golem_dam' },
      hard: { behindGate: ['tru_cong_huong'] },
      very_hard: {
        behindGate: ['tru_cong_huong'],
        guardFront: 'golem_khien',
        group: [{ enemyId: 'golem_thach_anh', elite: true }, { enemyId: 'tinh_the' }],
      },
    },
  },
  mist_swamp: {
    size: 45,
    cellSize: 6,
    locks: 3,
    loopChance: 0.22,
    mergeChance: 0.12,
    chests: 5,
    enemyCellChance: 0.3,
    groupSize: [2, 4],
    enemies: { nam_dam: 3, nam_bao_tu: 3, nam_lao: 3, nam_den: 1 },
    elites: ['nam_dam', 'nam_bao_tu', 'nam_lao'],
    trapChance: 0.18,
    obstacleChance: 0.4,
  },
  gear_citadel: {
    size: 55,
    cellSize: 6,
    locks: 4,
    loopChance: 0.25,
    mergeChance: 0.1,
    chests: 6,
    enemyCellChance: 0.26,
    groupSize: [2, 3], // US-M4GEAR-14 (Trung bình): 2–3 quái mỗi nhóm
    enemies: { linh_cot: 4, linh_chot_bua: 3, phao_banh_rang: 3, linh_khien: 2, tho_van_oc: 1 },
    elites: ['linh_cot', 'phao_banh_rang', 'linh_khien'],
    trapChance: 0.22,
    obstacleChance: 0.45,
    // US-M4GEAR-14 (M4-REGIONS §4.1 "Độ khó"). Báo trước giữ nguyên; nhịp lệch bẫy ≥ 1,0 s ở hành vi quái (enemies/gear.ts, PD-422).
    difficulty: {
      oneTypeGroups: true,
      avoid: [{ kind: 'rroom', tiles: 2 }],
      hard: { escort: { of: 'tho_van_oc', with: 'linh_khien' }, group: [{ enemyId: 'linh_khien' }, { enemyId: 'tho_van_oc' }], groupFrontFirst: true },
      very_hard: {
        escort: { of: 'tho_van_oc', with: 'linh_khien' },
        group: [{ enemyId: 'linh_khien' }, { enemyId: 'linh_cot', elite: true }, { enemyId: 'phao_banh_rang' }],
        groupFrontFirst: true,
      },
    },
  },
  sun_moon_castle: {
    size: 65,
    cellSize: 6,
    locks: 5,
    loopChance: 0.28,
    mergeChance: 0.1,
    chests: 7,
    enemyCellChance: 0.24,
    groupSize: [2, 4],
    enemies: { long_giap: 4, long_vuot: 2, long_phun: 3, long_khien: 2, xa_long: 1 }, // US-M4CASTLE-09: + Long Vuốt Thép
    elites: ['long_giap', 'long_vuot', 'long_phun', 'long_khien'],
    trapChance: 0.25,
    obstacleChance: 0.45,
  },
};
