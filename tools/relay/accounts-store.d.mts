export interface AccountRecord { id: string; name: string; save: unknown; updatedAt: number; tokens: string[] }
export interface AccountStore {
  getAccount(id: string): Promise<AccountRecord | null>;
  getRev?(id: string): Promise<number | null>;
  createAccount(id: string, rec: AccountRecord, room?: number): Promise<boolean | 'full'>;
  putAccount(id: string, rec: AccountRecord, prevBytes?: number, prev?: AccountRecord, room?: number): Promise<boolean | void | 'full'>;
  getTokens(id: string): Promise<string[]>;
  addToken(id: string, hash: string, max: number): Promise<void>;
  stats(): Promise<{ count: number; bytes: number }>;
  incr(key: string, ttlMs: number): Promise<number>;
  decr(key: string, ttlMs: number): Promise<void>;
  peek(keys: string[]): Promise<number[]>;
  flag(key: string, ttlMs: number): Promise<void>;
}
export function memoryStore(o?: { now?: () => number }): AccountStore;
export function fileStore(dir: string, o?: { now?: () => number }): AccountStore;
export function redisEnv(env?: Record<string, string | undefined>): { url: string; token: string } | null;
export function redisPipeline(o: { url: string; token: string; fetch?: typeof fetch }): (cmds: (string | number)[][]) => Promise<unknown[]>;
export function redisStore(o: { url: string; token: string; fetch?: typeof fetch; prefix?: string }): AccountStore;
export function bytesOf(rec: unknown): number;
