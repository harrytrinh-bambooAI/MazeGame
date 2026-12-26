import type { RelayCore, RelayCoreOptions } from './core.mjs';
export interface RelayServerOptions extends Omit<RelayCoreOptions, 'mode'> {
  port?: number;
  host?: string;
  maxPayload?: number;
  machineId?: string;
  /** Thư mục lưu tài khoản (Fly: /data/accounts); bỏ trống = thư mục tạm. */
  accountsDir?: string;
  /** Đè giới hạn API tài khoản (test). */
  accountOpts?: { now?: () => number; maxBytes?: number; guessFails?: number; guessWindowMs?: number; guessLockMs?: number; registerPerMin?: number };
}
export interface RelayServer {
  port: number;
  rooms: Map<string, unknown>;
  core: RelayCore;
  close(): Promise<void>;
}
export function startRelayServer(options?: RelayServerOptions): Promise<RelayServer>;
