// Vùng 5 · Lâu Đài: Long Phun Tia Nguyệt (beam), Long Giáp Nhật Thực (dive). Xà Long (support/heal) ở `support.ts`.
// Tách từ `src/sim/enemyAttacks.ts` (refactor thuần). Dùng chung: `./shared`.
import { registerBehavior } from '../enemy';
import { ambush, shooterLike } from './shared';

registerBehavior('beam', shooterLike('beam'));
registerBehavior('dive', ambush('dive'));
