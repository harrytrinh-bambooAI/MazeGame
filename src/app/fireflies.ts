// Thẻ Ba Đom Đóm cuối chuyến: 3 mục tiêu bằng hình, tính từ số liệu chuyến chơi (hàm thuần, không đụng sim).
export interface RunFacts {
  /** Số lần anh hùng bị hạ trong chuyến (sự kiện heroDown → App.noteRescue). */
  downs: number;
  chestsTotal: number;
  chestsOpened: number;
  /** Hợp đồng / nhiệm vụ của màn (world.quests). */
  questsTotal: number;
  questsDone: number;
}

export type FireflyGoalId = 'exit' | 'nodown' | 'all';

export interface FireflyGoal {
  id: FireflyGoalId;
  ok: boolean;
}

export const NO_FACTS: RunFacts = { downs: 0, chestsTotal: 0, chestsOpened: 0, questsTotal: 0, questsDone: 0 };

/**
 * 1) tới lối ra (luôn đạt khi thẳng tới thẻ này);
 * 2) không ai bị hạ trong chuyến;
 * 3) xong mục tiêu hợp đồng nếu màn có hợp đồng, nếu không thì mở hết rương (màn không rương/không hợp đồng: coi như đạt).
 */
export function fireflyGoals(f: RunFacts): [FireflyGoal, FireflyGoal, FireflyGoal] {
  const all = f.questsTotal > 0 ? f.questsDone >= f.questsTotal : f.chestsTotal > 0 ? f.chestsOpened >= f.chestsTotal : true;
  return [
    { id: 'exit', ok: true },
    { id: 'nodown', ok: f.downs === 0 },
    { id: 'all', ok: all },
  ];
}

export const fireflyCount = (goals: readonly FireflyGoal[]) => goals.filter((g) => g.ok).length;

export interface FireflyResult {
  goals: [FireflyGoal, FireflyGoal, FireflyGoal];
  earned: number;
  /** Tổng của nhân vật sau chuyến này. */
  total: number;
}
