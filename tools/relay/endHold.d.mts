export function noteApp(room: object, m: object, isHost: boolean, d: unknown, now: number): void;
export function noteGone(room: object, m: object): void;
export function endOwed(room: object, now: number, graceMs: number): boolean;
export function endReplay(room: object, m: object, now: number, graceMs: number): { t: 'm'; from: number; d: Record<string, unknown> } | null;
