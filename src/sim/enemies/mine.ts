// Vùng 2 · Mỏ Pha Lê: Golem Đấm Thạch (slam), Tinh Thể Phóng Mảnh (fan). Trụ Cộng Hưởng (support/ward) ở `support.ts`.
// Tách từ `src/sim/enemyAttacks.ts` (refactor thuần). Dùng chung: `./shared`.
import { registerBehavior } from '../enemy';
import { aroundSelf, shooterLike } from './shared';

registerBehavior('slam', aroundSelf('slam'));
registerBehavior('fan', shooterLike('fan'));
