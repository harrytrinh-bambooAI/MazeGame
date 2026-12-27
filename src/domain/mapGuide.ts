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
  dasher: { move: { name: 'Lao cắn', line: 'Khựng lại báo trước rồi lao thẳng tới.' }, tip: 'Né sang bên lúc nó khựng, rồi đánh.' },
  shooter: { move: { name: 'Bắn pháo', line: 'Đứng xa bắn đạn tới chỗ bé.' }, tip: 'Bắn xa → áp sát, né đạn bằng cách đi chéo.' },
  rammer: { move: { name: 'Húc giáp', line: 'Giáp phía trước chặn đòn, rồi húc tới.' }, tip: 'Đánh từ bên hông hoặc sau lưng, đừng đánh mặt giáp.' },
  slam: { move: { name: 'Đấm đất', line: 'Đập xuống tạo vòng cam quanh nó.' }, tip: 'Thấy vòng cam thì chạy ra ngoài, rồi áp sát.' },
  fan: { move: { name: 'Phóng mảnh', line: 'Bắn nhiều mảnh tỏa hình quạt.' }, tip: 'Đứng gần để mảnh không tỏa ra, hoặc lách giữa hai mảnh.' },
  quartz: { move: { name: 'Thạch anh tím', line: 'Đòn dày hơn, biến hình khi còn nửa máu.' }, tip: 'Đánh nhanh trước khi nó biến hình, giữ bình máu.' },
  shield_ram: { move: { name: 'Khiên húc', line: 'Che khiên phía trước rồi húc tới.' }, tip: 'Vòng ra sau lưng khi nó mở khiên.' },
  lob: { move: { name: 'Ném bào tử', line: 'Ném mây bào tử xuống đất, làm chậm bé.' }, tip: 'Đừng đứng trong mây; áp sát để nó ném hụt.' },
  burrow: { move: { name: 'Chui đất', line: 'Chui xuống, trồi lên ở vòng cam.' }, tip: 'Rời khỏi vòng cam trước khi nó trồi lên.' },
  saw: { move: { name: 'Cưa xoay', line: 'Cận chiến, báo trước rồi quét lưỡi cưa.' }, tip: 'Lùi ra khỏi tầm quét rồi đánh lúc nó nghỉ.' },
  hammer: { move: { name: 'Búa chốt', line: 'Cận chiến, vung búa sau một nhịp báo.' }, tip: 'Né khi búa giơ lên, đánh khi nó hạ búa xong.' },
  rivet: { move: { name: 'Bắn đinh', line: 'Bắn loạt đinh tán từ xa.' }, tip: 'Bắn xa → áp sát, đi chéo để né loạt đinh.' },
  gear_shield: { move: { name: 'Khiên bánh răng', line: 'Giáp trước chặn đòn.' }, tip: 'Đánh từ bên hông hoặc sau lưng.' },
  dive: { move: { name: 'Bổ nhào', line: 'Bay lên rồi đáp xuống chỗ đã báo.' }, tip: 'Rời khỏi vòng cam chỗ nó sẽ đáp.' },
  moon_orb: { move: { name: 'Cầu trăng', line: 'Bắn cầu sáng từ xa.' }, tip: 'Bắn xa → áp sát, né cầu sáng.' },
  claw_pounce: { move: { name: 'Vồ vuốt', line: 'Nhảy vồ tới bằng vuốt thép.' }, tip: 'Né sang bên lúc nó chồm, rồi đánh.' },
};
const SUPPORT: Record<string, { move: GuideMove; tip: string }> = {
  ward: { move: { name: 'Khiên pha lê', line: 'Phủ khiên chặn 1 đòn cho đồng đội.' }, tip: 'Hạ trụ trước để khiên vỡ.' },
  heal: { move: { name: 'Vòng hồi máu', line: 'Hồi máu cho quái quanh nó.' }, tip: 'Hạ nó trước, nó không đánh được bé.' },
  repair: { move: { name: 'Tia sửa chữa', line: 'Nối tia sửa 1 đồng đội.' }, tip: 'Hạ nó trước để quái kia hết được sửa.' },
};
const ROLE_TIP: Record<string, string> = {
  melee: 'Cận chiến: né đòn báo trước rồi đánh.',
  ranged: 'Bắn xa → áp sát, né đạn.',
  shield: 'Có giáp trước: đánh từ bên hông hoặc sau lưng.',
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
export const bossTip = (phases: number, exposedMul: number): string =>
  `${phases} pha: máu giảm thì đòn đổi. Né vòng cam${exposedMul > 1 ? ', đánh mạnh khi lõi lộ' : ''}.`;
