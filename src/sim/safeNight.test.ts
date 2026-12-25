import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { DAY_NIGHT } from './vision';
import { World } from './world';

const content = getContent();
const heroStats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const mk = (rows: string[], regionId = 'forest') => new World(parseAsciiLevel('t', regionId, 1, rows), content, { seed: 's', heroStats });
const run = (w: World, n: number): SimEvent[] => {
  const out: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(NO_INPUT);
    out.push(...w.drainEvents());
  }
  return out;
};
const toPad = (w: World, tx: number) => {
  w.hero.pos = { x: tx * TILE + TILE / 2, y: 1 * TILE + TILE / 2 };
  w.hero.prev = { ...w.hero.pos };
};

describe('dấu an toàn: hồi phục đúng 1 lần', () => {
  const rows = ['##############', '#P....S.....X#', '##############'];

  it('đầy máu thì chưa tiêu dấu; hết máu → hồi 1 lần rồi chuyển "đã dùng"', () => {
    const w = mk(rows);
    expect(run(w, 3).filter((e) => e.type === 'safeEntered' && e.healed)).toHaveLength(0);
    expect(w.usedSafes.size).toBe(0);
    w.hero.hp = 10;
    toPad(w, 6);
    const ev = run(w, 2).filter((e) => e.type === 'safeEntered');
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ healed: true });
    expect(w.hero.hp).toBe(w.hero.maxHp);
    expect(w.usedSafes.has('safe2')).toBe(true);
  });

  it('vào lại dấu đã dùng: không hồi nữa nhưng vẫn lưu checkpoint', () => {
    const w = mk(rows);
    w.hero.hp = 10;
    toPad(w, 6);
    run(w, 2);
    toPad(w, 3);
    run(w, 2); // rời dấu
    w.hero.hp = 10;
    toPad(w, 6);
    const ev = run(w, 2).filter((e) => e.type === 'safeEntered');
    expect(ev[0]).toMatchObject({ healed: false });
    expect(w.hero.hp).toBe(10);
    expect(w.hero.checkpoint.x).toBe(6 * TILE + TILE / 2);
  });

  it('trạng thái "đã dùng" sống qua lưu/tải; mê cung mới thì dấu mới', () => {
    const a = mk(rows);
    a.hero.hp = 10;
    toPad(a, 6);
    run(a, 2);
    const snap = JSON.parse(JSON.stringify(a.snapshot()));
    const b = mk(rows);
    b.restore(snap);
    expect(b.usedSafes.has('safe2')).toBe(true);
    expect(mk(rows).usedSafes.size).toBe(0);
  });

  it('làng: dấu luôn hồi, không bị tiêu', () => {
    const w = mk(rows, 'village');
    w.hero.hp = 10;
    toPad(w, 6);
    run(w, 2);
    expect(w.hero.hp).toBe(w.hero.maxHp);
    expect(w.usedSafes.size).toBe(0);
  });
});

describe('ngày/đêm và tầm nhìn', () => {
  const rows = ['#' + '#'.repeat(24), '#P' + '.'.repeat(5) + 'B' + '.'.repeat(17) + '#', '#' + '#'.repeat(24)];
  const at = (t: number) => {
    const w = mk(rows);
    w.time = t;
    run(w, 3);
    return w;
  };

  it('bán kính nhìn giảm đều (không tăng) suốt đầu đêm, rồi tăng đều khi sáng', () => {
    const w = mk(rows);
    let prev = Infinity;
    for (let t = DAY_NIGHT.dayMs; t <= DAY_NIGHT.dayMs + DAY_NIGHT.transitionMs + 2000; t += 1000) {
      w.time = t;
      run(w, 1);
      expect(w.visionRadius).toBeLessThanOrEqual(prev);
      prev = w.visionRadius;
    }
    expect(prev).toBe(DAY_NIGHT.nightRadius);
    const start = DAY_NIGHT.dayMs + DAY_NIGHT.nightMs;
    for (let t = start; t <= start + DAY_NIGHT.transitionMs + 2000; t += 1000) {
      w.time = t;
      run(w, 1);
      expect(w.visionRadius).toBeGreaterThanOrEqual(prev);
      prev = w.visionRadius;
    }
    expect(prev).toBe(DAY_NIGHT.dayRadius);
  });

  it('bước đổi bán kính mỗi giây ≤ 0,5 ô (không giật)', () => {
    const w = mk(rows);
    let prev = DAY_NIGHT.dayRadius as number;
    for (let t = DAY_NIGHT.dayMs; t <= DAY_NIGHT.dayMs + DAY_NIGHT.transitionMs; t += 1000) {
      w.time = t;
      run(w, 1);
      expect(prev - w.visionRadius).toBeLessThanOrEqual(0.5);
      prev = w.visionRadius;
    }
  });

  it('ô thấy được ban ngày nhiều hơn ban đêm; đúng theo bán kính', () => {
    const day = at(60_000);
    const night = at(DAY_NIGHT.dayMs + 200_000);
    const seen = (w: World) => Array.from(w.vision.visible.slice(25, 50)).filter(Boolean).length;
    expect(seen(day)).toBeGreaterThan(seen(night));
    expect(w2(night)).toBeLessThanOrEqual(DAY_NIGHT.nightRadius + 1.5);
  });

  function w2(w: World) {
    // ô xa nhất thấy được cách hero bao nhiêu ô
    const hx = Math.floor(w.hero.pos.x / TILE);
    let far = 0;
    for (let x = 0; x < 25; x++) if (w.vision.visible[25 + x]) far = Math.max(far, Math.abs(x - hx));
    return far;
  }

  it('quái ngoài vùng sáng đêm bị ẩn khỏi tầm nhìn (ngày thì thấy)', () => {
    const day = at(60_000);
    const e = day.enemies[0]!;
    expect(day.vision.isVisible(e.pos.x, e.pos.y)).toBe(true);
    const night = at(DAY_NIGHT.dayMs + 200_000);
    expect(night.visionRadius).toBe(DAY_NIGHT.nightRadius);
    const n = night.enemies[0]!;
    expect(night.vision.isVisible(n.pos.x, n.pos.y)).toBe(false);
  });
});

// BUG? SAFE-01 (§21.1) / AC-M4X-06-2: sim chưa có vùng bảo vệ quanh điểm an toàn — world.ts chỉ dùng `safes` cho hồi phục
// và vùng sáng, quái vẫn đánh trúng bé đứng trên dấu và bé vẫn đánh ra quái ngoài. Gỡ `.fails` khi Dev thêm ranh giới.
// BUG-A-08 / PD-469 (Mason 14/12): chặn đòn của bé trong dấu làm đổi 2 golden ĐÓNG BĂNG (forest-gen-guardian-script-turtle,
// forest-gen-ranger-script-weak-death) → giữ hành vi cũ ở 0.4.0. Ca cuối cho thấy phương án thay AC "quái không vào được
// vùng an toàn" cũng CHƯA đúng với sim hiện tại (sói rêu bước vào ô dấu).
describe('Lô 1 · ranh giới vùng bảo vệ (SAFE-01)', () => {
  const rows = ['##############', '#P....S.....X#', '##############'];
  const stand = (w: World, tx: number) => {
    w.hero.pos = { x: tx * TILE + TILE / 2, y: 1 * TILE + TILE / 2 };
    w.hero.prev = { ...w.hero.pos };
  };

  it.fails('TC-VIL-04-2: quái đứng ngoài không đánh trúng bé đứng trong điểm an toàn (BUG? chưa có ranh giới)', () => {
    const w = mk(rows);
    stand(w, 6);
    w.spawnEnemy('moss_wolf', 7, 1);
    w.spawnEnemy('leaf_beetle', 9, 1);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 60 * 8; i++) {
      stand(w, 6);
      w.step(NO_INPUT);
      ev.push(...w.drainEvents());
    }
    expect(ev.filter((e) => e.type === 'heroHurt')).toEqual([]);
  });

  it.fails('TC-VIL-04-2: bé đứng trong điểm an toàn không đánh xuyên ra quái bên ngoài (BUG? chưa có ranh giới)', () => {
    const w = mk(rows);
    stand(w, 6);
    w.spawnEnemy('moss_wolf', 7, 1);
    const ev: SimEvent[] = [];
    for (let i = 0; i < 60 * 4; i++) {
      stand(w, 6);
      w.step({ ...NO_INPUT, mx: i % 2 ? 0 : 1, attack: true });
      ev.push(...w.drainEvents());
    }
    expect(ev.filter((e) => e.type === 'enemyHit')).toEqual([]);
  });

  it.fails('PD-469 phương án thay AC: quái không vào được ô dấu an toàn (BUG? sói rêu vẫn bước vào ô dấu)', () => {
    const w = mk(rows);
    stand(w, 6);
    w.spawnEnemy('moss_wolf', 9, 1);
    let inside = 0;
    for (let i = 0; i < 60 * 8; i++) {
      stand(w, 6);
      w.step(NO_INPUT);
      w.drainEvents();
      const e = w.enemies[0]!;
      if (Math.floor(e.pos.x / TILE) === 6 && Math.floor(e.pos.y / TILE) === 1) inside++;
    }
    expect(inside).toBe(0);
  });
});
