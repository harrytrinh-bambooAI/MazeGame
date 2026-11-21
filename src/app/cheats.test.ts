// Chế độ kiểm thử: đọc lệnh cheat → cheat.apply đổi vàng/cấp/chỉ số/đồ/vật phẩm/cờ; chỉ số cộng thêm vào characterStats.
import { CHEAT_CODES, parseCheat, type CheatAction } from '@/app/cheats';
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { characterStats } from '@/domain/items/equipment';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();

async function setup() {
  // allowDev: false — cheat không phụ thuộc bản dev (bật bằng mã trong Cài đặt).
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: false });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'ranger', gender: 'male' });
  await svc.openCharacter(c.id);
  const char = () => svc.view(c.id)!.character;
  const run = async (line: string) => {
    const out: string[] = [];
    for (const a of parseCheat(content, line, char().classId, char().level)) {
      if (a.kind !== 'domain') {
        out.push(a.kind);
        continue;
      }
      const r = await svc.dispatch<{ done: string[] }>({ type: 'cheat.apply', charId: c.id, requestId: newRequestId(), ops: a.ops });
      if (!r.ok) throw new Error(r.error.message);
      out.push(...r.value.done);
    }
    return out;
  };
  return { svc, char, run, view: () => svc.view(c.id)! };
}

describe('cheat', () => {
  it('vàng cộng/đặt, EXP, cấp (giữ mở khóa), đánh dấu "cheated"', async () => {
    const { char, run } = await setup();
    await run('vang 5000');
    expect(char().gold).toBe(5000);
    await run('vang =123');
    expect(char().gold).toBe(123);
    await run('cap 25');
    expect(char().level).toBe(25);
    await run('cap +1');
    expect(char().level).toBe(26);
    await run('cap 10');
    expect(char().level).toBe(10);
    expect(char().flags['cheated']).toBe(true);
  });

  it('chỉ số cộng thêm vào characterStats; bochiso xóa', async () => {
    const { char, run, view } = await setup();
    const before = characterStats(content, char(), view().items);
    await run('tancong 50');
    await run('mau =200');
    const after = characterStats(content, char(), view().items);
    expect(after.atk - before.atk).toBe(50);
    expect(after.hp - before.hp).toBe(200);
    await run('bochiso');
    expect(characterStats(content, char(), view().items).atk).toBe(before.atk);
  });

  it('triệu hồi đồ theo tên không dấu + cấp + độ hiếm + số lượng; đồ xịn đủ bộ; vật phẩm theo tên', async () => {
    const { run, view } = await setup();
    const t = [...content.itemTemplates.values()].find((x) => x.slot === 'helmet' && !x.questOnly)!;
    const top = content.rarities[content.rarities.length - 1]!;
    await run(`do ${t.name.normalize('NFD').replace(/[̀-ͯ]/g, '')} ${t.minLevel} ${top.name} 2`);
    const items = [...view().items.values()].filter((i) => i.templateId === t.id && i.rarity === top.id);
    expect(items.length).toBe(2);
    const n0 = view().items.size;
    await run('doxin');
    expect(view().items.size).toBeGreaterThan(n0 + 3);
    await run('trang 7');
    expect(view().stacks.get('page:skill')?.qty).toBe(7);
    const potion = [...content.consumables.values()][0]!;
    await run(`vatpham ${potion.id} 4`);
    expect(view().stacks.get(`use:${potion.id}`)?.qty).toBeGreaterThanOrEqual(4);
    await run('manh 3');
    expect(view().stacks.get('mat:moss_shard')?.qty).toBe(3);
  });

  it('tiến trình: xong nhiệm vụ, cờ, mở mọi vùng', async () => {
    const { char, run } = await setup();
    await run('xong MQ01-01 mq01-02');
    expect(char().flags['story:MQ01-01']).toBe(true);
    expect(char().flags['story:MQ01-02']).toBe(true);
    await run('co workshop_unlocked');
    expect(char().flags['workshop_unlocked']).toBe(true);
    await run('boco workshop_unlocked');
    expect(char().flags['workshop_unlocked']).toBeUndefined();
    await run('movung');
    expect(char().unlockedRegions).toContain('sun_moon_castle');
  });

  it('lệnh trong mê cung, mã nhanh, lệnh lạ', () => {
    const p = (l: string): CheatAction[] => parseCheat(content, l, 'guardian', 10);
    expect(p('battu')[0]).toEqual({ kind: 'maze', op: 'god', arg: undefined });
    expect(p('giet boss')[0]).toEqual({ kind: 'maze', op: 'kill', arg: 'boss' });
    expect(p('nhanh 3')[0]).toEqual({ kind: 'maze', op: 'speed', arg: 3 });
    expect(p('SIEUNHAN').length).toBe(CHEAT_CODES['SIEUNHAN']!.line.length);
    expect(p('abcxyz')[0]!.kind).toBe('error');
    expect(p('giup')[0]!.kind).toBe('help');
  });
});
