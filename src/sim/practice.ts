// Phòng Thử (US-100-6, TECH-100 7): sân riêng, không đụng làng. Bù nhìn khai báo ở đây chứ không vào danh sách quái
// (thêm vào đó thì Sổ Quái và bộ sinh màn sẽ thấy nó): không đánh, không đi, không chết, không thưởng.
import type { EnemyDef } from '@/content';
import { PRACTICE_ID } from '@/domain/character/practice';
import { Enemy, registerBehavior } from './enemy';
import { Grid, TILE, Tile } from './grid';
import type { LevelDef } from './level';
import type { World } from './world';

export { PRACTICE_ID };
export const DUMMY_ID = 'train_dummy';
/** Đủ lớn để không đòn nào hạ được trong một bước; `pinDummies` đổ đầy lại sau mỗi bước. */
const DUMMY_HP = 10_000_000;
/** Ba bù nhìn cách nhau 70 px để thử chiêu vùng (CLASS-CHANGE-100 D1). */
const GAP = 70;
const W = 15;
const H = 9;
const CENTER_TX = 7;
const ROW_TY = 3;

const none = { base: 0, perLevel: 0 };
const DUMMY: EnemyDef = {
  id: DUMMY_ID,
  name: 'Bù nhìn',
  regionId: 'village',
  role: 'melee',
  behavior: DUMMY_ID,
  atlas: 'props_class',
  radius: 22,
  speed: 1,
  chaseSpeed: 1,
  sightTiles: 1,
  hp: { base: DUMMY_HP, perLevel: 0 },
  atk: none,
  def: none,
  exp: none,
  gold: { min: 0, max: 0, perLevel: 0 },
  attack: { triggerTiles: 1, telegraphMs: 0, activeMs: 0, recoverMs: 0, cooldownMs: 0, knockback: 0 },
};

registerBehavior(DUMMY_ID, () => {});

export function practiceLevel(): LevelDef {
  const grid = new Grid(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === H - 1) grid.set(x, y, Tile.Wall);
  return { id: PRACTICE_ID, regionId: 'village', level: 1, grid, spawns: [{ id: 'hero1', kind: 'hero', tx: CENTER_TX, ty: H - 3 }] };
}

export function addDummies(world: World) {
  const x = (CENTER_TX + 0.5) * TILE;
  const y = (ROW_TY + 0.5) * TILE;
  [-1, 0, 1].forEach((i) => world.enemies.push(new Enemy(9000 + i, `dummy${i + 2}`, DUMMY, 1, { x: x + i * GAP, y })));
}

/** Sau mỗi bước: bù nhìn về đúng chỗ, đầy máu (đòn đẩy lùi, kéo, đẩy nhau không dời được). */
export function pinDummies(world: World) {
  for (const e of world.enemies) {
    if (e.def.id !== DUMMY_ID) continue;
    e.pos.x = e.home.x;
    e.pos.y = e.home.y;
    e.hp = e.maxHp;
    e.knock.until = 0;
  }
}
