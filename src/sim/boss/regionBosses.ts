// Boss vùng 2–5 (Docs/product/M4-REGIONS.md). Đòn chung: dậm (slam), lao (lunge), mưa (rain), tia (beam); boss có cơ chế phòng riêng
// dùng lớp con (crab.ts …) thêm đòn/cơ chế của mình.
import { CrabBoss } from './crab';
import { DragonBoss } from './dragon';
import { KnightBoss } from './knight';
import { MushroomBoss } from './mushroom';
import { registerPatternBoss, type PatternBossDef } from './pattern';

const COMMON = { atlas: '', radius: 38, scale: 1.7, phaseChangeMs: 2000, exposedDamageMul: 1.5, aggroTiles: 6, restMs: 900 } as const;

export const CRYSTAL_CRAB: PatternBossDef = {
  ...COMMON, id: 'crystal_crab', atlas: 'boss_crystal_crab', name: 'Cua Xe Khoan', regionId: 'crystal_mine', tint: 0x2de2ff, purifyTint: 0x7ff3ff,
  hp: { base: 900, perLevel: 110 }, atk: { base: 20, perLevel: 3 }, def: { base: 10, perLevel: 1.5 },
  phases: [0.5], moves: [['sweep', 'clamp', 'sweep'], ['beam', 'rain', 'beam']], closeMove: 'clamp',
  walkSpeed: 70, telegraphMs: 900, lungeSpeed: 460, slamRadius: 100, rainCount: [3, 3], rainRadius: 56, beamWidth: 56, openMs: 3000,
};
export const GIANT_MUSHROOM: PatternBossDef = {
  ...COMMON, id: 'giant_mushroom', atlas: 'boss_giant_mushroom', name: 'Nấm Lò Phản Ứng', regionId: 'mist_swamp', tint: 0xff6fb5, purifyTint: 0xc6ff8a, radius: 42, scale: 1.9,
  hp: { base: 1100, perLevel: 130 }, atk: { base: 22, perLevel: 3 }, def: { base: 12, perLevel: 1.5 },
  phases: [0.65, 0.3], moves: [['slam', 'rain', 'rain'], ['cross', 'rain', 'cross'], ['wave', 'rain', 'slam']],
  walkSpeed: 55, telegraphMs: 1000, lungeSpeed: 380, slamRadius: 176, rainCount: [3, 3], rainRadius: 60, beamWidth: 60, openMs: 2000,
};
export const MECH_KNIGHT: PatternBossDef = {
  ...COMMON, id: 'mech_knight', atlas: 'boss_mech_knight', name: 'Hiệp Sĩ Máy', regionId: 'gear_citadel', tint: 0xd08a4e, purifyTint: 0x6ff0ff,
  hp: { base: 1300, perLevel: 150 }, atk: { base: 24, perLevel: 3.2 }, def: { base: 14, perLevel: 1.8 },
  phases: [0.65, 0.3], moves: [['sweep', 'slam', 'sweep'], ['steam', 'steam', 'slam'], ['spin', 'sweep', 'spin']], closeMove: 'sweep',
  walkSpeed: 80, telegraphMs: 1000, lungeSpeed: 500, slamRadius: 192, rainCount: [3, 4], rainRadius: 56, beamWidth: 60, openMs: 2000,
};
export const ECLIPSE_DRAGON: PatternBossDef = {
  ...COMMON, id: 'eclipse_dragon', atlas: 'boss_eclipse_dragon', name: 'Rồng Vành Nhật Thực', regionId: 'sun_moon_castle', tint: 0xffd23f, purifyTint: 0xfff4c2, radius: 46, scale: 2.1,
  hp: { base: 1600, perLevel: 180 }, atk: { base: 26, perLevel: 3.4 }, def: { base: 16, perLevel: 2 },
  phases: [0.7, 0.35], moves: [['breath', 'tail', 'breath'], ['sky', 'sky', 'breath'], ['ebeam']], closeMove: 'tail',
  walkSpeed: 75, telegraphMs: 1000, lungeSpeed: 520, slamRadius: 112, rainCount: [4, 5], rainRadius: 60, beamWidth: 64, openMs: 2400,
};

registerPatternBoss(CRYSTAL_CRAB, CrabBoss);
registerPatternBoss(GIANT_MUSHROOM, MushroomBoss);
registerPatternBoss(MECH_KNIGHT, KnightBoss);
registerPatternBoss(ECLIPSE_DRAGON, DragonBoss);
