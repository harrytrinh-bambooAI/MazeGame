// US-102 thẻ C5 (AC-102-2-12): sát thương đánh thường mỗi giây của một bé lên một mục tiêu đứng yên, sau giáp.
// Theo đúng đường đánh của World (`swing`, `swordHit`, `fireHeroShot`, `hitEnemy`); chiêu, pet, thú, cỗ máy, vật phẩm, buff tạm
// không tính. Đòn sau lưng không tính (mục tiêu quay mặt về bé).
import { mitigate } from '@/domain/character/stats';
import { isMelee, type Hero } from './hero';
import { STEP_MS, type World } from './world';

export function basicDps(w: World, h: Hero, armor: number): number {
  const c = w.content.combat;
  /** Một đòn trúng, chí mạng tính trung bình; biên độ ±10 % trung bình là 1. */
  const hit = (atk: number) => {
    const a = atk * h.kitDmgMul;
    return (1 - h.critRate) * mitigate(Math.round(a), armor) + h.critRate * mitigate(Math.round(a * h.critMul), armor);
  };
  const weapon = h.weapon;
  const sw = isMelee(weapon) ? c[weapon] : c.ranged[weapon as keyof typeof c.ranged];
  // Đòn kế chỉ bắt đầu ở bước sim đầu tiên sau khi vung + thu xong.
  const cycle = Math.ceil((sw.windupMs + sw.recoverMs) / h.kitAtkSpeed / STEP_MS - 1e-6) * STEP_MS;
  let dmg: number;
  if (isMelee(weapon)) {
    const m = c[weapon];
    // Song Đoản Đao nhiều nhát; Vuốt: nhát thứ `rendEvery` xé thêm một vùng quanh người.
    const hits = (weapon === 'dagger' ? m.hits ?? 1 : 1) + (m.rendEvery ? 1 / m.rendEvery : 0);
    dmg = hit(Math.round(h.atk * m.damageMul * h.basicMul)) * hits;
  } else {
    const r = c.ranged[weapon as keyof typeof c.ranged];
    const shots = (r.count ?? 1) + (r.count ? h.shotAdd : 0);
    dmg = hit(Math.round(h.atk * h.rangedMul * r.damageMul)) * shots;
  }
  return (dmg * 1000) / cycle;
}
