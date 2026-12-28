// Dụng cụ dựng World cho test cỗ máy (không vào bản chạy). Quái đứng yên (đóng băng), máu rất lớn, giáp 0 → đo sát thương chính xác.
import { getContent } from '@/content';
import { characterStats } from '@/domain/items/equipment';
import { Enemy } from '../enemy';
import { parseAsciiLevel } from '../level';
import { NO_INPUT } from '../types';
import { World } from '../world';
import type { EnginesOptions } from './types';

export const content = getContent();
const ROW = '#'.repeat(60);
const ROWS = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
const defId = [...content.enemies.keys()][0]!;

export function mkWorld(engines?: EnginesOptions, seats = 1, seed = 'eng') {
  const stats = characterStats(content, { classId: 'guardian', level: 50, equipment: {}, flags: {}, classKit: false }, new Map());
  const party = Array.from({ length: seats }, () => ({ stats }));
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed, party, ...(engines ? { engines } : {}) });
  w.enemies.length = 0;
  w.heroes.forEach((h, i) => (h.pos = { x: 100, y: 100 + i * 20 }));
  return w;
}

export function addEnemy(w: World, uid: number, x: number, y: number, hp = 1e7) {
  const e = new Enemy(uid, `s${uid}`, content.enemies.get(defId)!, 1, { x, y });
  e.hp = e.maxHp = hp;
  e.defense = 0;
  e.freezeUntil = 1e12;
  w.enemies.push(e);
  return e;
}

/** Một đòn thường của chỗ `seat` lên `e` (đường hitEnemy như thật). */
export const strike = (w: World, e: Enemy, seat = 0, atk = 100) => w.hitEnemy(e, atk, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat });
export const idle = (w: World, n = 1) => {
  for (let i = 0; i < n; i++) w.step({ ...NO_INPUT });
};
export const engineDamages = (w: World) => w.drainEvents().filter((e) => e.type === 'enemyHit' && e.eng) as Extract<ReturnType<World['drainEvents']>[number], { type: 'enemyHit' }>[];
