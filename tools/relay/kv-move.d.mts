export const PREFIX: string;
export interface LocalDb {
  raw(args: unknown[]): Promise<unknown>;
  cmd(...args: unknown[]): Promise<any>;
  close(): void;
}
export function connectLocal(port: number | string): Promise<LocalDb>;
export function listKeys(db: LocalDb): Promise<string[]>;
export function readKey(db: LocalDb, key: string): Promise<{ type: 'string' | 'list'; value: any; ttl: number } | null>;
export function copyAll(src: LocalDb, dst: LocalDb): Promise<{ manifest: Record<string, string>; overwritten: Record<string, unknown>; copied: number }>;
export function verify(src: LocalDb, dst: LocalDb, opts?: { ttlSlackMs?: number }): Promise<{ ok: boolean; source: number; target: number; compared: number; permanent: number; missing: string[]; diff: string[]; extra: string[] }>;
export function applyLate(oldDb: LocalDb, newDb: LocalDb, manifest: Record<string, string>): Promise<{ applied: string[]; conflicts: string[]; skipped: string[] }>;
export function main(argv: string[], deps?: { out?: (s: string) => void }): Promise<number>;
