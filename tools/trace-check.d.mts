export interface TraceCheckResult {
  file?: string;
  level: string;
  rows: number;
  ticks: number;
  checked: { entities: number; proj: number; melee: number; telegraphs: number; tileChanges: number; blocked: number };
  counts: { wall: number; proj: number; reach: number; telegraph: number };
  issues: Record<'wall' | 'proj' | 'reach' | 'telegraph', Record<string, unknown>[]>;
  ok: boolean;
}
export function checkTrace(text: string, opts?: { tol?: number; max?: number; file?: string }): TraceCheckResult;
