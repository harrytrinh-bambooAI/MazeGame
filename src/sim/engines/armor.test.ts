// S97-19 C2 · Giáp Cỗ Máy lên TINH ANH (US-097G-1/2): bảng 1-3, 1-4, 1-5, 1-13, 2-1, 2-3, 2-5, 2-8, 2-9 + cờ ở `engineOptionsFor` (J2) + bất tử không tích (1-11 / 2-11).
// Đòn gọi thẳng `Engines.damage` (cửa duy nhất của Giáp); tick / time đặt tay, không chạy `step`.
import { buildContent, RAW_CONTENT } from '@/content';
import { Enemy } from '../enemy';
import type { World } from '../world';
import { content, mkWorld } from './testkit';
import { engineOptionsFor } from './lanes';

const CFG = content.combat.engineArmor;
const DEF = [...content.enemies.values()].find((d) => d.role !== 'elite')!;
const FROM = { x: 0, y: 0 };
const withArmor = (seats = 1) => mkWorld({ lanes: [], armor: CFG }, seats);

function elite(w: World, M: number, uid = 900, asRole = false) {
  const def = asRole ? content.enemies.get('golem_thach_anh')! : DEF;
  const e = new Enemy(uid, `s${uid}`, def, 1, { x: 300, y: 300 }, !asRole);
  e.hp = e.maxHp = M;
  e.defense = 0;
  e.freezeUntil = 0;
  w.enemies.push(e);
  return e;
}
const plain = (w: World, M: number, uid = 901) => {
  const e = new Enemy(uid, `s${uid}`, DEF, 1, { x: 320, y: 300 }, false);
  e.hp = e.maxHp = M;
  e.defense = 0;
  e.freezeUntil = 0;
  w.enemies.push(e);
  return e;
};
/** Đổ `total` sát thương cỗ máy thành các đòn `chunk`. */
function flood(w: World, e: Enemy, total: number, chunk = 1000, seat = 0) {
  for (let left = total; left > 0; left -= chunk) w.engines!.damage(w, e, Math.min(chunk, left), seat, FROM);
}
const breaks = (w: World) => w.drainEvents().filter((x) => x.type === 'armorBreak').length;
const capOf = (M: number) => Math.floor(M * CFG.capPctElite);

describe('cờ: engineOptionsFor gắn armor CHỈ khi t4Live (J2)', () => {
  const seats = [{ classId: 'guardian' as const, flags: {} }];
  const mk = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
  it('t4Live=false: không có khoá armor, World.engines.armor = null', () => {
    const o = engineOptionsFor(mk(false), seats)!;
    expect('armor' in o).toBe(false);
    expect(mkWorld(o).engines!.armor).toBeNull();
  });
  it('t4Live=true: armor = combat.engineArmor', () => {
    const c = mk(true);
    const o = engineOptionsFor(c, seats)!;
    expect(o.armor).toBe(c.combat.engineArmor);
    expect(mkWorld(o).engines!.armor).not.toBeNull();
  });
});

describe('1-3 · trần tinh anh = floor(M × 0,10) trong một cửa sổ', () => {
  it.each([1000, 777, 123_457, 5_000_000, 10_000_000])('M = %i', (M) => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 600;
    flood(w, e, 10 * capOf(M), Math.max(1, Math.floor(capOf(M) / 3)));
    expect(M - e.hp).toBe(capOf(M));
  });
  it('1-13 · Golem Thạch Anh (role: elite, không cờ spawn) chịu trần như nhau; quái cùng kiểu không cờ là quái thường', () => {
    const w = withArmor();
    const g = elite(w, 100_000, 910, true);
    expect(g.elite).toBe(false);
    w.tick = 60;
    flood(w, g, 1_000_000, 5000);
    expect(100_000 - g.hp).toBe(10_000);
    const n = plain(w, 100_000);
    flood(w, n, 50_000, 5000);
    expect(100_000 - n.hp).toBe(50_000);
  });
});

describe('1-4 · cửa sổ cố định floor(tick/60), không mang số dư', () => {
  it('10 cửa sổ liên tục tổng 10 × cap; mỗi cửa sổ đúng cap', () => {
    const M = 1_000_000;
    const w = withArmor();
    const e = elite(w, M);
    for (let k = 0; k < 10; k++) {
      const before = e.hp;
      w.tick = 60 * (k + 3) + ((k * 7) % 60);
      flood(w, e, 5 * capOf(M), 20_000);
      expect(before - e.hp, `cửa sổ ${k}`).toBe(capOf(M));
    }
    expect(M - e.hp).toBe(10 * capOf(M));
  });
  it('biên: cap ở tick 59 và cap ở tick 60 đều hợp lệ (2 × cap trong 2 tick); cùng cửa sổ chỉ cap', () => {
    const M = 1_000_000;
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 59;
    flood(w, e, capOf(M), 5000);
    w.tick = 60;
    flood(w, e, capOf(M), 5000);
    expect(M - e.hp).toBe(2 * capOf(M));
    w.tick = 119;
    flood(w, e, 3 * capOf(M), 5000);
    expect(M - e.hp).toBe(2 * capOf(M));
  });
  it('cửa sổ sau không mang số dư của cửa sổ trước (tiêu ít rồi sang cửa sổ mới vẫn chỉ cap)', () => {
    const M = 1_000_000;
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 10;
    flood(w, e, 100, 100);
    w.tick = 70;
    flood(w, e, 3 * capOf(M), 5000);
    expect(M - e.hp).toBe(100 + capOf(M));
  });
});

describe('1-5 · quái thường: không trần, từng số bằng bản không Giáp', () => {
  it('cùng đầu vào, cùng số trừ máu và cùng sự kiện', () => {
    const inputs = [1, 7, 999, 25_000, 400_000];
    const run = (armor: boolean) => {
      const w = armor ? withArmor() : mkWorld({ lanes: [] });
      const e = plain(w, 10_000_000);
      const out: unknown[] = [];
      for (const d of inputs) {
        w.engines!.damage(w, e, d, 0, FROM);
        out.push(e.hp, w.drainEvents().map((x) => JSON.stringify(x)));
      }
      return out;
    };
    expect(run(true)).toEqual(run(false));
  });
});

describe('2-1 · d vs r: trừ đúng min(d, r), thanh += d − r', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  // [r còn lại trong cửa sổ, d]
  it.each([[cap, 1], [cap, cap - 1], [cap, cap], [cap, cap + 1], [1, 1], [1, 2], [1, 50_000], [0, 1], [0, 50_000], [cap / 2, cap / 2 + 3_000], [5, 4]])('r = %i, d = %i', (r, d) => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 120;
    if (cap - r > 0) w.engines!.damage(w, e, cap - r, 0, FROM); // dùng bớt trần để còn đúng r
    const before = e.hp;
    w.engines!.damage(w, e, d, 0, FROM);
    expect(before - e.hp).toBe(Math.min(d, r));
    expect(w.engines!.armor!.barOf(e.uid)).toBe(Math.max(0, d - r));
  });
  it('r = 0: hết trần thì 0 lần gọi hitEnemy, 0 sự kiện enemyHit mới (G4)', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 5;
    w.engines!.damage(w, e, cap, 0, FROM);
    w.drainEvents();
    w.engines!.damage(w, e, 500, 0, FROM);
    expect(w.drainEvents().filter((x) => x.type === 'enemyHit')).toHaveLength(0);
  });
  it('nhiều ghế cộng chung một trần của mục tiêu (G1)', () => {
    const w = withArmor(3);
    const e = elite(w, M);
    w.tick = 30;
    for (let s = 0; s < 3; s++) w.engines!.damage(w, e, cap, s, FROM);
    expect(M - e.hp).toBe(cap);
  });
});

describe('2-3 · vỡ giáp tinh anh khi thanh ≥ 3 × cap', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  it('thiếu 1 đơn vị thì không vỡ; đủ thì đúng 1 sự kiện, thanh về 0, choáng stunMs, không sát thương thêm', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 60;
    w.engines!.damage(w, e, cap + CFG.breakMul * cap - 1, 0, FROM);
    expect(breaks(w)).toBe(0);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(CFG.breakMul * cap - 1);
    const hp = e.hp;
    w.time = 5000;
    w.engines!.damage(w, e, 1, 0, FROM);
    const ev = w.drainEvents();
    expect(ev.filter((x) => x.type === 'armorBreak')).toHaveLength(1);
    expect(ev.filter((x) => x.type === 'enemyStunned')).toEqual([expect.objectContaining({ uid: e.uid, ms: CFG.stunMs })]);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    expect(e.freezeUntil).toBeGreaterThanOrEqual(5000 + CFG.stunMs);
    expect(e.hp).toBe(hp); // vỡ giáp không sát thương
  });
});

describe('2-5 · hồi vỡ giáp tính từ lúc vỡ; trong hồi thanh không tích', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  it('60 giây ngập sát thương: số lần vỡ ≤ ceil(60000 / breakCdMsElite) = 12, cách nhau ≥ breakCdMsElite, tổng choáng ≤ 12 000 ms', () => {
    const w = withArmor();
    const e = elite(w, M);
    const at: number[] = [];
    for (let i = 0; i < 3600; i++) {
      w.tick = i;
      w.time = (i * 1000) / 60;
      w.engines!.damage(w, e, 10 * cap, 0, FROM);
      for (const ev of w.drainEvents()) if (ev.type === 'armorBreak') at.push(w.time);
      e.hp = M; // không để chết: chỉ đo vỡ giáp
    }
    expect(at.length).toBeGreaterThanOrEqual(1);
    expect(at.length).toBeLessThanOrEqual(Math.ceil(60000 / CFG.breakCdMsElite));
    for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeGreaterThanOrEqual(CFG.breakCdMsElite);
    expect(at.length * CFG.stunMs).toBeLessThanOrEqual(12_000);
  });
  it('trong hồi, thanh dư không tăng', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 60;
    w.time = 1000;
    w.engines!.damage(w, e, cap + 3 * cap, 0, FROM);
    expect(breaks(w)).toBe(1);
    w.tick = 120;
    w.time = 1000 + CFG.breakCdMsElite - 1;
    w.engines!.damage(w, e, 5 * cap, 0, FROM);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    expect(breaks(w)).toBe(0);
    w.tick = 180;
    w.time = 1000 + CFG.breakCdMsElite;
    w.engines!.damage(w, e, 5 * cap, 0, FROM);
    expect(breaks(w)).toBe(1);
  });
});

describe('2-8 · mục tiêu chết thì xoá trạng thái (không rò)', () => {
  it('hạ tinh anh: map thanh / trần / hồi không còn uid', () => {
    const w = withArmor();
    const e = elite(w, 1_000_000);
    w.tick = 60;
    w.engines!.damage(w, e, 150_000, 0, FROM);
    expect(w.engines!.armor!.size()).toBe(1);
    e.hp = 1;
    w.tick = 120;
    w.engines!.damage(w, e, 5, 0, FROM);
    expect(e.alive).toBe(false);
    expect(w.engines!.armor!.size()).toBe(0);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
  });
});

describe('2-9 · tất định: cùng chuỗi đòn hai lần, cùng tick vỡ; không rút rng', () => {
  const script = () => {
    const w = withArmor();
    const e = elite(w, 500_000);
    const at: number[] = [];
    for (let i = 0; i < 1800; i++) {
      w.tick = i;
      w.time = (i * 1000) / 60;
      w.engines!.damage(w, e, 3000 + ((i * 37) % 9000), i % 1, FROM);
      for (const ev of w.drainEvents()) if (ev.type === 'armorBreak') at.push(ev.tick);
      e.hp = 500_000;
    }
    return { at, rng: [...w.rng.state] };
  };
  it('hai lần bằng nhau; rng bằng thế giới chưa có đòn nào', () => {
    const a = script();
    expect(script()).toEqual(a);
    expect(a.at.length).toBeGreaterThan(0);
    expect(a.rng).toEqual([...mkWorld({ lanes: [], armor: CFG }).rng.state]);
  });
});

describe('bất tử / khiên chặn: không trần, không tích thanh (AC 1-11, 2-11, J5)', () => {
  const M = 1_000_000;
  const cap = capOf(M);
  it.each([
    ['invulUntil', (_w: World, e: Enemy) => void (e.invulUntil = 1e9)],
    ['biến hình', (_w: World, e: Enemy) => void e.setState('transform', 0, 99999)],
    ['khiên pha lê', (_w: World, e: Enemy) => void (e.ward = 3)],
  ])('%s, còn trần', (_n, setup) => {
    const w = withArmor();
    const e = elite(w, M);
    setup(w, e);
    w.tick = 60;
    const hp = e.hp;
    w.engines!.damage(w, e, 10 * cap, 0, FROM);
    expect(e.hp).toBe(hp);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(0);
    expect(breaks(w)).toBe(0);
  });
  it('bất tử lúc trần đã đầy: không tích thanh; hết bất tử thì chạy bình thường, thanh cũ giữ nguyên', () => {
    const w = withArmor();
    const e = elite(w, M);
    w.tick = 60;
    w.engines!.damage(w, e, cap + 1000, 0, FROM); // thanh = 1000
    e.invulUntil = 1e9;
    w.engines!.damage(w, e, 100 * cap, 0, FROM);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(1000);
    e.invulUntil = 0;
    w.engines!.damage(w, e, 500, 0, FROM);
    expect(w.engines!.armor!.barOf(e.uid)).toBe(1500);
  });
});
