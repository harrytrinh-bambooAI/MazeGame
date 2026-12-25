export interface TraceCheckResult {
  file?: string;
  level: string;
  rows: number;
  ticks: number;
  checked: { entities: number; proj: number; melee: number; telegraphs: number; tileChanges: number; blocked: number };
  counts: { wall: number; proj: number; reach: number; telegraph: number };
  issues: Record<'wall' | 'proj' | 'reach' | 'telegraph', Record<string, unknown>[]>;
  ok: boolean;
  /** Dòng `{k:"truncated"}` nếu trace bị cắt ở trần dòng (null nếu đủ). */
  truncated: { t: number; maxLines: number } | null;
}
export function checkTrace(text: string, opts?: { tol?: number; max?: number; file?: string }): TraceCheckResult;
