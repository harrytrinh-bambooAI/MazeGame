// Mọi boss vùng tự đăng ký khi import. Thêm boss mới = thêm 1 file + 1 dòng import ở đây.
import './mossBear';
import './regionBosses';

export { BossBase, createBoss, bossDef, registeredBosses, type BossDef, type BossDifficulty, type BossClip, type BossProp } from './base';
export { MOSS_BEAR } from './mossBear';
