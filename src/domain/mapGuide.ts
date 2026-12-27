// Cẩm nang đi map (K-251227-191): kiểu dữ liệu + bảng chiêu/chiến lược theo hành vi. Thuần, không đọc world (lớp game dựng ảnh chụp).
// Dữ liệu quái không có sẵn câu "chiến lược": tip sinh từ hành vi (bảng dưới); hành vi chưa có trong bảng → câu theo vai.
import type { EnemyRole } from '@/content';

export type GuideKind = 'normal' | 'elite' | 'boss';

export interface GuideMove {
  name: string;
  line: string;
}

export interface GuideFoe {
  key: string;
  id: string;
  name: string;
  /** Nhóm atlas sprite (`creep_*`, `boss_*`). */
  atlas: string;
  kind: GuideKind;
  /** Vai (cận/xa/khiên/hỗ trợ/tinh anh) hoặc 'boss'. */
  role: EnemyRole | 'boss';
  level: number;
  /** Số THẬT đọc từ world (đã nhân hệ số live/đội/creep). */
  hp: number;
  atk: number;
  def: number;
  speed: number;
  /** Chiến lực ⚡ (cùng công thức nhân vật: HP/10 + 2×Công + 2×Thủ + Tốc/10). */
  power: number;
  count: number;
  alive: number;
  moves: GuideMove[];
  tip: string;
  /** true = tip do bảng hành vi sinh (dữ liệu quái không có câu riêng). */
  tipGenerated: boolean;
  phases?: number;
}

export interface MapGuide {
  levelId: string;
  regionName: string;
  regionIndex: number;
  levelRange: readonly [number, number] | null;
  level: number;
  objective: string;
  hasDayNight: boolean;
  phase: 'day' | 'dawn' | 'dusk' | 'night';
  dayMs: number;
  nightMs: number;
  partyN: number;
  total: number;
  elites: number;
  bosses: number;
  foes: GuideFoe[];
}

const MOVES: Record<string, { move: GuideMove; tip: string }> = {
  dasher: { move: { name: 'Lao cắn', line: 'Khựng lại báo trước rồi lao thẳng tới.' }, tip: 'Nó khựng lại là sắp lao. Né sang bên!' },
  shooter: { move: { name: 'Bắn pháo', line: 'Đứng xa bắn đạn tới chỗ bé.' }, tip: 'Đi chéo né đạn, rồi chạy lại đánh.' },
  rammer: { move: { name: 'Húc giáp', line: 'Giáp phía trước chặn đòn, rồi húc tới.' }, tip: 'Vòng ra sau lưng nó rồi đánh.' },
  slam: { move: { name: 'Đấm đất', line: 'Đập xuống tạo vòng cam quanh nó.' }, tip: 'Thấy vòng cam thì chạy ra, rồi đánh.' },
  fan: { move: { name: 'Phóng mảnh', line: 'Bắn nhiều mảnh tỏa hình quạt.' }, tip: 'Đứng sát nó, hoặc lách giữa hai mảnh.' },
  quartz: { move: { name: 'Đòn thạch anh', line: 'Đòn dày hơn, biến hình khi còn nửa máu.' }, tip: 'Đánh nhanh, nó đổi dạng khi còn nửa máu.' },
  shield_ram: { move: { name: 'Khiên húc', line: 'Che khiên phía trước rồi húc tới.' }, tip: 'Nó mở khiên là vòng ra sau lưng.' },
  lob: { move: { name: 'Ném bào tử', line: 'Ném mây bào tử xuống đất, làm chậm bé.' }, tip: 'Tránh mây bào tử, chạy lại gần đánh.' },
  burrow: { move: { name: 'Chui đất', line: 'Chui xuống, trồi lên ở vòng cam.' }, tip: 'Chạy khỏi vòng cam trước khi nó trồi lên.' },
  saw: { move: { name: 'Cưa xoay', line: 'Cận chiến, báo trước rồi quét lưỡi cưa.' }, tip: 'Lùi khỏi lưỡi cưa, đánh lúc nó nghỉ.' },
  hammer: { move: { name: 'Búa chốt', line: 'Cận chiến, vung búa sau một nhịp báo.' }, tip: 'Né khi búa giơ lên, đánh lúc búa hạ.' },
  rivet: { move: { name: 'Bắn đinh', line: 'Bắn loạt đinh tán từ xa.' }, tip: 'Đi chéo né đinh, rồi chạy lại đánh.' },
  gear_shield: { move: { name: 'Khiên bánh răng', line: 'Giáp trước chặn đòn.' }, tip: 'Vòng ra sau lưng hoặc bên hông mà đánh.' },
  dive: { move: { name: 'Bổ nhào', line: 'Bay lên rồi đáp xuống chỗ đã báo.' }, tip: 'Chạy khỏi vòng cam chỗ nó sẽ đáp.' },
  moon_orb: { move: { name: 'Cầu trăng', line: 'Bắn cầu sáng từ xa.' }, tip: 'Né cầu sáng, rồi chạy lại đánh.' },
  claw_pounce: { move: { name: 'Vồ vuốt', line: 'Nhảy vồ tới bằng vuốt thép.' }, tip: 'Nó chồm lên là né sang bên.' },
};
const SUPPORT: Record<string, { move: GuideMove; tip: string }> = {
  ward: { move: { name: 'Khiên pha lê', line: 'Phủ khiên chặn 1 đòn cho đồng đội.' }, tip: 'Đập trụ trước, quái khác hết khiên.' },
  heal: { move: { name: 'Vòng hồi máu', line: 'Hồi máu cho quái quanh nó.' }, tip: 'Đánh nó trước kẻo quái khác hồi máu.' },
  repair: { move: { name: 'Tia sửa chữa', line: 'Nối tia sửa 1 đồng đội.' }, tip: 'Đánh nó trước để quái khác hết được sửa.' },
};
const ROLE_TIP: Record<string, string> = {
  melee: 'Cận chiến: né đòn báo trước rồi đánh.',
  ranged: 'Né đạn, rồi chạy lại gần đánh.',
  shield: 'Có khiên trước: vòng ra sau lưng đánh.',
  support: 'Không gây sát thương: hạ nó trước.',
  elite: 'Tinh anh: trâu và đau hơn, giữ bình máu.',
};

/** Chiêu + chiến lược cho một loại quái thường/tinh anh. `generated` luôn true (dữ liệu quái chưa có câu riêng). */
export function foeMoves(behavior: string, supportKind: string | undefined, role: string): { moves: GuideMove[]; tip: string } {
  const row = (supportKind ? SUPPORT[supportKind] : undefined) ?? MOVES[behavior];
  if (row) return { moves: [row.move], tip: row.tip };
  return { moves: [{ name: 'Tấn công', line: 'Ra đòn sau một nhịp báo trước.' }], tip: ROLE_TIP[role] ?? 'Thấy vòng cam báo trước thì né.' };
}

export const BOSS_MOVES: GuideMove[] = [{ name: 'Đòn vùng cam', line: 'Mọi đòn mạnh đều báo vòng cam trước.' }];
/** Câu riêng từng boss (MAP-GUIDE-TEXT v1.00, Mia; Gấu Rêu đã đối chiếu code: quân phụ ở pha 2 chỉ khi độ khó Rất khó hoặc chơi chung). */
const BOSS_TIPS: Record<string, string> = {
  moss_bear: 'Né vòng cam. Nửa máu, có thể có quân phụ.',
  crystal_crab: 'Giẫm công tắc cho xe mỏ húc cua.',
  giant_mushroom: 'Sóng bùn tới: chạy vào khe trắng!',
  mech_knight: 'Hiệp sĩ quỳ xuống là đánh ngay!',
  eclipse_dragon: 'Đánh gương cho xoay, rồng rơi thì đánh lõi.',
};
export const bossTip = (id: string, phases: number): string => BOSS_TIPS[id] ?? `${phases} pha: né vòng cam khi đòn đổi.`;

/**
 * Tốc quái (px/s) so với tốc nhân vật mặc định ~200 (classes.json baseSpeed 200–215):
 * Chậm < 40% (< 80) · Vừa 40–55% (80–109) · Nhanh ≥ 55% (≥ 110). Quái cơ bản 50–110, creepLive ×1,25 lên tới ~137.
 */
export const HERO_BASE_SPEED = 200;
export type SpeedBand = 'slow' | 'mid' | 'fast';
export const speedBand = (speed: number): SpeedBand => {
  const r = speed / HERO_BASE_SPEED;
  return r < 0.4 ? 'slow' : r < 0.55 ? 'mid' : 'fast';
};
