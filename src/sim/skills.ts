// Kỹ năng chủ động của anh hùng (SkillRegistry). Kỹ năng mới = dữ liệu skills.json + (nếu cơ chế mới) 1 hành vi ở đây.
import type { SkillDef } from '@/content';
import type { World } from './world';

export interface SkillBehavior {
  /** Gọi khi hết thời gian vung/nạp (castMs) — tạo hiệu lực. */
  release(w: World, skill: SkillDef): void;
}

const registry = new Map<string, SkillBehavior>();
export function registerSkill(key: string, b: SkillBehavior) {
  registry.set(key, b);
}
export function getSkill(key: string): SkillBehavior {
  const b = registry.get(key);
  if (!b) throw new Error(`Hành vi kỹ năng chưa đăng ký: ${key}`);
  return b;
}

const num = (s: SkillDef, k: string, d = 0) => (typeof s.params[k] === 'number' ? (s.params[k] as number) : d);

/** Khiên Sao · Nhập môn: chặn mọi đòn phía trước trong thời gian ngắn (chưa phản công). */
registerSkill('shield', {
  release(w, s) {
    const h = w.hero;
    h.starShieldUntil = w.time + num(s, 'durationMs', 2000);
    h.starShieldArcDeg = num(s, 'frontArcDeg', 170);
    w.emit({ type: 'shieldOn', untilMs: h.starShieldUntil });
  },
});

/** Bắn mạnh một viên (Tên Xuyên Lá nhập môn, Tia Lửa): nhắm hỗ trợ, có thể xuyên/nổ vùng. */
registerSkill('power_shot', {
  release(w, s) {
    const dir = w.aimRanged(num(s, 'rangeTiles', 7));
    w.fireHeroShot(dir, {
      speed: num(s, 'projectileSpeed', 500),
      rangeTiles: num(s, 'rangeTiles', 7),
      radius: num(s, 'radius', 9),
      damageMul: num(s, 'damageMul', 2),
      fx: String(s.params['fx'] ?? 'arrow'),
      pierce: num(s, 'pierce', 0),
      aoeRadius: num(s, 'aoeRadius', 0),
      aoeMul: num(s, 'aoeMul', 0),
    });
  },
});
