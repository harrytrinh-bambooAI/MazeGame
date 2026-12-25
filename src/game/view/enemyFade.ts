// Độ trong của quái theo tầm nhìn (chỉ hình, sim không đổi). Tách khỏi ActorView để test không cần Phaser.
// BUG-H-11: view mới tạo bắt đầu ở alpha 1 rồi mờ ×0,8 mỗi khung → quái sinh ngoài tầm hiện rõ vài khung
// (máy chậm 20 khung/s: 250 ms sau còn 0,8^5 = 0,33). Khung đầu tiên nay nhảy thẳng tới đích.

/** Đích độ trong: chui đất 0,12 · trong tầm 1 · ngoài tầm đang báo trước/đánh 0,55 · ngoài tầm 0. */
export function enemyTargetAlpha(hidden: boolean, visible: boolean, state: string): number {
  return hidden ? 0.12 : visible ? 1 : state === 'telegraph' || state === 'attack' ? 0.55 : 0;
}

/** Một khung mờ dần: `shown` null (khung đầu của view) → nhảy thẳng tới đích; còn lại tiến 20% mỗi khung. */
export function stepEnemyFade(shown: number | null, target: number): number {
  return shown === null ? target : shown + (target - shown) * 0.2;
}
