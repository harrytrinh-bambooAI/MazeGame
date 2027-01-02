// Vật bổ trợ rơi trên map (K-251229-393, PD-559): thay Pin kỹ năng khi cờ `WorldOptions.buffDrops` bật.
// Hạ một quái (không phải quái hồi, không ở làng) → 15 % rơi một vật tại chỗ quái ngã. Loại vật đi lần lượt theo bảng (không quay thưởng,
// bé nhìn icon là biết loại). Ván boss bỏ Vô địch + Hồi chiêu ngay (PD-559 Q4). RNG riêng `${seed}:buff` → cờ tắt không đụng `world.rng`.

/** Loại vật. Thứ tự này = thứ tự mã hóa trên mạng (`bf`, `bd`) — chỉ thêm vào cuối. */
export const BUFF_IDS = ['invincible', 'atkSpeed', 'speed', 'regen', 'damage', 'cdReset', 'shield', 'lantern'] as const;
export type BuffId = (typeof BUFF_IDS)[number];

export interface BuffDef {
  id: BuffId;
  /** Icon tạm (emoji) trên map + HUD khi chưa có hình. */
  icon: string;
  /** 0 = tức thì (không hiện ở HUD). */
  durationMs: number;
  /** Độ mạnh, ý nghĩa theo loại (xem `BUFFS`). */
  amount: number;
  /** Không rơi ở ván boss. */
  noBoss?: true;
}

/** Bảng vật bổ trợ — số [tạm], QC đo. Nhặt lại khi đang chạy = làm mới thời gian (không chồng). */
export const BUFFS: Readonly<Record<BuffId, BuffDef>> = {
  /** Vô địch: không nhận sát thương (đòn chí tử của boss vẫn xuyên — vật này không rơi ở ván boss). */
  invincible: { id: 'invincible', icon: '⭐', durationMs: 30000, amount: 1, noBoss: true },
  /** Tăng tốc đánh: thời gian vung + thu đòn thường chia (1 + amount). [tạm] */
  atkSpeed: { id: 'atkSpeed', icon: '⚔️', durationMs: 20000, amount: 0.3 },
  /** Tăng tốc chạy: tốc độ chạy × (1 + amount). [tạm] */
  speed: { id: 'speed', icon: '👟', durationMs: 20000, amount: 0.25 },
  /** Tăng hồi máu: hồi `amount` × máu tối đa mỗi giây. [tạm] */
  regen: { id: 'regen', icon: '🌿', durationMs: 15000, amount: 0.03 },
  /** Tăng sát thương: mọi đòn lên quái/boss × (1 + amount). [tạm] */
  damage: { id: 'damage', icon: '💥', durationMs: 20000, amount: 0.3 },
  /** Hồi chiêu ngay: xoá hồi chiêu K / L / Space đang chạy (tức thì). */
  cdReset: { id: 'cdReset', icon: '🔄', durationMs: 0, amount: 1, noBoss: true },
  /** Khiên: hấp thụ `amount` × máu tối đa (dùng lại khiên bộ đồ, như `bubble_shield`). [tạm] */
  shield: { id: 'shield', icon: '🛡️', durationMs: 15000, amount: 0.3 },
  /** Đèn lồng: +`amount` ô tầm nhìn (dùng lại `useLantern`, như `lantern`). [tạm] */
  lantern: { id: 'lantern', icon: '🏮', durationMs: 60000, amount: 2 },
};

/** Tỉ lệ rơi mỗi lần hạ quái (Harry 29/12). */
export const BUFF_DROP_CHANCE = 0.15;
/** Bán kính nhặt thêm vào bán kính anh hùng (px), như vật nhiệm vụ. */
export const BUFF_PICKUP_PAD = 22;

/** Vật đang nằm trên map. */
export interface BuffDrop {
  id: number;
  kind: BuffId;
  x: number;
  y: number;
}

/** Loại có thể rơi ở màn này (ván boss bỏ `noBoss`). */
export function buffPool(bossLevel: boolean): BuffId[] {
  return BUFF_IDS.filter((id) => !(bossLevel && BUFFS[id].noBoss));
}

// --- S97-13 Dược Sĩ (TECH-DUOC-SI-097 §2, §3; PD-666, PD-667). Số [TẠM] theo DUOC-SI-SKILL-NUMBERS v1.01 mục 7. ---
/** Nhịp độc (ms): nhịp đầu tại T0 + nhịp. */
export const POISON_TICK_MS = 500;
/** Hệ số sát thương mỗi lớp mỗi nhịp (× ATK). */
export const POISON_LAYER_MUL = 0.1;
/** Trần lớp độc trên một mục tiêu (PD-667). */
export const POISON_MAX_STACKS = 6;
/** Trần cộng dồn buff Dược Sĩ mỗi loại (PD-666). */
export const ALCH_BUFF_CAP = 0.3;

/** Tham số độc trên chiêu (đạn / vùng / strike); vắng = đường cũ. `max` = trần lớp riêng của chiêu (≤ POISON_MAX_STACKS). */
export interface PoisonSpec {
  stacks: number;
  ms: number;
  max?: number;
  /** Hệ của chiêu (nhân khắc hệ khi cờ `elements` bật). */
  element?: string;
  /** Nổ khi đủ lớp: ngưỡng, hệ số × ATK, bán kính (px), số lần nổ chuyền tối đa mỗi lần cast (gồm lần đầu). */
  burstAt?: number;
  burstMul?: number;
  burstRadius?: number;
  chainMax?: number;
  /** Chuỗi dùng chung cho cả lần dùng chiêu (chỉ khi `chainMax` > 1); vắng = mỗi quái đủ lớp mở chuỗi riêng. */
  chain?: PoisonChain;
  /** Hình của lần nổ (strike). */
  fx?: string;
}

/** Chuỗi nổ chuyền của một lần cast: số lần nổ còn được phép, quái đã nổ (mỗi quái tối đa 1 lần), tham số độc áp lên quái kề. */
export interface PoisonChain {
  left: number;
  done: Set<number>;
  spec: PoisonSpec;
}

/** Trạng thái độc bám trên quái / boss (mặc định 0: nghề cũ luôn 0). `poisonDmg` = sát thương mỗi nhịp CHƯA trừ giáp, chốt lúc bám. */
export interface PoisonFields {
  poisonUntil: number;
  poisonNextAt: number;
  poisonDmg: number;
  poisonStacks: number;
  poisonSeat: number;
}

/** Buff Dược Sĩ: một nguồn (ghế × chiêu) cho một loại. `def` = hệ số nhân vào `def` của `mitigate` (không phải giảm sát thương nhận). */
export type AlchBuffKind = 'damage' | 'speed' | 'def';
export interface AlchBuffSrc {
  src: string;
  kind: AlchBuffKind;
  amt: number;
  until: number;
  /** 1.0.3 #17 R6: hạn dài nhất được kéo tới (ghi lúc ném, chỉ khi phản ứng bật; không đi qua mạng). */
  max?: number;
}
