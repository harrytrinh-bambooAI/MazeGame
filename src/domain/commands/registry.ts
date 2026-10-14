// Bảng lệnh → handler. Tính năng mới đăng ký handler ở đây (hoặc gọi registerCommand từ module của nó).
import { devGrant, rest } from './characterCommands';
import { claimReward } from './rewardCommands';
import type { BaseCommand, CommandHandler } from './types';

const handlers = new Map<string, CommandHandler<never, unknown>>();

export function registerCommand<C extends BaseCommand, R>(type: C['type'], handler: CommandHandler<C, R>): void {
  if (handlers.has(type)) throw new Error(`Lệnh "${type}" đã đăng ký`);
  handlers.set(type, handler as CommandHandler<never, unknown>);
}

export function getHandler(type: string): CommandHandler<BaseCommand, unknown> | undefined {
  return handlers.get(type) as CommandHandler<BaseCommand, unknown> | undefined;
}

registerCommand('character.rest', rest);
registerCommand('dev.grant', devGrant);
registerCommand('reward.claim', claimReward);
