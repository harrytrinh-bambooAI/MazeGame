// Cài đặt chung cho game. Chỉnh số ở đây để cân bằng độ khó.
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const TILE = 48;

export const PLAYER = {
  speed: 200,
  maxHp: 5,
  attackCooldown: 300, // ms
  attackRange: 64, // px
  invulnerableMs: 1200, // thời gian bất tử sau khi bị đánh (trẻ con cần khoảng dễ thở)
  knockbackMs: 180,
  knockbackSpeed: 320,
};

export const SLIME = {
  hp: 2,
  wanderSpeed: 50,
  chaseSpeed: 85,
  sightRange: 220,
  knockbackSpeed: 380,
  stunMs: 350,
  coinDropChance: 0.5,
};

export const FONT = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';

export const COLORS = {
  background: 0x1d2b3a,
  text: '#ffffff',
  accent: 0xff7043,
  accentDark: 0xd84315,
};
