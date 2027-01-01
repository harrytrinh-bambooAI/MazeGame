// Lệnh chọn chiêu của nghề mới (CLASS-SKILL-PROPOSAL v1.02 mục 3): đặt chiêu trong kho vào ô 1/2/3 (= K / L / Space).
// Lưu bằng cờ nhân vật `kitslot:<ô>:<id chiêu>`; chiêu đang ở ô khác thì hai ô đổi chỗ. Chỉ có nghĩa khi cờ classKit bật (UI Balo → Sách).
import { kitOtherClassSkillIds, kitSlotFlagDiff, kitSlotsAfter, kitWeaponOf, type KitSlot } from '../character/classKit';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface KitSetSlotCommand extends BaseCommand {
  type: 'kit.setSlot';
  /** Ô 1, 2 hoặc 3. */
  slot: number;
  skillId: string;
}

export const kitSetSlot: CommandHandler<KitSetSlotCommand, { slots: (string | null)[] }> = (view, cmd, ctx) => {
  const c = view.character;
  if (cmd.slot !== 1 && cmd.slot !== 2 && cmd.slot !== 3) return fail('BAD_REQUEST', 'Ô chiêu phải là 1, 2 hoặc 3.');
  const slots = kitSlotsAfter(ctx.content, c.classId, c.level, c.flags, cmd.slot as KitSlot, cmd.skillId, kitWeaponOf(ctx.content, c, view.items));
  if (!slots) return fail('LOCKED', 'Chiêu này chưa mở.');
  const { add, remove } = kitSlotFlagDiff(c.flags, slots, kitOtherClassSkillIds(ctx.content, c.classId));
  const cs = new ChangeSet(view, ctx);
  cs.setFlags(add, remove);
  return cs.ok('KIT_SLOT', { slots });
};
