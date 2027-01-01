// Probe R3 mục 10: đếm vật bổ trợ rơi mỗi màn chiến dịch (bot), ván boss không có ⭐/🔄.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from '@/sim/bot';
import { resolveLevel } from '@/sim/resolveLevel';
import { BUFF_IDS, buffPool } from '@/sim/buffs';
import { World } from '@/sim/world';

const content = getContent();
const stats = () => {
  const b = baseStats(content.classes.get('guardian')!, content.progression, 20);
  return { ...b, hp: b.hp * 3, atk: b.atk * 2, def: b.def * 2 };
};
const LV = ['MQ01-01', 'MQ01-02', 'MQ01-03'];
describe('R3-10', () => {
  it('đếm rơi 3 màn × 3 hạt giống', () => {
    const rows: string[] = [];
    for (const q of LV) {
      for (const seed of ['a', 'b', 'c']) {
        const r = resolveLevel(content, `gen:forest:r3${seed}|s=${q}`, 20);
        const w = new World(r.level, content, { seed: 's' + seed, heroStats: stats(), buffDrops: true, foeRespawn: true });
        const bot = new Bot(w);
        let kills = 0, drops = 0, taken = 0, exit = false;
        const kinds: Record<string, number> = {};
        let t = 0;
        for (; t < 60 * 60 * 6 && !exit; t++) {
          w.step(bot.input());
          for (const e of w.drainEvents()) {
            if (e.type === 'enemyDefeated' && !/:r\d*/.test(e.spawnId)) kills++;
            if (e.type === 'buffDrop') { drops++; kinds[e.kind] = (kinds[e.kind] ?? 0) + 1; }
            if (e.type === 'buffTaken') taken++;
            if (e.type === 'exitReached') exit = true;
          }
        }
        rows.push(`R3ROW ${q} seed=${seed} ticks=${t} exit=${exit} kills=${kills} drops=${drops} taken=${taken} rate=${kills ? (drops / kills).toFixed(3) : 'n/a'} kinds=${JSON.stringify(kinds)}`);
      }
    }
    console.log(rows.join('\n'));
  });
  it('ván boss: pool không có invincible/cdReset; 400 lần hạ quái ở màn boss', () => {
    expect(buffPool(true)).not.toContain('invincible');
    expect(buffPool(true)).not.toContain('cdReset');
    expect(buffPool(false).length).toBe(BUFF_IDS.length);
    const r = resolveLevel(content, 'boss:forest', 20);
    const w = new World(r.level, content, { seed: 'bb', heroStats: stats(), buffDrops: true });
    const kinds = new Set<string>();
    for (let i = 0; i < 400; i++) { (w as unknown as { maybeDropBuff(e: unknown): void }).maybeDropBuff({ spawnId: `e${i}`, pos: { x: 100, y: 100 } }); }
    for (const d of w.buffDrops) kinds.add(d.kind);
    console.log('R3BOSS boss?=' + !!w.boss + ' drops=' + w.buffDrops.length + ' kinds=' + [...kinds].join(','));
    expect(kinds.has('invincible')).toBe(false);
    expect(kinds.has('cdReset')).toBe(false);
  });
});
