import type { RelayCore, RelayCoreOptions } from './core.mjs';
export interface RelayServerOptions extends Omit<RelayCoreOptions, 'mode'> {
  port?: number;
  host?: string;
  maxPayload?: number;
  machineId?: string;
}
export interface RelayServer {
  port: number;
  rooms: Map<string, unknown>;
  core: RelayCore;
  close(): Promise<void>;
}
export function startRelayServer(options?: RelayServerOptions): Promise<RelayServer>;
