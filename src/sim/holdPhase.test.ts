// US-102 thẻ C4: chuẩn bị, ô vai, ▶, nhịp đợt, thắng, thua, 🔁.
import { describe, expect, it } from 'vitest';
import { HOLD_LAYOUT as L, holdWave } from './holdMap';
import { at, content, mk, run, seats } from './holdTestKit';
import { holdOf } from './mechanisms/hold';
import { emptyFrame, mergeSnap, NetMirror } from './netSnapshot';
import { NO_INPUT } from './types';
import { STEP_MS, type World } from './world';

const ids = content.hold.enemyByRegion['forest']!;
const HOLD_MS = content.hold.readyHoldMs;
const SHIELD = L.zones.shield[0]!;
const SWORD = L.zones.sword[0]!;
const OUT = { tx: 16, ty: 12 };
const put = (w: World, c: { tx: number; ty: number }, seat = 0) => (w.heroes[seat]!.pos = at(c.tx, c.ty));
const step = (w: World, n = 1) => run(w, n * STEP_MS);
const alive = (w: World) => w.enemies.filter((e) => e.alive);
const killAll = (w: World) => {
  for (const e of alive(w)) w.hitEnemy(e, 1e9, e.pos, 0, 0);
};
const tough = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = 1e12));
/** Chạy tới khi hết đợt đang chạy: hạ mọi con ra, đủ các nhóm. */
function clearWave(w: World) {
  const h = holdOf(w);
  for (let i = 0; h.ph === 'wave' || h.ph === 'boss'; i++) {
    killAll(w);
    h.hp = 100;
    run(w, 500);
    expect(i).toBeLessThan(200);
  }
}
function toBoss(w: World) {
  for (let i = 0; i < 3; i++) (holdOf(w).go(w), clearWave(w));
  holdOf(w).go(w);
  step(w);
}
function toPhase(w: World, ph: 'won' | 'lost') {
  const h = holdOf(w);
  if (ph === 'won') {
    toBoss(w);
    clearWave(w);
  } else {
    h.go(w);
    step(w);
    h.hp = 0;
    step(w, 2);
  }
  expect(h.ph).toBe(ph);
}

describe('AC-102-4-1 chuẩn bị', () => {
  it('chưa có quái, không đồng hồ đếm ngược: đứng ngoài ô 2 phút vẫn chuẩn bị', () => {
    const w = mk(1);
    run(w, 120000);
    const h = holdOf(w);
    expect([h.ph, h.wave, h.sent, w.enemies.length, h.size]).toEqual(['prep', 0, 0, 0, 1]);
  });
});

describe('AC-102-4-2, 4-15 được tính', () => {
  it('999 ms không tính, 1000 ms tính và đợt bắt đầu', () => {
    const w = mk(1);
    step(w);
    put(w, SHIELD);
    step(w); // bước đổi chỗ
    run(w, HOLD_MS - STEP_MS);
    expect([holdOf(w).ph, holdOf(w).counted[0]]).toEqual(['prep', false]);
    step(w);
    expect(holdOf(w).ph).toBe('wave');
  });

  it('đi ngang qua, hay đi lại trong ô, không tính; đứng yên mới tính', () => {
    const w = mk(1);
    const h = holdOf(w);
    step(w);
    for (let i = 0; i < 240; i++) {
      w.hero.pos = { x: at(SHIELD.tx, SHIELD.ty).x + (i % 20), y: at(SHIELD.tx, SHIELD.ty).y };
      step(w);
    }
    expect([h.ph, h.counted[0]]).toEqual(['prep', false]);
    run(w, HOLD_MS + 100);
    expect(h.ph).toBe('wave');
  });

  it('đánh tại chỗ vẫn tính; lướt / dịch chuyển đặt lại đồng hồ', () => {
    const w = mk(1);
    step(w);
    put(w, SHIELD);
    run(w, 800);
    w.hero.pos = { x: w.hero.pos.x + 30, y: w.hero.pos.y };
    run(w, 800);
    expect(holdOf(w).ph).toBe('prep');
    run(w, 300, () => ({ mx: 0, my: 0, attack: true, interact: false, skill: null }));
    expect(holdOf(w).ph).toBe('wave');
  });

  it('đội 2: phải đủ cả hai; bé vắng không phải chờ; bé mới vào giữa quãng thì phải chờ', () => {
    const w = mk(2);
    step(w);
    put(w, SHIELD, 0);
    run(w, 1500);
    expect([holdOf(w).ph, ...holdOf(w).counted.slice(0, 2)]).toEqual(['prep', true, false]);
    w.addSeat(seats(1)[0]!);
    put(w, SWORD, 1);
    run(w, 1500);
    expect(holdOf(w).ph).toBe('prep');
    w.removeSeat(2);
    step(w);
    expect(holdOf(w).ph).toBe('wave');
  });

  it('bé ngã trong ô rồi dậy tại chỗ: chưa tính, ô không sáng; bước ra, vào lại mới tính', () => {
    const w = mk(2);
    const h = holdOf(w);
    step(w);
    put(w, SHIELD, 1);
    w.heroes[1]!.hp = 1;
    w.damageHero(1000, w.heroes[1]!.pos, 0, w.heroes[1]!);
    expect(w.heroes[1]!.state).toBe('down');
    w.heroes[1]!.checkpoint = at(SHIELD.tx, SHIELD.ty);
    run(w, 11000);
    expect(w.heroes[1]!.state).not.toBe('down');
    put(w, SHIELD, 1);
    put(w, SWORD, 0);
    run(w, 2000);
    expect([h.ph, h.counted[1]]).toEqual(['prep', false]);
    put(w, OUT, 1);
    step(w);
    put(w, SHIELD, 1);
    run(w, HOLD_MS + 100);
    expect(h.ph).toBe('wave');
  });

  it('đứng sẵn trong ô từ đợt trước không được tính: phải bước ra, vào lại', () => {
    const w = mk(1);
    const h = holdOf(w);
    step(w);
    put(w, SHIELD);
    run(w, 1100);
    expect(h.ph).toBe('wave');
    tough(w);
    clearWave(w);
    run(w, 3000);
    expect([h.ph, h.wave, h.counted[0]]).toEqual(['prep', 1, false]);
    put(w, OUT);
    step(w);
    put(w, SHIELD);
    run(w, 1100);
    expect(h.ph).toBe('wave');
  });

  it('▶ luôn dùng được, kể cả chưa bé nào được tính và đội trưởng đang ngã', () => {
    const w = mk(2);
    step(w);
    w.heroes[0]!.hp = 1;
    w.damageHero(1000, w.heroes[0]!.pos, 0, w.heroes[0]!);
    expect(holdOf(w).go(w)).toBe(true);
    expect(holdOf(w).ph).toBe('wave');
    expect(holdOf(w).go(w)).toBe(false);
  });
});

describe('AC-102-4-3 ô vai chỉ là chỗ đứng', () => {
  it('được tính mới sáng; không đổi chỉ số, không khoá chiêu, nhiều bé một ô được', () => {
    const w = mk(3);
    const h = holdOf(w);
    step(w);
    const before = w.heroes.map((x) => [x.atk, x.def, x.maxHp]);
    put(w, SHIELD, 0);
    put(w, SHIELD, 1);
    put(w, OUT, 2);
    run(w, 1100);
    expect(h.counted).toEqual([true, true, false]);
    expect(w.heroes.map((x) => [x.atk, x.def, x.maxHp])).toEqual(before);
    put(w, OUT, 0);
    step(w);
    expect(h.counted).toEqual([false, true, false]);
  });
});

describe('AC-102-4-6, 4-8, 4-16 nhịp đợt', () => {
  it('nhóm k ra ở t0 + nhịp·k khi sân còn quái; đợt chỉ xong khi ra đủ và không còn con sống', () => {
    for (const n of [1, 3]) {
      const w = mk(n);
      const h = holdOf(w);
      tough(w);
      h.go(w);
      const t0 = w.time;
      const groups = holdWave(content, 'forest', n, 0);
      for (let k = 0; k < groups.length; k++) {
        // Nhóm đầu ra ngay lúc bắt đầu; các nhóm sau không ra sớm.
        if (k) {
          run(w, t0 + content.hold.groupIntervalMs * k - w.time - 2 * STEP_MS);
          expect(h.sent, `${n} bé nhóm ${k}`).toBe(k);
          run(w, 4 * STEP_MS);
        }
        expect(h.sent).toBe(k + 1);
        expect(alive(w).map((e) => e.def.id)).toEqual(groups.slice(0, k + 1).flat());
        expect(h.ph).toBe('wave');
      }
      killAll(w);
      step(w);
      expect([h.ph, h.wave]).toEqual(['prep', 1]);
    }
  });

  it('3 đợt đúng thứ tự bảng rồi boss nhỏ từ đường quái; máu cổng giữ nguyên giữa các đợt (AC-102-3-4)', () => {
    const w = mk(2);
    const h = holdOf(w);
    tough(w);
    for (let wave = 0; wave < 3; wave++) {
      expect([h.ph, h.wave]).toEqual(['prep', wave]);
      const seen: string[] = [];
      const old = new Set(w.enemies.map((e) => e.uid));
      h.go(w);
      for (let i = 0; h.ph === 'wave'; i++) {
        for (const e of alive(w)) if (!old.has(e.uid)) (old.add(e.uid), seen.push(e.def.id));
        killAll(w);
        run(w, 500);
        expect(i).toBeLessThan(200);
      }
      expect(seen).toEqual(holdWave(content, 'forest', 2, wave).flat());
      if (wave === 0) h.hp = 63;
      expect(h.hp).toBe(63);
    }
    expect([h.ph, h.wave]).toEqual(['prep', 3]);
    h.go(w);
    step(w);
    expect(h.ph).toBe('boss');
    expect(alive(w)).toHaveLength(1);
    const boss = alive(w)[0]!;
    expect([boss.elite, boss.def.id, Math.floor(boss.pos.x / 64)]).toEqual([true, ids[0], 1]);
    expect(h.hp).toBe(63);
  });

  it('cỡ đợt chốt lúc bắt đầu; bé rời hẳn thì đợt sau tính theo số còn lại', () => {
    const w = mk(3, { opts: { partyEase: true } });
    const h = holdOf(w);
    tough(w);
    step(w);
    expect(h.size).toBe(3);
    h.go(w);
    step(w);
    w.retireSeat(2);
    step(w);
    expect(h.size).toBe(3);
    clearWave(w);
    step(w);
    expect(h.size).toBe(2);
    h.go(w);
    step(w);
    expect(alive(w).map((e) => e.def.id)).toEqual(holdWave(content, 'forest', 2, 1)[0]);
  });
});

describe('AC-102-5-1..5-3 thắng, thua', () => {
  it('boss ngã, cổng còn sáng → thắng', () => {
    const w = mk(1);
    tough(w);
    toPhase(w, 'won');
    expect(holdOf(w).hp).toBeGreaterThan(0);
  });

  it('cổng về 0 → thua, quái dừng', () => {
    const w = mk(1);
    tough(w);
    toPhase(w, 'lost');
    const pos = alive(w).map((e) => ({ ...e.pos }));
    expect(pos.length).toBeGreaterThan(0);
    run(w, 5000);
    expect(alive(w).map((e) => ({ ...e.pos }))).toEqual(pos);
  });

  it('boss ngã và cổng về 0 cùng một nhịp → thắng', () => {
    const w = mk(1);
    tough(w);
    toBoss(w);
    holdOf(w).hp = 0;
    killAll(w);
    step(w);
    expect(holdOf(w).ph).toBe('won');
  });

  it('đợt thường: quái cuối ngã và cổng về 0 cùng nhịp → thua', () => {
    const w = mk(1);
    tough(w);
    holdOf(w).go(w);
    run(w, 9000);
    holdOf(w).hp = 0;
    killAll(w);
    step(w);
    expect(holdOf(w).ph).toBe('lost');
  });
});

describe('AC-102-5-10 sau khi có kết quả', () => {
  it.each(['won', 'lost'] as const)('%s: đạn đang bay bị xoá, bé không mất máu, cổng không đổi, không sinh quái', (ph) => {
    const w = mk(1);
    const h = holdOf(w);
    tough(w);
    if (ph === 'won') toBoss(w);
    else (h.go(w), run(w, 9000));
    w.hero.iframesUntil = 0;
    const src = w.enemies.find((e) => e.alive)!;
    w.fireProjectile(src, { x: 1, y: 0 });
    w.projectiles[0]!.pos = { x: w.hero.pos.x - 20, y: w.hero.pos.y };
    const hp = w.hero.hp;
    if (ph === 'won') killAll(w);
    else h.hp = 0;
    const gate = h.hp;
    const n = w.enemies.length;
    step(w);
    expect(h.ph).toBe(ph);
    run(w, 20000);
    w.damageHero(120, { x: 0, y: 0 }, 0, w.hero);
    expect([w.projectiles.length, w.hero.hp, h.hp, w.enemies.length]).toEqual([0, hp, gate, n]);
  });
});

describe('AC-102-5-4, 5-11 🔁 thử lại', () => {
  it('chỉ dùng được ở màn thua', () => {
    const w = mk(1);
    expect(holdOf(w).retry(w)).toBe(false);
    tough(w);
    toPhase(w, 'won');
    expect(holdOf(w).retry(w)).toBe(false);
  });

  it('cổng 100, đợt 1 chuẩn bị, bé đầy máu và mana, hồi chiêu 0, ở chỗ vào; quái, đạn, vùng cũ mất', () => {
    const w = mk(3);
    const h = holdOf(w);
    tough(w);
    toPhase(w, 'lost');
    const entry = w.heroes.map((x) => ({ ...x.checkpoint }));
    for (const x of w.heroes) Object.assign(x, { hp: 1, mana: 0, cooldownUntil: { K: 1e9 }, pos: at(3, 3) });
    w.heroes[1]!.setState('down', w.time);
    w.fireProjectile(alive(w)[0]!, { x: 1, y: 0 });
    w.addRoot(at(5, 3).x, at(5, 3).y, 100, 60000, 500);
    expect(h.retry(w)).toBe(true);
    expect([h.ph, h.hp, h.wave, h.sent, h.round]).toEqual(['prep', 100, 0, 0, 2]);
    expect(h.slots.every((s) => s === 0)).toBe(true);
    expect([alive(w).length, w.projectiles.length, w.heroShots.length, w.beasts.length, w.roots.length]).toEqual([0, 0, 0, 0, 0]);
    w.heroes.forEach((x, i) => {
      expect([x.hp, x.mana, x.cooldownUntil, x.state]).toEqual([x.maxHp, x.maxMana, {}, 'idle']);
      expect(x.pos).toEqual(entry[i]);
    });
    run(w, 5000);
    expect([h.ph, h.hp, alive(w).length]).toEqual(['prep', 100, 0]);
  });

  it('10 lần liền: máy khách không còn quái ma; 3 bé đủ quái gói tin < 16.384 byte', () => {
    const w = mk(3, { level: 45 });
    const h = holdOf(w);
    const guest = mk(3, { level: 45 });
    const mirror = new NetMirror(guest);
    let frame = emptyFrame();
    const max = { delta: 0, full: 0 };
    const send = (snap: object) => {
      frame = mergeSnap(frame, JSON.parse(JSON.stringify(snap)));
      mirror.apply(frame, null, 0, frame.t);
      guest.netRefresh();
    };
    const sync = () => {
      const d = w.netSnapshot();
      max.delta = Math.max(max.delta, JSON.stringify(d).length);
      max.full = Math.max(max.full, JSON.stringify(w.netFull()).length);
      send(d);
    };
    send(w.netFull());
    const tick = (ms: number) => {
      for (let t = 0; t < ms; t += 50) (run(w, 50), sync());
    };
    const ids_ = (x: World) => x.enemies.filter((e) => e.alive).map((e) => e.uid).sort((a, b) => a - b);
    tough(w);
    let most = 0;
    for (let round = 0; round < 10; round++) {
      // Đủ ba đợt, đợt 3 (đông nhất) để sống cả; mỗi lượt quái đã hạ còn nằm trong danh sách.
      for (let wave = 0; wave < 3; wave++) {
        h.go(w);
        const last = content.hold.groupIntervalMs * (content.hold.groupsPerWave[wave]! - 1);
        for (let t = 0; t < last + 2000; t += 5000) (tick(5000), (h.hp = 100));
        h.hp = 100;
        tough(w);
        most = Math.max(most, alive(w).length);
        if (wave < 2) (killAll(w), tick(200), expect(h.ph).toBe('prep'));
      }
      expect(ids_(guest)).toEqual(ids_(w));
      h.hp = 0;
      tick(200);
      expect(h.ph).toBe('lost');
      expect(h.retry(w)).toBe(true);
      tick(200);
      expect([ids_(guest), ids_(w)], `lượt ${round}`).toEqual([[], []]);
      expect([holdOf(guest).ph, holdOf(guest).hp, holdOf(guest).round]).toEqual(['prep', 100, round + 2]);
    }
    process.stdout.write(`\n[gói tin] 3 bé, cùng lúc tối đa ${most} quái · delta lớn nhất ${max.delta} B · ảnh đầy đủ lớn nhất ${max.full} B · quái còn trong danh sách ${w.enemies.length}\n`);
    expect(most).toBe(content.hold.waves['3']![2]!.reduce((a, b) => a + b));
    expect(Math.max(max.delta, max.full)).toBeLessThan(16384);
  });
});

describe('tất định', () => {
  it('cả ván hai lần cùng hạt giống cho cùng trạng thái', () => {
    const play = () => {
      const w = mk(2, { seed: 'van' });
      const h = holdOf(w);
      const log: unknown[] = [];
      for (let i = 0; i < 12000 && h.ph !== 'lost' && h.ph !== 'won'; i++) {
        if (h.ph === 'prep') h.go(w);
        w.step([{ mx: 0, my: 0, attack: true, interact: false, skill: null }, NO_INPUT]);
        w.drainEvents();
        if (i % 600 === 0) log.push([h.ph, h.wave, h.hp, w.enemies.map((e) => [e.uid, e.pos, e.hp]), w.heroes.map((x) => [x.pos, x.hp])]);
      }
      return JSON.stringify([log, h.ph, h.hp]);
    };
    expect(play()).toBe(play());
  });
});
