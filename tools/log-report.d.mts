export const ADVICE: Record<string, string>;
export interface LogLine {
  ln: number;
  k: string;
  n?: number;
  w?: number;
  t?: number;
  [f: string]: unknown;
}
export function parseNdjson(text: string): { lines: LogLine[]; bad: { ln: number; text: string }[] };
export function splitSessions(lines: LogLine[]): { hdr: LogLine; lines: LogLine[] }[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function analyzeSession(s: { hdr: LogLine; lines: LogLine[] }): any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function analyze(text: string): { sessions: any[]; bad: { ln: number; text: string }[] };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function render(rep: { sessions: any[]; bad: { ln: number; text: string }[] }): string;
