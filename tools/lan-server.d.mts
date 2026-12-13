export const PROTOCOL_VERSION: number;
export const MAX_MEMBERS: number;
export const CODE_LEN: number;
export function isGuessable(code: string): boolean;
export function newCode(rooms: Map<string, unknown>): string | null;
export function cacheHeaders(urlPath: string): Record<string, string>;
export function lanAddresses(): { name: string; address: string }[];
export interface LanServerOptions {
  port?: number;
  host?: string;
  dist?: string;
  graceMs?: number;
  hostGraceMs?: number;
  heartbeatMs?: number;
  maxPayload?: number;
  rateBurst?: number;
  rateRefill?: number;
  maxRooms?: number;
  maxJoinTries?: number;
  listDebounceMs?: number;
  now?: () => number;
}
export interface LanServer {
  port: number;
  rooms: Map<string, unknown>;
  close(): Promise<void>;
}
export function startLanServer(options?: LanServerOptions): Promise<LanServer>;
