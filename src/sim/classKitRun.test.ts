// Lượt chạy KIT-SK (Docs/qa/CLASS-KIT-TC.md §4, June K-251227-117): mỗi chiêu mốc 1 ca — mở đúng cấp, ra chiêu, hiệu ứng khớp classKit.json và dòng TC.
// Không đụng golden: World dựng riêng, cờ classKit bật. Đặt KITRUN_OUT=<tệp.jsonl> để ghi bằng chứng từng chiêu.
import { appendFileSync, readFileSync } from 'node:fs';
import { getContent, type ClassId } from '@/content';
// K-251231-587: bản sắc nghề (combat.classIdentity) tắt trong test cơ chế chiêu để kỳ vọng sát thương không đổi; bản sắc có test riêng ở classIdentity.test.ts.
import { kitCombat, kitPool, kitSkillsFor, kitSkillsOf, kitSlotFlag, kitUnlocked, kitVault, type KitSkill } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { bossArena } from './bossArenas';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const NO = { ...NO_INPUT };
const TILE = 64;
const W = 25;
const H = 13;
const ROWS = Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : y === 2 && x >= 14 && x < 22 ? 'W' : '.')).join('') + '#'));
const TC = readFileSync(new URL('../../Docs/qa/CLASS-KIT-TC.md', import.meta.url), 'utf8').split('\n');
const OUT = process.env['KITRUN_OUT'];

type Ev = Record<string, any>;
interface Chk {
  n: string;
  ok: boolean;
  d: string;
}

function mk(cls: ClassId, level: number) {
  const stats = characterStats(content, { classId: cls, level, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'run', heroStats: { ...stats, mana: 9999, hp: 99999 }, classKit: true, heroKit: { ...kitCombat(content, cls, level)!, atkSpeed: 1, projSpeedMul: 1, dmgMul: 1, dmgTakenMul: 1 } });
  w.hero.weapon = content.classes.get(cls)!.starterWeapon as typeof w.hero.weapon; // chiêu mốc chỉ tung với đúng vũ khí của bộ
  w.hero.mana = 9999;
  w.hero.critRate = 0;
  w.step(NO);
  w.drainEvents();
  w.hero.mana = 9999;
  w.hero.critRate = 0;
  w.hero.hp = w.hero.maxHp;
  // Quái đứng im, máu khổng lồ, giáp 0 (đo hệ số sạch), tạm đỗ xa.
  w.enemies.forEach((e, i) => {
    e.hp = 1e9;
    e.defense = 0;
    e.cooldownUntil = 1e9;
    e.freezeUntil = 1e9;
    e.pos = { x: w.hero.pos.x + 1100, y: w.hero.pos.y + (i - 4) * 36 };
  });
  return w;
}
function setup(cls: ClassId, sk: KitSkill) {
  const w = mk(cls, sk.level);
  const loaded = kitSkillsFor(content, cls, sk.level, { [kitSlotFlag(1, sk.id)]: true }).K!;
  w.hero.skills = { K: loaded };
  w.hero.setFacing(1, 0);
  return w;
}
const place = (w: World, i: number, dx: number, dy: number) => {
  const e = w.enemies[i]!;
  e.pos = { x: w.hero.pos.x + dx, y: w.hero.pos.y + dy };
  return e;
};
/** Ra chiêu K rồi chạy `ms`; `each` gọi sau mỗi bước. Trả mọi sự kiện. */
function castRun(w: World, ms: number, each?: (evs: Ev[]) => void) {
  w.drainEvents();
  const all: Ev[] = [];
  w.step({ ...NO, skill: 'K' });
  let evs = w.drainEvents() as Ev[];
  all.push(...evs);
  each?.(evs);
  for (let t = 0; t < ms; t += STEP_MS) {
    w.step(NO);
    evs = w.drainEvents() as Ev[];
    all.push(...evs);
    each?.(evs);
  }
  return all;
}
const run = (w: World, ms: number) => {
  const all: Ev[] = [];
  for (let t = 0; t < ms; t += STEP_MS) {
    w.step(NO);
    all.push(...(w.drainEvents() as Ev[]));
  }
  return all;
};
const hitsOn = (evs: Ev[], uid: number) => evs.filter((e) => e.type === 'enemyHit' && e.uid === uid);

function tcRow(id: string): string {
  const row = TC.find((l) => l.startsWith('| KIT-SK-') && l.includes('`' + id + '`'));
  if (!row) throw new Error('Không thấy dòng TC của ' + id);
  return row;
}
const tcNo = (id: string) => /\| (KIT-SK-\d+) \|/.exec(tcRow(id))![1]!;
const num = (v: unknown, d = 0) => (typeof v === 'number' ? v : d);

function check(cls: ClassId, sk: KitSkill): Chk[] {
  const R: Chk[] = [];
  const chk = (n: string, ok: boolean, d: string) => R.push({ n, ok, d });
  const p = sk.params as Record<string, number | string>;
  const L = sk.level;
  const row = tcRow(sk.id);

  // 0. Khớp dòng TC với dữ liệu
  const mana = /Mana −(\d+)/.exec(row);
  const cd = /hồi chiêu gốc ([\d.]+) s → thật (\d+) ms/.exec(row);
  chk('TC↔JSON mana', !!mana && Number(mana[1]) === sk.manaCost, `TC ${mana?.[1]} · JSON ${sk.manaCost}`);
  chk('TC↔JSON hồi chiêu', !!cd && Number(cd[1]) * 1000 === sk.cooldownMs, `TC ${cd?.[1]} s · JSON ${sk.cooldownMs} ms`);
  const mulTc = /×([\d.]+) 🗡/.exec(row);
  const mulJson = sk.behavior === 'shield' || sk.behavior === 'shield_slam' ? (num(p['damageMul']) || num(p['counterMul']) || null) : num(p['damageMul']) || null;
  chk('TC↔JSON hệ số ×🗡', (mulTc ? Number(mulTc[1]) : null) === mulJson, `TC ${mulTc?.[1] ?? '-'} · JSON ${mulJson ?? '-'}`);
  const radTc = /vùng (\d+) px/.exec(row);
  const radJson = sk.behavior === 'power_shot' ? num(p['aoeRadius']) : num(p['radius']);
  if (radTc) chk('TC↔JSON bán kính', Number(radTc[1]) === radJson, `TC ${radTc[1]} px · JSON ${radJson}`);
  const stunTc = /choáng ([\d.]+) s/.exec(row);
  const stunJson = num(p['stunMs']);
  chk('TC↔JSON choáng', (stunTc ? Number(stunTc[1]) * 1000 : 0) === stunJson, `TC ${stunTc ? stunTc[1] + ' s' : 'không'} · JSON ${stunJson} ms`);

  // 1. Mở đúng cấp
  chk('mở: kitUnlocked', !kitUnlocked(sk, L - 1) && kitUnlocked(sk, L), `cấp ${L - 1} khoá, cấp ${L} mở`);
  chk('mở: kitPool', !kitPool(content, cls, L - 1).some((s) => s.id === sk.id) && kitPool(content, cls, L).some((s) => s.id === sk.id), `pool cấp ${L - 1}/${L}`);
  const vault = (lv: number) => kitVault(content, cls, lv).flatMap((l) => l.skills).find((x) => x.skill.id === sk.id);
  chk('mở: kho Sách (data-locked)', vault(L - 1)?.unlocked === false && vault(L)?.unlocked === true, `kitVault unlocked cấp ${L - 1}=${vault(L - 1)?.unlocked} · cấp ${L}=${vault(L)?.unlocked}`);
  const slot1 = (lv: number) => kitSkillsFor(content, cls, lv, { [kitSlotFlag(1, sk.id)]: true }).K?.id;
  chk('mở: đặt vào ô 1 (phím K)', slot1(L) === sk.id && slot1(L - 1) !== sk.id, `cấp ${L}: K=${slot1(L)} · cấp ${L - 1}: K=${slot1(L - 1)}`);

  // 2. Ra chiêu: mana, hồi chiêu, không lỗi
  const w = setup(cls, sk);
  const h = w.hero;
  const atk = h.atk;
  const ranged = h.atk * h.rangedMul;
  const cdReal = Math.round(sk.cooldownMs * h.cdMul);
  const cdPct = Math.round((1 - h.cdMul) * 100);
  const cdTc = /thật (\d+) ms \(bậc 1, giảm nghề (\d+)%\)/.exec(row);
  chk('TC↔sim hồi chiêu thật', !!cdTc && Number(cdTc[1]) === cdReal && Number(cdTc[2]) === cdPct, `TC ${cdTc?.[1]} ms (${cdTc?.[2]}%) · sim ${cdReal} ms (${cdPct}%)`);
  const mana0 = h.mana;
  // Chuẩn bị theo hành vi (đặt quái) trước khi ra chiêu
  const B = sk.behavior;
  const spawnR = 14;
  let ctx: Record<string, any> = {};
  if (B === 'slam' || B === 'shield_slam') {
    const r = num(p['radius']);
    ctx = { A: place(w, 0, r * 0.5, 0), Bq: place(w, 1, r + spawnR + 60, 0) };
  } else if (B === 'dash') {
    ctx = { A: place(w, 0, 96, 0), Bq: place(w, 1, 160, 0), C: place(w, 2, 120, 300) };
  } else if (B === 'ice_wall') {
    ctx = { A: place(w, 0, 2 * TILE, 0), Bq: place(w, 1, 2 * TILE, 300) };
  } else if (B === 'slow_zone') {
    const c = num(p['aheadTiles'], 2.5) * TILE;
    const r = num(p['radius'], 96);
    ctx = { A: place(w, 0, c + r * 0.4, 0), Bq: place(w, 1, c + r + spawnR + 60, 0), c, r };
  } else if (B === 'rain') {
    const c = num(p['aheadTiles'], 4) * TILE;
    const r = num(p['radius'], 100);
    ctx = { A: place(w, 0, c, 0), Bq: place(w, 1, c + r + spawnR + 60, 0), c, r };
  } else if (B === 'power_shot') {
    const ar = num(p['aoeRadius']);
    if (num(p['count'], 1) > 1) {
      const a = (15 * Math.PI) / 180;
      ctx = { A: place(w, 0, 200, 0), D: place(w, 1, 250 * Math.cos(a), 250 * Math.sin(a)), E: place(w, 2, 250 * Math.cos(a), -250 * Math.sin(a)), fan: true };
      // A gần nhất nên là mục tiêu ngắm; hai mũi lệch bắn vào D và E
    } else ctx = { A: place(w, 0, 200, 0), Bq: ar > 0 ? place(w, 1, 200, ar * 0.6) : null, C: place(w, 2, 200 + ar + 80, 0) };
  } else if (B === 'bounce_shot') {
    ctx = { cl: [place(w, 0, 200, 0), place(w, 1, 260, 80), place(w, 2, 260, -80), place(w, 3, 330, 0), place(w, 4, 170, 110), place(w, 5, 170, -110)] };
  }
  const t0 = w.time;
  let snap: any = null;
  let shieldSnap: any = null;
  let barSnap: any = null;
  let zoneSnap: any = null;
  let strikeSnap: any = null;
  let rootSnap: any = null;
  let healBefore = 0;
  if (B === 'shield' && num(p['healTeamPct']) > 0) {
    h.hp = Math.round(h.maxHp * 0.5);
    healBefore = h.hp;
  }
  const t1 = t0;
  const evs = castRun(w, sk.castMs + 3000 + num(p['waves']) * num(p['intervalMs']) + (B === 'root_zone' ? 0 : 0), () => {
    if (B === 'power_shot' || B === 'bounce_shot') {
      if (!snap && w.heroShots.length > 0) snap = w.heroShots.map((s) => ({ damage: s.damage, pierceLeft: s.pierceLeft, stunMs: s.stunMs, aoeRadius: s.aoeRadius, aoeDamage: s.aoeDamage, bounceLeft: s.bounceLeft, bounceDamage: s.bounceDamage, vx: s.vel.x, vy: s.vel.y }));
    }
    if ((B === 'shield' || B === 'shield_slam') && !shieldSnap && h.starShieldUntil > w.time) shieldSnap = { until: h.starShieldUntil, at: w.time, arc: h.starShieldArcDeg, cm: h.starCounterMul, cr: h.starCounterRange };
    if ((B === 'anchor_shield' || B === 'ice_wall') && !barSnap && w.barriers.length) barSnap = { ...w.barriers[0]!, at: w.time };
    if (B === 'slow_zone' && !zoneSnap && w.slowZones.length) zoneSnap = { ...w.slowZones[0]!, at: w.time };
    if (B === 'rain' && !strikeSnap && w.strikes.length) strikeSnap = { list: w.strikes.map((s) => ({ ...s })), at: w.time };
    if (B === 'root_zone' && !rootSnap && w.roots.length) rootSnap = { ...w.roots[0]!, at: w.time };
  });
  void t1;
  // Mana / hồi chiêu đo ngay lúc ra chiêu: lấy từ mana đã trừ (bỏ hồi mana nền) và cooldownUntil
  const castEv = evs.find((e) => e.type === 'skillCast');
  chk('ra chiêu: sự kiện skillCast', !!castEv && castEv.skillId === sk.id && castEv.behavior === B, `skillCast ${castEv?.skillId}/${castEv?.behavior}`);
  // Hồi mana nền ~0.05/bước nên đo trên mana tối đa: so sánh với cột mana tức thời bằng thế giới thứ hai (không có hồi, chặn tại bước 1)
  const w2 = setup(cls, sk);
  w2.hero.mana = 5000;
  w2.step({ ...NO, skill: 'K' });
  const spent = 5000 - w2.hero.mana;
  chk('ra chiêu: mana trừ đúng', Math.abs(spent - sk.manaCost) < 0.3, `trừ ${spent.toFixed(2)} (JSON ${sk.manaCost}; trừ cả hồi nền 1 bước)`);
  const cdLeft = w2.hero.cooldownUntil['K']! - w2.time;
  chk('ra chiêu: hồi chiêu thật', cdLeft === cdReal, `${cdLeft} ms (kỳ vọng ${cdReal})`);
  for (let i = 0; i < 40; i++) w2.step(NO);
  w2.drainEvents();
  w2.step({ ...NO, skill: 'K' });
  chk('ra chiêu: bấm lại khi hồi → skillFail cooldown', (w2.drainEvents() as Ev[]).some((e) => e.type === 'skillFail' && e.reason === 'cooldown'), 'bấm lần 2 bị chặn');
  void mana0;

  const A = ctx['A'] as any;
  const Bq = ctx['Bq'] as any;
  const inRatio = (dmg: number, base: number, lo = 0.87, hi = 1.13) => dmg >= base * lo - 1 && dmg <= base * hi + 1;

  switch (B) {
    case 'shield':
    case 'shield_slam': {
      chk('khiên: dựng', !!shieldSnap, 'h.starShieldUntil > now sau cast');
      if (shieldSnap) {
        const dur = num(p['durationMs']);
        const expectUntil = t0 + STEP_MS + sk.castMs + dur;
        chk('khiên: thời lượng', Math.abs(shieldSnap.until - expectUntil) <= 60, `${Math.round(shieldSnap.until - (t0 + sk.castMs))} ms (JSON ${dur})`);
        chk('khiên: cung', shieldSnap.arc === num(p['frontArcDeg'], 170), `${shieldSnap.arc}° (JSON ${p['frontArcDeg']})`);
        chk('khiên: bắn trả', shieldSnap.cm === num(p['counterMul']) && (num(p['counterMul']) === 0 || shieldSnap.cr === num(p['counterRangeTiles'], 7)), `×${shieldSnap.cm} tầm ${shieldSnap.cr}`);
      }
      // Chức năng: đòn từ trước / từ sau
      const w3 = setup(cls, sk);
      w3.step({ ...NO, skill: 'K' });
      for (let t = 0; t < sk.castMs + 100; t += STEP_MS) w3.step(NO);
      w3.drainEvents();
      const hp0 = w3.hero.hp;
      const shotsBefore = w3.heroShots.length;
      w3.damageHero(30, { x: w3.hero.pos.x + 200, y: w3.hero.pos.y }, 0, w3.hero);
      const e1 = w3.drainEvents() as Ev[];
      chk('khiên: chặn đòn phía trước', e1.some((e) => e.type === 'heroBlock') && w3.hero.hp === hp0, `hp ${hp0}→${w3.hero.hp}`);
      if (num(p['counterMul']) > 0) {
        const sh = w3.heroShots[w3.heroShots.length - 1];
        const expect = Math.round(w3.hero.atk * w3.hero.rangedMul * num(p['counterMul']));
        chk('khiên: bắn trả ×' + p['counterMul'], w3.heroShots.length === shotsBefore + 1 && !!sh && Math.abs(sh.damage - expect) <= 1, `đạn trả sát thương ${sh?.damage} (kỳ vọng ${expect}) tầm ${p['counterRangeTiles']} ô`);
      } else chk('khiên: không bắn trả', w3.heroShots.length === shotsBefore, `đạn mới ${w3.heroShots.length - shotsBefore}`);
      w3.hero.lastCounterAt = -1e9;
      w3.damageHero(30, { x: w3.hero.pos.x - 200, y: w3.hero.pos.y }, 0, w3.hero);
      const e2 = w3.drainEvents() as Ev[];
      const blockedBack = e2.some((e) => e.type === 'heroBlock');
      chk('khiên: phía sau ' + (num(p['frontArcDeg'], 170) >= 360 ? '(360°) cũng chặn' : '(170°) không chặn'), blockedBack === (num(p['frontArcDeg'], 170) >= 360), `heroBlock=${blockedBack}`);
      // Hết hạn
      run(w3, num(p['durationMs']) + 100);
      const hp1 = w3.hero.hp;
      w3.hero.iframesUntil = 0;
      w3.damageHero(30, { x: w3.hero.pos.x + 200, y: w3.hero.pos.y }, 0, w3.hero);
      chk('khiên: hết hạn thì nhận đòn', w3.hero.hp < hp1, `hp ${hp1}→${w3.hero.hp}`);
      if (B === 'shield') {
        const team = num(p['healTeamPct']);
        const healEv = evs.filter((e) => e.type === 'heroHeal');
        if (team > 0) {
          const gained = healEv[0]?.amount;
          const expect = Math.min(h.maxHp - healBefore, Math.max(1, Math.round(h.maxHp * team)));
          chk('Hộ Thần: hồi ' + team * 100 + '% máu tối đa cả đội', gained === expect, `heroHeal đầu +${gained} (kỳ vọng ${expect} = ${team * 100}% của ${h.maxHp}; máu cuối ${h.hp} gồm cả hồi nền 1%/s)`);
        } else chk('khiên: không hồi máu', healEv.length === 0, `heroHeal ${healEv.length}`);
      }
      if (B === 'shield_slam') {
        const hs = hitsOn(evs, A.uid);
        chk('nện: sát thương ×' + p['damageMul'], hs.length === 1 && inRatio(hs[0].damage, atk * num(p['damageMul'])), `${hs[0]?.damage} (atk ${atk.toFixed(1)} × ${p['damageMul']} = ${(atk * num(p['damageMul'])).toFixed(1)}), ${hs.length} đòn`);
        chk('nện: ngoài vùng ' + p['radius'] + ' px không trúng', hitsOn(evs, Bq.uid).length === 0, `quái ở r+${spawnR + 60}: ${hitsOn(evs, Bq.uid).length} đòn`);
        chk('nện: không choáng (stunMs 0)', !evs.some((e) => e.type === 'enemyStunned'), 'không enemyStunned');
      }
      break;
    }
    case 'slam': {
      const hs = hitsOn(evs, A.uid);
      chk('nện: sát thương ×' + p['damageMul'], hs.length === 1 && inRatio(hs[0].damage, atk * num(p['damageMul'])), `${hs[0]?.damage} (kỳ vọng ~${(atk * num(p['damageMul'])).toFixed(1)}), ${hs.length} đòn`);
      chk('nện: ngoài vùng ' + p['radius'] + ' px không trúng', hitsOn(evs, Bq.uid).length === 0, `${hitsOn(evs, Bq.uid).length} đòn`);
      const st = evs.filter((e) => e.type === 'enemyStunned' && e.uid === A.uid);
      const want = num(p['stunMs']);
      chk('nện: choáng ' + want + ' ms', want > 0 ? st.length === 1 && st[0].ms === want : st.length === 0, `enemyStunned ${st.map((s) => s.ms).join(',') || 'không'} (JSON ${want})`);
      break;
    }
    case 'dash': {
      const moved = h.pos.x - (w.hero.pos.x - (h.pos.x - 224));
      void moved;
      const dx = h.pos.x - 3.5 * TILE;
      chk('lao: quãng ' + p['tiles'] + ' ô', Math.abs(dx - num(p['tiles']) * TILE) <= 8, `${dx.toFixed(1)} px (kỳ vọng ${num(p['tiles']) * TILE})`);
      for (const [nm, q] of [['A', A], ['B', Bq]] as const) {
        const hs = hitsOn(evs, q.uid);
        chk('lao: quái ' + nm + ' trên đường trúng ×' + p['damageMul'], hs.length === 1 && inRatio(hs[0].damage, atk * num(p['damageMul'])), `${hs[0]?.damage} (kỳ vọng ~${(atk * num(p['damageMul'])).toFixed(1)}), ${hs.length} đòn`);
      }
      chk('lao: quái ngoài đường không trúng', hitsOn(evs, ctx['C'].uid).length === 0, `${hitsOn(evs, ctx['C'].uid).length} đòn`);
      // Boss
      const a = bossArena('mist_swamp', 30)!;
      const stats = characterStats(content, { classId: cls, level: L, equipment: {}, flags: {}, classKit: true }, new Map());
      const wb = new World(a.level, content, { seed: 'boss', heroStats: { ...stats, hp: 99999, mana: 9999 }, classKit: true, heroKit: { ...kitCombat(content, cls, L)!, atkSpeed: 1, projSpeedMul: 1, dmgMul: 1, dmgTakenMul: 1 } });
      wb.hero.weapon = content.classes.get(cls)!.starterWeapon as typeof wb.hero.weapon; // chiêu mốc chỉ tung với đúng vũ khí của bộ
      const b = wb.boss!;
      b.set('idle', 0);
      wb.hero.pos = { x: b.pos.x - 2 * TILE, y: b.pos.y };
      wb.hero.setFacing(1, 0);
      wb.hero.critRate = 0;
      wb.hero.skills = { K: kitSkillsFor(content, cls, L, { [kitSlotFlag(1, sk.id)]: true }).K! };
      const hp = b.hp;
      wb.drainEvents();
      const be = castRun(wb, 1000);
      const bh = be.filter((e) => e.type === 'bossHit');
      chk('lao: trúng boss 1 lần', b.hp < hp && bh.length === 1, `boss ${hp}→${b.hp}, bossHit ${bh.length}`);
      break;
    }
    case 'anchor_shield':
    case 'ice_wall': {
      const bar = barSnap;
      chk('tường/khiên: dựng', !!bar, 'barriers có phần tử');
      if (bar) {
        const len = Math.hypot(bar.b.x - bar.a.x, bar.b.y - bar.a.y);
        const cx = (bar.a.x + bar.b.x) / 2 - 3.5 * TILE;
        chk('rộng ' + p['widthTiles'] + ' ô', Math.abs(len - num(p['widthTiles']) * TILE) <= 10, `${len.toFixed(1)} px (kỳ vọng ${(num(p['widthTiles']) * TILE).toFixed(1)})`);
        chk('cách ' + p['aheadTiles'] + ' ô trước mặt', Math.abs(cx - num(p['aheadTiles']) * TILE) <= 10, `${cx.toFixed(1)} px (kỳ vọng ${num(p['aheadTiles']) * TILE})`);
        chk('thời lượng ' + p['durationMs'] + ' ms', Math.abs(bar.until - bar.at - num(p['durationMs'])) <= 450, `còn ${(bar.until - bar.at).toFixed(0)} ms sau khi dựng (JSON ${p['durationMs']}, trừ ≤1 nhịp)`);
        if (B === 'anchor_shield') chk('Khiên Neo: chặn đòn (không chặn đi)', bar.blocksHits && !bar.blocksMove, `blocksHits=${bar.blocksHits} blocksMove=${bar.blocksMove}`);
        else chk('Tường: chặn quái đi (không chặn đòn)', bar.blocksMove && !bar.blocksHits, `blocksMove=${bar.blocksMove} blocksHits=${bar.blocksHits}`);
      }
      if (B === 'anchor_shield') {
        const w3 = setup(cls, sk);
        w3.step({ ...NO, skill: 'K' });
        for (let t = 0; t < sk.castMs + 100; t += STEP_MS) w3.step(NO);
        w3.drainEvents();
        const hp0 = w3.hero.hp;
        w3.damageHero(30, { x: w3.hero.pos.x + 300, y: w3.hero.pos.y }, 0, w3.hero);
        const e1 = w3.drainEvents() as Ev[];
        chk('Khiên Neo: đòn từ phía khiên bị chặn', e1.some((e) => e.type === 'barrierBlock') && w3.hero.hp === hp0, `hp ${hp0}→${w3.hero.hp}`);
        w3.damageHero(30, { x: w3.hero.pos.x - 300, y: w3.hero.pos.y }, 0, w3.hero);
        chk('Khiên Neo: đòn từ phía sau vẫn trúng', w3.hero.hp < hp0, `hp ${hp0}→${w3.hero.hp}`);
        run(w3, num(p['durationMs']) + 100);
        chk('Khiên Neo: hết hạn gỡ', w3.barriers.length === 0, `barriers ${w3.barriers.length}`);
      } else {
        const hs = hitsOn(evs, A.uid);
        if (num(p['damageMul']) > 0) chk('Tường Băng: đòn một lần ×' + p['damageMul'] + ' lên quái trên tường', hs.length === 1 && inRatio(hs[0].damage, atk * num(p['damageMul'])), `${hs[0]?.damage} (kỳ vọng ~${(atk * num(p['damageMul'])).toFixed(1)}), ${hs.length} đòn`);
        else chk('Tường Đá: KHÔNG gây sát thương', hs.length === 0, `${hs.length} đòn`);
        chk('quái ngoài tường không trúng', hitsOn(evs, Bq.uid).length === 0, `${hitsOn(evs, Bq.uid).length} đòn`);
        // Chặn quái: so với đối chứng không tường
        const walk = (withWall: boolean) => {
          const wa = setup(cls, sk);
          const q = wa.enemies[0]!;
          q.pos = { x: wa.hero.pos.x + 330, y: wa.hero.pos.y };
          q.freezeUntil = 0;
          q.aggro = true;
          q.cooldownUntil = 1e9;
          if (withWall) wa.step({ ...NO, skill: 'K' });
          run(wa, 3000);
          return { x: q.pos.x - wa.hero.pos.x, hp: wa.hero.hp };
        };
        const ctl = walk(false);
        const wl = walk(true);
        if (ctl.x < 2 * TILE) chk('Tường chặn quái đi qua (đối chứng)', wl.x >= 2 * TILE, `không tường: quái tới x+${ctl.x.toFixed(0)}; có tường: x+${wl.x.toFixed(0)} (tường ở x+${2 * TILE})`);
        else chk('Tường chặn quái đi qua (đối chứng)', true, `đối chứng quái không đuổi (x+${ctl.x.toFixed(0)}) — chỉ kiểm cờ blocksMove`);
      }
      break;
    }
    case 'power_shot': {
      chk('bắn: có đạn', !!snap && (snap as any[]).length === Math.max(1, num(p['count'], 1)), `${(snap as any)?.length ?? 0} đạn (JSON count ${num(p['count'], 1)})`);
      const s0 = (snap as any[] | null)?.[0];
      if (s0) {
        const expDmg = Math.round(ranged * num(p['damageMul']));
        chk('đạn: sát thương ×' + p['damageMul'], (snap as any[]).every((s) => Math.abs(s.damage - expDmg) <= 1), `${(snap as any[]).map((s) => s.damage).join('/')} (kỳ vọng ${expDmg})`);
        const wantPierce = cls === 'ranger' && !(num(p['aoeRadius']) > 0) ? 99 : num(p['pierce']);
        chk('đạn: xuyên ' + (wantPierce ? 'mọi quái' : 'không'), (snap as any[]).every((s) => s.pierceLeft === wantPierce), `pierceLeft ${s0.pierceLeft} (kỳ vọng ${wantPierce})`);
        chk('đạn: choáng ' + num(p['stunMs']) + ' ms', s0.stunMs === num(p['stunMs']), `stunMs ${s0.stunMs}`);
        if (num(p['aoeRadius']) > 0) chk('đạn: nổ vùng ' + p['aoeRadius'] + ' px ×' + p['aoeMul'], s0.aoeRadius === num(p['aoeRadius']) && Math.abs(s0.aoeDamage - Math.round(expDmg * num(p['aoeMul']))) <= 1, `${s0.aoeRadius} px, dmg ${s0.aoeDamage}`);
        if (num(p['count'], 1) > 1) {
          const ang = (snap as any[]).map((s) => (Math.atan2(s.vy, s.vx) * 180) / Math.PI).sort((x, y) => x - y);
          chk('quạt ' + p['spreadDeg'] + '°', Math.abs(ang[1]! - ang[0]! - num(p['spreadDeg'])) < 0.6 && Math.abs(ang[2]! - ang[1]! - num(p['spreadDeg'])) < 0.6, `góc ${ang.map((a) => a.toFixed(1)).join('/')}`);
        }
      }
      const base = ranged * num(p['damageMul']);
      if (ctx['fan']) {
        for (const [nm, q] of [['giữa', A], ['trái', ctx['D']], ['phải', ctx['E']]] as const) {
          const hs = hitsOn(evs, q.uid);
          chk('mũi ' + nm + ' trúng ×' + p['damageMul'], hs.length === 1 && inRatio(hs[0].damage, base), `${hs[0]?.damage} (kỳ vọng ~${base.toFixed(1)}), ${hs.length} đòn`);
        }
      } else {
        const hs = hitsOn(evs, A.uid);
        chk('quái đầu trúng ×' + p['damageMul'], hs.length === 1 && inRatio(hs[0].damage, base), `${hs[0]?.damage} (kỳ vọng ~${base.toFixed(1)}), ${hs.length} đòn`);
        const st = evs.filter((e) => e.type === 'enemyStunned' && e.uid === A.uid);
        chk('quái đầu choáng ' + num(p['stunMs']) + ' ms', num(p['stunMs']) > 0 ? st.length >= 1 && st[0].ms === num(p['stunMs']) : st.length === 0, `enemyStunned ${st.map((s) => s.ms).join(',') || 'không'}`);
        const ar = num(p['aoeRadius']);
        if (ar > 0) {
          const hb = hitsOn(evs, Bq.uid);
          const bb = base * num(p['aoeMul']);
          chk('nổ vùng: quái cạnh trúng ×' + num(p['damageMul']) * num(p['aoeMul']), hb.length === 1 && inRatio(hb[0].damage, bb), `${hb[0]?.damage} (kỳ vọng ~${bb.toFixed(1)}), ${hb.length} đòn`);
        }
        const wantC = cls === 'ranger' && !(ar > 0);
        const hc = hitsOn(evs, ctx['C'].uid);
        chk('quái sau: ' + (wantC ? 'bị xuyên trúng' : 'không trúng (đạn không xuyên)'), wantC ? hc.length === 1 : hc.length === 0, `${hc.length} đòn`);
      }
      break;
    }
    case 'bounce_shot': {
      const s0 = (snap as any[] | null)?.[0];
      const base = ranged * num(p['damageMul']);
      chk('đạn: nảy ' + p['bounces'] + ' lần', !!s0 && s0.bounceLeft === num(p['bounces']) && Math.abs(s0.bounceDamage - Math.round(base * num(p['bounceMul']))) <= 1, `bounceLeft ${s0?.bounceLeft}, bounceDamage ${s0?.bounceDamage}`);
      const order = evs.filter((e) => e.type === 'enemyHit').map((e) => e);
      const uids = order.map((e) => e.uid);
      chk('tổng đòn = 1 + ' + p['bounces'], order.length === 1 + num(p['bounces']) && new Set(uids).size === order.length, `${order.length} đòn lên ${new Set(uids).size} quái`);
      chk('đòn đầu ×' + p['damageMul'], order.length > 0 && inRatio(order[0].damage, base), `${order[0]?.damage} (kỳ vọng ~${base.toFixed(1)})`);
      const rest = order.slice(1);
      chk('đòn nảy ×' + p['bounceMul'] + ' mỗi lần', rest.length === num(p['bounces']) && rest.every((e) => inRatio(e.damage, base * num(p['bounceMul']))), `${rest.map((e) => e.damage).join('/')} (kỳ vọng ~${(base * num(p['bounceMul'])).toFixed(1)})`);
      chk('sự kiện skillBounce ' + p['bounces'], evs.filter((e) => e.type === 'skillBounce').length === num(p['bounces']), `${evs.filter((e) => e.type === 'skillBounce').length}`);
      break;
    }
    case 'slow_zone': {
      chk('vùng: dựng', !!zoneSnap, 'slowZones có phần tử');
      if (zoneSnap) {
        chk('vùng: bán kính ' + p['radius'], zoneSnap.r === num(p['radius']), `${zoneSnap.r}`);
        chk('vùng: hệ số chậm ' + p['slowMul'], zoneSnap.mul === num(p['slowMul']), `${zoneSnap.mul}`);
        chk('vùng: tồn tại ' + p['durationMs'] + ' ms', Math.abs(zoneSnap.until - zoneSnap.at - num(p['durationMs'])) <= 40, `${(zoneSnap.until - zoneSnap.at).toFixed(0)} ms`);
        chk('vùng: cách ' + p['aheadTiles'] + ' ô', Math.abs(zoneSnap.x - 3.5 * TILE - num(p['aheadTiles']) * TILE) <= 2, `tâm x+${(zoneSnap.x - 3.5 * TILE).toFixed(0)} (kỳ vọng ${num(p['aheadTiles']) * TILE})`);
      }
      const base = atk * num(p['damageMul']);
      const hs = hitsOn(evs, A.uid);
      chk('đặt vùng: đòn một lần ×' + p['damageMul'], hs.length === 1 && inRatio(hs[0].damage, base), `${hs[0]?.damage} (kỳ vọng ~${base.toFixed(1)}), ${hs.length} đòn`);
      chk('quái ngoài vùng không trúng', hitsOn(evs, Bq.uid).length === 0, `${hitsOn(evs, Bq.uid).length} đòn`);
      const st = evs.filter((e) => e.type === 'enemyStunned' && e.uid === A.uid);
      chk('choáng ' + num(p['stunMs']) + ' ms', num(p['stunMs']) > 0 ? st.length === 1 && st[0].ms === num(p['stunMs']) : st.length === 0, `enemyStunned ${st.map((s) => s.ms).join(',') || 'không'}`);
      // Chậm: đo lúc còn hiệu lực, rồi hết hạn
      const w3 = setup(cls, sk);
      w3.step({ ...NO, skill: 'K' });
      for (let t = 0; t < sk.castMs + 100; t += STEP_MS) w3.step(NO);
      const inside = { x: w3.hero.pos.x + num(p['aheadTiles']) * TILE, y: w3.hero.pos.y };
      const outside = { x: inside.x + num(p['radius']) + 40, y: inside.y };
      chk('chậm: quái trong vùng ×' + p['slowMul'] + ', ngoài vùng ×1', w3.slowAt(inside) === num(p['slowMul']) && w3.slowAt(outside) === 1, `trong ${w3.slowAt(inside)} · ngoài ${w3.slowAt(outside)}`);
      run(w3, num(p['durationMs']) + 100);
      chk('vùng: hết hạn gỡ', w3.slowAt(inside) === 1, `sau ${p['durationMs']} ms: ${w3.slowAt(inside)}`);
      break;
    }
    case 'rain': {
      const waves = num(p['waves']);
      chk('mưa: ' + waves + ' đợt', !!strikeSnap && strikeSnap.list.length === waves, `${strikeSnap?.list.length ?? 0} đợt xếp lịch`);
      if (strikeSnap) {
        const ats = strikeSnap.list.map((s: any) => s.at).sort((a: number, b: number) => a - b);
        const gapsOk = ats.every((a: number, i: number) => i === 0 || Math.abs(a - ats[i - 1] - num(p['intervalMs'])) < 1);
        chk('mưa: cách nhau ' + p['intervalMs'] + ' ms', gapsOk, `khoảng ${ats.slice(1).map((a: number, i: number) => (a - ats[i]).toFixed(0)).join('/') || '-'}`);
        chk('mưa: vùng ' + p['radius'] + ' px', strikeSnap.list.every((s: any) => s.r === num(p['radius'])), `r ${strikeSnap.list[0].r}`);
      }
      const base = atk * num(p['damageMul']);
      const hs = hitsOn(evs, A.uid);
      chk('mưa: quái trong vùng trúng ' + waves + ' lần ×' + p['damageMul'], hs.length === waves && hs.every((e) => inRatio(e.damage, base)), `${hs.map((e) => e.damage).join('/')} (kỳ vọng ~${base.toFixed(1)} × ${waves})`);
      chk('mưa: quái ngoài vùng không trúng', hitsOn(evs, Bq.uid).length === 0, `${hitsOn(evs, Bq.uid).length} đòn`);
      chk('mưa: sự kiện strike ' + waves, evs.filter((e) => e.type === 'strike').length === waves, `${evs.filter((e) => e.type === 'strike').length}`);
      break;
    }
    case 'root_zone': {
      chk('bẫy: dựng', !!rootSnap, 'roots có phần tử');
      if (rootSnap) {
        chk('bẫy: bán kính ' + p['radius'] + ' px, tồn tại ' + p['durationMs'] + ' ms', rootSnap.r === num(p['radius']) && Math.abs(rootSnap.until - rootSnap.at - num(p['durationMs'])) <= 40, `r ${rootSnap.r}, ${(rootSnap.until - rootSnap.at).toFixed(0)} ms`);
        chk('bẫy: cách ' + p['aheadTiles'] + ' ô', Math.abs(rootSnap.x - 3.5 * TILE - num(p['aheadTiles']) * TILE) <= 2, `x+${(rootSnap.x - 3.5 * TILE).toFixed(0)}`);
        chk('bẫy: trói ' + p['rootMs'] + ' ms', rootSnap.ms === num(p['rootMs']), `${rootSnap.ms}`);
      }
      // Có quái chạm
      const w3 = setup(cls, sk);
      const q = w3.enemies[0]!;
      q.pos = { x: w3.hero.pos.x + num(p['aheadTiles']) * TILE, y: w3.hero.pos.y };
      const e3 = castRun(w3, 800);
      const hs = hitsOn(e3, q.uid);
      const st = e3.filter((e) => e.type === 'enemyStunned' && e.uid === q.uid);
      chk('bẫy: quái chạm bị trói ' + p['rootMs'] + ' ms', st.length === 1 && st[0].ms === num(p['rootMs']), `enemyStunned ${st.map((s) => s.ms).join(',') || 'không'}`);
      chk('bẫy: gây ×' + p['damageMul'] + ' một lần', hs.length === 1 && inRatio(hs[0].damage, atk * num(p['damageMul'])), `${hs[0]?.damage} (kỳ vọng ~${(atk * num(p['damageMul'])).toFixed(1)})`);
      chk('bẫy: mất sau khi bắt', w3.roots.length === 0 && e3.some((e) => e.type === 'rootOff' && e.hit === true), `roots ${w3.roots.length}`);
      // Không quái: hết hạn
      const w4 = setup(cls, sk);
      const e4 = castRun(w4, num(p['durationMs']) + 700);
      chk('bẫy: không quái thì hết hạn gỡ', w4.roots.length === 0 && e4.some((e) => e.type === 'rootOff' && e.hit === false), `roots ${w4.roots.length}`);
      break;
    }
    default:
      chk('hành vi chưa có ca kiểm: ' + B, false, 'chưa có kiểm');
  }
  return R;
}

const ids: [ClassId, KitSkill][] = (['guardian', 'mage', 'ranger'] as const).flatMap((c) => kitSkillsOf(content, c).map((s) => [c, s] as [ClassId, KitSkill]));

describe('KIT-SK: 35 chiêu mốc (June R1)', () => {
  it('có đủ 35 chiêu', () => {
    expect(ids.length).toBe(35);
  });
  ids.forEach(([cls, sk]) => {
    it(`${tcNo(sk.id)} ${sk.id} · ${sk.name}`, () => {
      const R = check(cls, sk);
      const fails = R.filter((r) => !r.ok);
      if (OUT) appendFileSync(OUT, JSON.stringify({ tc: tcNo(sk.id), id: sk.id, name: sk.name, checks: R }) + '\n');
      expect(fails, fails.map((f) => `${f.n}: ${f.d}`).join(' | ')).toEqual([]);
    });
  });
});
