// Cẩm nang đi map: dựng ảnh chụp số liệu THẬT từ world đang chạy (sau mọi hệ số live/đội/creep đã áp lúc dựng quái).
// Chỉ ĐỌC world, không sửa số. Lớp game (được đọc sim); UI chỉ nhận kết quả qua app.mapGuide.
import type { Content } from '@/content';
import { powerOfStats } from '@/domain/character/power';
import { BOSS_MOVES, bossTip, foeMoves, type GuideFoe, type MapGuide } from '@/domain/mapGuide';
import type { World } from '@/sim/world';

export function buildMapGuide(w: World, content: Content): MapGuide {
  const region = content.regionById.get(w.level.regionId);
  const groups = new Map<string, GuideFoe>();
  for (const e of w.enemies) {
    const key = `${e.def.id}${e.elite ? '*' : ''}`;
    const alive = e.alive ? 1 : 0;
    const g = groups.get(key);
    if (g) {
      g.count++;
      g.alive += alive;
      continue;
    }
    const m = foeMoves(e.def.behavior, e.def.support?.kind, e.def.role);
    const speed = Math.round(e.def.chaseSpeed * e.speedMul * 10) / 10;
    groups.set(key, {
      key,
      id: e.def.id,
      name: e.def.name,
      atlas: e.def.atlas ?? '',
      kind: e.elite ? 'elite' : 'normal',
      role: e.def.role,
      level: e.level,
      hp: e.maxHp,
      atk: e.atk,
      def: e.defense,
      speed,
      power: powerOfStats({ hp: e.maxHp, mana: 0, atk: e.atk, def: e.defense, speed }),
      count: 1,
      alive,
      moves: m.moves,
      tip: m.tip,
      tipGenerated: true,
    });
  }
  const foes = [...groups.values()].sort((a, b) => Number(a.kind === 'elite') - Number(b.kind === 'elite'));
  const b = w.boss;
  if (b) {
    const phases = b.spec.phases.length + 1;
    foes.push({
      key: `boss:${b.id}`,
      id: b.id,
      name: b.spec.name,
      atlas: b.spec.atlas,
      kind: 'boss',
      role: 'boss',
      level: b.level,
      hp: b.maxHp,
      atk: b.atk,
      def: b.def,
      speed: 0,
      power: powerOfStats({ hp: b.maxHp, mana: 0, atk: b.atk, def: b.def, speed: 0 }),
      count: 1,
      alive: b.alive ? 1 : 0,
      moves: BOSS_MOVES,
      tip: bossTip(phases, b.spec.exposedDamageMul),
      tipGenerated: true,
      phases,
    });
  }
  const phase = w.clock.phase;
  return {
    levelId: w.level.id,
    regionName: region?.name ?? '',
    regionIndex: region?.index ?? 0,
    levelRange: region?.levelRange ?? null,
    level: w.level.level,
    objective: w.mainObjective(),
    hasDayNight: w.hasDayNight,
    phase,
    dayMs: w.dayNight.dayMs,
    nightMs: w.dayNight.nightMs,
    partyN: w.partyN,
    total: w.enemies.length,
    elites: w.enemies.filter((e) => e.elite).length,
    bosses: b ? 1 : 0,
    foes,
  };
}
