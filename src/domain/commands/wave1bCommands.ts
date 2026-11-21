// Đợt 1B: đom đóm cuối chuyến (cộng dồn theo nhân vật) và chọn 1 trong 3 thưởng boss.
import { bossOfferKey, bossPickKey, bossPickOptions, BOSS_PICK_IDS } from '../loot/bossPick';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface FirefliesCommand extends BaseCommand {
  type: 'character.fireflies';
  /** 0–3 đom đóm của chuyến này. */
  amount: number;
  /** Mỗi chuyến một khóa → gửi lại không cộng trùng. */
  runKey: string;
}

export const addFireflies: CommandHandler<FirefliesCommand, { total: number; added: number }> = (view, cmd, ctx) => {
  const n = Math.trunc(cmd.amount);
  if (!Number.isFinite(n) || n < 0 || n > 3 || !cmd.runKey) return fail('BAD_REQUEST', 'Số đom đóm không hợp lệ.');
  const cs = new ChangeSet(view, ctx);
  const key = `ff:${cmd.runKey}`;
  const had = view.character.fireflies ?? 0;
  if (cs.isGranted(key)) return cs.ok('FIREFLY_DUP', { total: had, added: 0 });
  cs.markGranted(key);
  cs.patchCharacter({ fireflies: had + n });
  return cs.ok('FIREFLY', { total: had + n, added: n });
};

export interface BossPickCommand extends BaseCommand {
  type: 'boss.pick';
  /** Khóa nhận thưởng boss (cùng khóa với reward.claim kind boss) hoặc khóa chờ `bossOfferKey` — chứng minh đã thanh tẩy. */
  bossKey: string;
  bossId: string;
  regionId: string;
  pick: string;
}

export const claimBossPick: CommandHandler<BossPickCommand, { pick: string; stacks: { key: string; qty: number }[]; duplicate: boolean }> = (view, cmd, ctx) => {
  const key = bossPickKey(view.character.id, cmd.bossId);
  const cs = new ChangeSet(view, ctx);
  const offer = bossOfferKey(view.character.id, cmd.bossId);
  if (!cmd.bossKey || !(cs.isGranted(cmd.bossKey) || (cmd.bossKey === offer && cs.isGranted(offer)))) return fail('BAD_REQUEST', 'Chưa thanh tẩy boss này.');
  if (cs.isGranted(key)) return cs.ok('BOSSPICK_DUP', { pick: cmd.pick, stacks: [], duplicate: true });
  if (!BOSS_PICK_IDS.includes(cmd.pick as never)) return fail('BAD_REQUEST', 'Lựa chọn không hợp lệ.');
  const opt = bossPickOptions(ctx.content, cmd.regionId).find((o) => o.id === cmd.pick);
  if (!opt) return fail('BAD_REQUEST', 'Lựa chọn không hợp lệ.');
  cs.markGranted(key);
  const stacks = Object.entries(opt.stacks).map(([k, qty]) => ({ key: k, qty }));
  for (const s of stacks) cs.addStack(s.key, s.qty);
  return cs.ok('BOSSPICK', { pick: opt.id, stacks, duplicate: false });
};
