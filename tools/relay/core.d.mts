export const PROTOCOL_VERSION: number;
export const PROTOCOL_FEATURES: number;
export const MAX_MEMBERS: number;
export const ROOM_MAX_P6: number;
export const VILLAGE_REGION: string;
export const CODE_LEN: number;
export const CODE_LEN_INTERNET: number;
export function isGuessable(code: string): boolean;
export function newCode(rooms: Map<string, unknown>, opts?: number | { len?: number; recent?: Map<string, number>; now?: () => number; cooldownMs?: number }): string | null;
export function originAllowed(mode: 'lan' | 'internet', origin: string | undefined, allowed: string[]): boolean;
export function clientIp(mode: 'lan' | 'internet', req: { headers?: Record<string, unknown>; socket?: { remoteAddress?: string } }): string;
export interface RelayCoreOptions {
  mode?: 'lan' | 'internet';
  now?: () => number;
  graceMs?: number;
  hostGraceMs?: number;
  heartbeatMs?: number;
  rateBurst?: number;
  rateRefill?: number;
  maxRooms?: number;
  maxJoinTries?: number;
  listDebounceMs?: number;
  codeLen?: number;
  sweepMs?: number;
  lockFails?: number;
  lockMs?: number;
  idleMs?: number;
  roomMaxMs?: number;
  codeCooldownMs?: number;
  maxConnsPerIp?: number;
  connsPerMin?: number;
  allowedOrigins?: string[];
  pinFails?: number;
  pinLockMs?: number;
  listMax?: number;
}
export interface RelayCore {
  mode: 'lan' | 'internet';
  rooms: Map<string, unknown>;
  accept(ws: unknown, info?: { ip?: string }): boolean;
  sweep(): void;
  stats(): { rooms: number; conns: number; locks: number };
  originAllowed(origin: string | undefined): boolean;
  clientIp(req: unknown): string;
  close(): void;
}
export function createRelayCore(options?: RelayCoreOptions): RelayCore;
