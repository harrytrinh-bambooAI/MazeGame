import type { Vec } from './grid';

export type Facing4 = 'down' | 'side' | 'up';

export interface HeroInput {
  /** Hướng di chuyển, mỗi trục -1..1. */
  mx: number;
  my: number;
  /** Vừa bấm đánh thường (cạnh lên) trong bước này. */
  attack: boolean;
  /** Vừa bấm tương tác E. */
  interact: boolean;
  /** Vừa bấm phím kỹ năng (K / L / Space). */
  skill?: 'K' | 'L' | 'SPACE' | null;
  /** Đang GIỮ nút cứu (đội ≥ 2): đứng sát một bạn đã ngã đủ `REVIVE_CHANNEL_MS` thì bạn dậy. Giữ thì không đánh/dùng kỹ năng. */
  revive?: boolean;
  /** Đang đỡ mà gói phím tới trễ (chơi qua mạng, K-839): giữ tiến độ đỡ, không cộng thêm. */
  reviveWait?: boolean;
  /**
   * Lệnh "Giúp" (Docs/platform/MULTIPLAYER.md §B), kích hoạt theo cạnh: dùng bình của MÌNH cho bạn. `target` vắng = bạn gần nhất trong tầm có tỉ lệ máu thấp nhất.
   * `healPct` = phần trăm máu tối đa của NGƯỜI NHẬN mà bình hồi (host đọc từ bình trong túi người cho; kẹp 0..1). Sim chỉ kiểm điều kiện và áp hồi;
   * trừ bình là việc của máy người cho sau khi nhận sự kiện `helpOk`.
   */
  help?: { target?: number; healPct: number } | null;
}

export const NO_INPUT: HeroInput = { mx: 0, my: 0, attack: false, interact: false };

/** Vùng báo trước cho người chơi thấy trước đòn (vẽ màu cam). */
export type TelegraphShape =
  | { type: 'lane'; from: Vec; dir: Vec; length: number; width: number }
  | { type: 'fan'; from: Vec; dir: Vec; radius: number; arcDeg: number }
  | { type: 'aim'; from: Vec; dir: Vec; length: number }
  | { type: 'circle'; from: Vec; radius: number }
  /** Vành khuyên (sóng lan): an toàn ở trong vòng `inner`, ngoài `radius`, hoặc trong khe `gap` (nếu có). */
  | { type: 'ring'; from: Vec; inner: number; radius: number; gap?: { dir: Vec; deg: number; /** Số khe chia đều quanh vòng (mặc định 1). */ count?: number } };

/** Sự kiện mô phỏng → lớp trình bày (hình, âm thanh) và lớp ứng dụng (thưởng, lưu). */
export type SimEvent =
  | { type: 'heroAttack'; facing: Vec; seat?: number }
  | { type: 'heroStep'; seat?: number }
  | { type: 'enemyHit'; uid: number; damage: number; x: number; y: number; killed: boolean; seat?: number; crit?: boolean; /** đòn hiểm 0.9.6 (chỉ đọc, chỉ khi ×backstabMul > 1) */ backstab?: true; /** đòn của cỗ máy (US-091) */ eng?: true; /** 1.0.3: hệ của đòn, chỉ khi cờ `elements` bật (đòn không hệ, đòn cỗ máy: vắng) */ el?: string; /** 1.0.3 #17: sát thương của phản ứng hệ */ rx?: true }
  /** Cỗ máy chơi chung (B-K-251229-319): host gộp mọi đòn `eng` của một bé trong một ảnh thành 1 sự kiện — `s` ghế, `k` loại động cơ, `n` tổng đòn, `p` ≤ 8 toạ độ (ô lưới, x,y xen kẽ). Chỉ có trên dây tới khách; sim không phát. */
  | { type: 'eng'; s: number; k: string; n: number; p: number[]; /** số kích hoạt đã xử (⭐ Thuần Thục đếm theo đây, AC-091-9-1); vắng = 0 */ a?: number }
  /** Một kích hoạt cỗ máy vừa được xử (US-091-9): host/solo ghi, `foldEngEvents` gộp vào `eng.a` cho khách. Chỉ phát khi cỗ máy bật. */
  | { type: 'engRun'; seat: number }
  | { type: 'blocked'; uid: number; x: number; y: number }
  /** `seat` = bé hạ gục; `credit` = các chỗ được ghi công/nhận EXP (còn sống, trong 14 ô, luôn gồm bé hạ gục) — mỗi máy chỉ nhận phần của mình. */
  | { type: 'enemyDefeated'; uid: number; enemyId: string; spawnId: string; level: number; x: number; y: number; elite: boolean; seat?: number; credit?: number[]; /** Quái hồi (`:r<k>`): chỉ nhận tỉ lệ này của EXP/vàng, không rơi đồ, không tính nhiệm vụ. */ rewardPct?: number; noLoot?: boolean }
  | { type: 'telegraph'; uid: number; shape: TelegraphShape; durationMs: number; lethal?: boolean }
  | { type: 'enemyAttack'; uid: number }
  /**
   * Hiệu ứng đòn riêng của quái vùng 2–5 (enemyAttacks.ts): sóng xung kích, bào tử rơi, mây bào tử, tia, chui đất/trồi lên,
   * bay lên/đáp, khiên pha lê, vòng hồi, tia sửa chữa, biến hình. `x2,y2` = điểm đích (bào tử, tia, tia sửa); `ms` = thời lượng.
   */
  | { type: 'enemyFx'; uid: number; fx: string; x: number; y: number; x2?: number; y2?: number; radius?: number; ms?: number; dir?: Vec }
  | { type: 'projectileFired'; id: number }
  | { type: 'projectileGone'; id: number; x: number; y: number; hitHero: boolean }
  | { type: 'heroHurt'; damage: number; x: number; y: number; seat?: number; lethal?: boolean }
  | { type: 'heroDown'; seat?: number }
  | { type: 'heroRespawn'; seat?: number }
  | { type: 'chestOpened'; spawnId: string; x: number; y: number; treasure: boolean; seat?: number }
  | { type: 'questProgress'; questId: string; progress: number; target: number; step: string; seat?: number }
  | { type: 'questComplete'; questId: string; templateId: string; difficulty: string; name: string; storyId?: string; /** Bước của hợp đồng nhiều bước (chưa nhận thưởng). */ stepOf?: string; /** Bé làm xong bước cuối. */ seat?: number; /** Các chỗ có mặt (còn sống, trong 14 ô) lúc hoàn thành. */ credit?: number[] }
  /** Mọi bước của một nhiệm vụ cốt truyện đã xong. */
  | { type: 'storyComplete'; storyId: string }
  /** Bước còn khóa (cần xong bước trước). */
  | { type: 'questLocked'; questId: string; goal: string; needs: string; seat?: number }
  | { type: 'cartStop'; x: number; y: number; index: number }
  /** Kỹ năng vùng: dash / làm chậm / báo vùng rơi. */
  | { type: 'zoneOn'; x: number; y: number; radius: number; ms: number; fx: string }
  | { type: 'strike'; x: number; y: number; radius: number; fx: string }
  | { type: 'questRevealed'; questId: string; spawnId: string }
  | { type: 'cageGuarded'; spawnId: string; guards: number }
  | { type: 'lightLit'; spawnId: string; x: number; y: number; seat?: number }
  | { type: 'supplyTaken'; spawnId: string; seat?: number }
  /** K-393 vật bổ trợ rơi / được nhặt (`kind` = BuffId). */
  | { type: 'buffDrop'; id: number; kind: string; x: number; y: number }
  | { type: 'buffTaken'; id: number; kind: string; x: number; y: number; seat?: number }
  | { type: 'petTeleport'; x: number; y: number }
  | { type: 'npcTalk'; npcId: string; seat?: number }
  | { type: 'gateUse'; regionId: string; seat?: number }
  | { type: 'petAlert'; x: number; y: number; targetX: number; targetY: number }
  | { type: 'petBeam'; fromX: number; fromY: number; toX: number; toY: number }
  | { type: 'keyTaken'; spawnId: string; seat?: number }
  | { type: 'doorOpened'; spawnId: string; seat?: number }
  | { type: 'doorLocked'; spawnId: string; seat?: number }
  | { type: 'exitReached'; spawnId: string; seat?: number }
  | { type: 'safeEntered'; spawnId: string; healed: boolean; seat?: number }
  | { type: 'hint'; text: string }
  | { type: 'exitLocked'; spawnId: string; seat?: number }
  | { type: 'heroShot'; id: number; fx: string; seat?: number }
  | { type: 'heroShotGone'; id: number; x: number; y: number; fx: string; aoe: number }
  | { type: 'skillCast'; key: string; skillId: string; behavior: string; seat?: number }
  | { type: 'skillFail'; key: string; reason: 'mana' | 'cooldown' | 'locked' | 'no_target'; seat?: number }
  /** Phân Thân Bóng (PD-801): 2 chỗ bóng đứng = chỗ sẽ nổ sau `ms`; chỉ để vẽ. */
  | { type: 'shadowOn'; pts: { x: number; y: number }[]; ms: number; seat: number }
  /** GT-2: vật thú tới nhịp (để hình vung tay). */
  | { type: 'beastAct'; id: number; kind: string; x: number; y: number; seat: number }
  | { type: 'shieldOn'; untilMs: number; seat?: number }
  /** Biến thể kỹ năng (Docs/product/PROPOSAL-SACH.md): tường tạm Khiên Neo / Tường Băng (đoạn x1,y1 → x2,y2). */
  | { type: 'barrierOn'; id: number; x1: number; y1: number; x2: number; y2: number; ms: number; fx: 'anchor' | 'ice' | 'rock'; seat?: number }
  /** Tường kỹ năng chặn một đạn / một đòn. */
  | { type: 'barrierBlock'; x: number; y: number; fx: string }
  /** Bẫy trói Dây Trói: đặt / mất (hit = đã trói được quái). */
  | { type: 'rootOn'; id: number; x: number; y: number; radius: number; ms: number; seat?: number }
  | { type: 'rootOff'; id: number; x: number; y: number; hit: boolean }
  /** Lửa Nảy nảy sang quái kế tiếp. */
  | { type: 'skillBounce'; fromX: number; fromY: number; toX: number; toY: number; fx?: string; seat?: number }
  /** Quái bị choáng/trói (Sấm Rền, Dây Trói, Ấn Choáng). */
  /** 1.0.3 #17: phản ứng hệ `id` (R1..R5) nổ trên quái `uid`; `seat` = bé kích, `by` = bé đặt hệ trước. */
  | { type: 'react'; id: string; uid: number; x: number; y: number; seat: number; by: number; /** R6: bùa Dược Sĩ của bé kích vừa dài thêm */ ext?: true }
  | { type: 'enemyStunned'; uid: number; x: number; y: number; ms: number }
  /** Ấn Hồi: hồi máu khi đòn kỹ năng trúng. */
  | { type: 'heroHeal'; amount: number; x: number; y: number; seat?: number }
  | { type: 'bossHeal'; amount: number; x: number; y: number }
  /** 0.7.12 (live): 🛡 Gọi giáp của boss: 'warn' báo trước, 'on' bất tử `ms`, 'off' hết giáp. Đòn trúng khi giáp bật = 0 sát thương (`blocked`). */
  | { type: 'bossArmor'; state: 'warn' | 'on' | 'off'; ms: number; x: number; y: number }
  /** 0.9.7 Giáp Cỗ Máy: thanh dư của mục tiêu đầy, vỡ giáp (choáng); không sát thương. */
  | { type: 'armorBreak'; uid: number; tick: number }
  /** 0.7.12 (live): boss hồi máu khi yên ≥ 3 s (gộp mỗi giây); `amount` máu vừa hồi. */
  | { type: 'bossRegen'; amount: number; x: number; y: number }
  | { type: 'heroBlock'; x: number; y: number; full: boolean; seat?: number }
  /** Khiên định kỳ (bộ Vệ Binh 6 món): bật (absorbed 0) / hút đòn (`amount` còn lại, on=false khi vỡ). */
  | { type: 'gearShield'; on: boolean; amount: number; absorbed: number; x: number; y: number; seat?: number }
  | { type: 'bossAwake'; name: string }
  | { type: 'bossHit'; damage: number; x: number; y: number; exposed: boolean; killed: boolean; seat?: number; crit?: boolean; backstab?: true; /** đòn của cỗ máy lên boss (Giáp, S97-19) */ eng?: true }
  | { type: 'bossPhase'; phase: number }
  | { type: 'bossStunned'; x: number; y: number }
  | { type: 'bossSlam'; x: number; y: number }
  | { type: 'bossSpore'; x: number; y: number }
  /** Hiệu ứng riêng của boss vùng mới (tên hiệu ứng do module boss đặt). */
  | { type: 'bossFx'; fx: string; x: number; y: number; dir?: Vec; radius?: number }
  | { type: 'bossDefeated'; bossId: string; spawnId: string; level: number; x: number; y: number; /** Biến thể độ khó cao (`boss:<vùng>|d=…`). */ difficulty?: 'hard' | 'very_hard'; seat?: number; credit?: number[]; /** Phần trăm công theo ghế (PD-683/686), chỉ khi có Giáp. */ dmgShare?: number[] }
  // ---- Đội nhiều anh hùng (Giai đoạn 1.1) ----
  /** Cả đội ngã (hết chỗ còn đứng) → sau `respawnMs` đặt lại màn như khi chơi một mình. */
  | { type: 'partyWipe' }
  /** Bạn đứng dậy: `by` = chỗ cứu, −1 = tự dậy ở dấu an toàn (hết giờ), −2 = nối lại ván. */
  | { type: 'heroRevived'; seat: number; by: number; hp: number; x: number; y: number }
  | { type: 'reviveStart'; seat: number; by: number }
  | { type: 'reviveCancel'; seat: number }
  /** Lệnh Giúp: được (host trừ bình ở máy người cho) / không được (lý do để nút xám hiện biểu tượng). */
  | { type: 'helpOk'; from: number; to: number; heal: number }
  | { type: 'helpNo'; from: number; reason: 'giver_down' | 'cooldown' | 'no_target' | 'out_of_range' | 'full_hp' | 'bad_target' }
  /** Chỗ bị gỡ (rớt mạng): anh hùng đứng yên như bóng, quái bỏ qua, không tính vào "cả đội ngã". */
  | { type: 'seatLost'; seat: number }
  | { type: 'seatBack'; seat: number }
  /** G1: chỗ này vừa đổi sang bé khác → số liệu theo chỗ (Thẻ Đội) đếm lại. */
  | { type: 'seatReplaced'; seat: number }
  /** Thành Cổ (US-M4GEAR-08): một đoạn tường đổi chỗ vừa xong (đóng hoặc mở) tại ô tx,ty; bản đồ nhỏ chớp vàng tới `untilMs` (giờ sim). */
  | { type: 'wallShift'; tx: number; ty: number; closed: boolean; untilMs: number };
