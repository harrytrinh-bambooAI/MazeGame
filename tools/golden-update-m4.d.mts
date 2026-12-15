export interface FieldDiff {
  field: string;
  before: string;
  after: string;
}
export function readIdList(src: string, name: string): string[];
export function checkIds(ids: string[], frozen: string[], m4: string[]): string | null;
export function renderReport(report: { id: string; fields: FieldDiff[] | null }[], when: string): string;
