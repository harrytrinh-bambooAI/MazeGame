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
}

export const NO_INPUT: HeroInput = { mx: 0, my: 0, attack: false, interact: false };

/** Vùng báo trước cho người chơi thấy trước đòn (vẽ màu cam). */
export type TelegraphShape =
  | { type: 'lane'; from: Vec; dir: Vec; length: number; width: number }
  | { type: 'fan'; from: Vec; dir: Vec; radius: number; arcDeg: number }
  | { type: 'aim'; from: Vec; dir: Vec; length: number }
  | { type: 'circle'; from: Vec; radius: number };

/** Sự kiện mô phỏng → lớp trình bày (hình, âm thanh) và lớp ứng dụng (thưởng, lưu). */
export type SimEvent =
  | { type: 'heroAttack'; facing: Vec }
  | { type: 'heroStep' }
  | { type: 'enemyHit'; uid: number; damage: number; x: number; y: number; killed: boolean }
  | { type: 'blocked'; uid: number; x: number; y: number }
  | { type: 'enemyDefeated'; uid: number; enemyId: string; spawnId: string; level: number; x: number; y: number }
  | { type: 'telegraph'; uid: number; shape: TelegraphShape; durationMs: number }
  | { type: 'enemyAttack'; uid: number }
  | { type: 'projectileFired'; id: number }
  | { type: 'projectileGone'; id: number; x: number; y: number; hitHero: boolean }
  | { type: 'heroHurt'; damage: number; x: number; y: number }
  | { type: 'heroDown' }
  | { type: 'heroRespawn' }
  | { type: 'chestOpened'; spawnId: string; x: number; y: number }
  | { type: 'keyTaken'; spawnId: string }
  | { type: 'doorOpened'; spawnId: string }
  | { type: 'doorLocked'; spawnId: string }
  | { type: 'exitReached'; spawnId: string }
  | { type: 'safeEntered'; spawnId: string }
  | { type: 'hint'; text: string }
  | { type: 'exitLocked'; spawnId: string }
  | { type: 'bossAwake'; name: string }
  | { type: 'bossHit'; damage: number; x: number; y: number; exposed: boolean; killed: boolean }
  | { type: 'bossPhase'; phase: number }
  | { type: 'bossStunned'; x: number; y: number }
  | { type: 'bossSlam'; x: number; y: number }
  | { type: 'bossSpore'; x: number; y: number }
  | { type: 'bossDefeated'; bossId: string; spawnId: string; level: number; x: number; y: number };
