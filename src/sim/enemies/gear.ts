// Vùng 4 · Thành Cổ Bánh Răng: Lính Máy Dây Cót (saw), Pháo Bánh Răng (rivet). Thợ Vặn Ốc (support/repair) ở `support.ts`.
// Tách từ `src/sim/enemyAttacks.ts` (refactor thuần). Dùng chung: `./shared`.
import { registerBehavior } from '../enemy';
import { aroundSelf, shooterLike } from './shared';

registerBehavior('saw', aroundSelf('saw'));
registerBehavior('rivet', shooterLike('rivet'));
