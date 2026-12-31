// Lệnh chế độ kiểm thử (cheat): đổi vàng / EXP / cấp / chỉ số / vật phẩm / đồ / cờ tiến trình của nhân vật.
// Chỉ gọi từ bảng cheat khi người dùng đã bật "Chế độ kiểm thử" trong Cài đặt (nhập mã). Mọi lượt ghi vào sổ với loại "CHEAT"
// và đặt cờ `cheated` cho nhân vật (minh bạch khi xem dữ liệu chơi thử).
import type { RarityId, StatId } from '@/content';
import { CLASS_KIT_LIVE } from '../character/classKit';
import { expToNext } from '../character/progression';
import { booksAsPages } from '../character/skillBooks';
import { getTemplate, makeItemRecord, rollItemSpec } from '../items/items';
import { storyFlag } from '../story/story';
import { characterStats } from '../items/equipment';
import { ChangeSet } from './changeset';
import { applyExp } from './characterCommands';
import { fail, type BaseCommand, type CommandHandler } from './types';

export type CheatOp =
  | { op: 'gold'; mode: 'add' | 'set'; value: number }
  | { op: 'exp'; value: number }
  | { op: 'level'; value: number }
  | { op: 'stat'; stat: StatId; mode: 'add' | 'set'; value: number }
  | { op: 'resetStats' }
  | { op: 'stack'; key: string; value: number }
  | { op: 'item'; templateId: string; level: number; rarity: RarityId; count: number }
  | { op: 'flag'; flag: string; remove?: boolean }
  | { op: 'story'; storyId: string }
  | { op: 'regions' }
  | { op: 'heal' };

export interface CheatApplyCommand extends BaseCommand {
  type: 'cheat.apply';
  ops: CheatOp[];
}

export const CHEAT_FLAG = 'cheated';
const STATS: readonly StatId[] = ['hp', 'mana', 'atk', 'def', 'speed'];
const LIMIT = 1e9;

export const cheatApply: CommandHandler<CheatApplyCommand, { done: string[]; itemIds: string[] }> = (view, cmd, ctx) => {
  const { content } = ctx;
  if (!Array.isArray(cmd.ops) || cmd.ops.length === 0 || cmd.ops.length > 50) return fail('BAD_REQUEST', 'Danh sách lệnh không hợp lệ.');
  const cs = new ChangeSet(view, ctx);
  const done: string[] = [];
  const itemIds: string[] = [];
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= LIMIT ? Math.trunc(v) : null);
  for (const o of cmd.ops) {
    switch (o.op) {
      case 'gold': {
        const v = num(o.value);
        if (v === null) return fail('BAD_REQUEST', 'Số vàng không hợp lệ.');
        const target = Math.max(0, o.mode === 'set' ? v : cs.character.gold + v);
        cs.patchCharacter({ gold: target });
        done.push(`Vàng = ${target}`);
        break;
      }
      case 'exp': {
        const v = num(o.value);
        if (v === null || v < 0) return fail('BAD_REQUEST', 'EXP phải ≥ 0.');
        applyExp(cs, v, content.progression, content);
        done.push(`+${v} EXP`);
        break;
      }
      case 'level': {
        const v = num(o.value);
        if (v === null) return fail('BAD_REQUEST', 'Cấp không hợp lệ.');
        const to = Math.min(content.progression.maxLevel, Math.max(1, v));
        const c = cs.character;
        if (to > c.level) {
          // Lên cấp qua applyExp → giữ sự kiện lên cấp / mở khóa như chơi thật.
          let need = -c.exp;
          for (let l = c.level; l < to; l++) need += expToNext(content.progression, l);
          applyExp(cs, Math.max(0, need), content.progression, content);
        } else if (to < c.level) cs.patchCharacter({ level: to, exp: 0 });
        done.push(`Cấp = ${to}`);
        break;
      }
      case 'stat': {
        const v = num(o.value);
        if (v === null || !STATS.includes(o.stat)) return fail('BAD_REQUEST', 'Chỉ số không hợp lệ.');
        const cur = { ...(cs.character.cheatStats ?? {}) };
        cur[o.stat] = o.mode === 'set' ? v : (cur[o.stat] ?? 0) + v;
        cs.patchCharacter({ cheatStats: cur });
        done.push(`Chỉ số ${o.stat} cộng thêm = ${cur[o.stat]}`);
        break;
      }
      case 'resetStats':
        cs.patchCharacter({ cheatStats: {} });
        done.push('Bỏ chỉ số cộng thêm');
        break;
      case 'stack': {
        const v = num(o.value);
        if (v === null || !/^[a-z_]+:[A-Za-z0-9_:-]+$/.test(o.key)) return fail('BAD_REQUEST', 'Vật phẩm không hợp lệ.');
        // PD-790: cờ classKit → cheat sách cũng cho trang như mọi chỗ trao.
        const [key, qty] = CLASS_KIT_LIVE && v > 0 ? Object.entries(booksAsPages({ [o.key]: v }, content.progression.skillBooks.pagesPerBook))[0]! : [o.key, v];
        if (qty >= 0) cs.addStack(key, qty);
        else cs.takeStack(key, Math.min(-qty, cs.stackQty(key)));
        done.push(`${key} = ${cs.stackQty(key)}`);
        break;
      }
      case 'item': {
        const count = Math.min(20, Math.max(1, num(o.count) ?? 1));
        if (!content.itemTemplates.has(o.templateId) || !content.rarityById.has(o.rarity)) return fail('BAD_REQUEST', `Mẫu đồ lạ: ${o.templateId}`);
        const tpl = getTemplate(content, o.templateId);
        const level = Math.min(tpl.maxLevel, Math.max(tpl.minLevel, num(o.level) ?? cs.character.level));
        for (let i = 0; i < count; i++) {
          const spec = rollItemSpec(content, ctx.rng, { template: getTemplate(content, o.templateId), level, rarity: o.rarity, forClass: view.character.classId });
          const rec = makeItemRecord(spec, { id: ctx.newId(), charId: view.character.id, source: 'DROP', now: ctx.now });
          cs.putItem(rec);
          itemIds.push(rec.id);
        }
        done.push(`+${count} × ${o.templateId} (cấp ${level}, ${o.rarity})`);
        break;
      }
      case 'flag':
        if (!/^[A-Za-z0-9_:.-]{1,80}$/.test(o.flag)) return fail('BAD_REQUEST', 'Cờ không hợp lệ.');
        cs.setFlags(o.remove ? [] : [o.flag], o.remove ? [o.flag] : []);
        done.push(`${o.remove ? 'Bỏ' : 'Đặt'} cờ ${o.flag}`);
        break;
      case 'story': {
        const q = content.storyById.get(o.storyId);
        if (!q) return fail('BAD_REQUEST', `Nhiệm vụ lạ: ${o.storyId}`);
        cs.setFlags([storyFlag(q.id)]);
        done.push(`Đánh dấu xong ${q.id}`);
        break;
      }
      case 'regions':
        cs.patchCharacter({ unlockedRegions: ['village', ...content.regions.map((r) => r.id)] });
        done.push('Mở mọi vùng');
        break;
      case 'heal': {
        const s = characterStats(content, cs.character, view.items);
        cs.patchCharacter({ hp: s.hp, mana: s.mana });
        done.push('Hồi đầy máu/mana');
        break;
      }
      default:
        return fail('BAD_REQUEST', 'Lệnh cheat lạ.');
    }
  }
  if (!cs.hasFlag(CHEAT_FLAG)) cs.setFlags([CHEAT_FLAG]);
  return cs.ok('CHEAT', { done, itemIds });
};
