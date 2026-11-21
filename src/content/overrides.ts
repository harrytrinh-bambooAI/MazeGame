// Lớp ghi đè dữ liệu lúc chạy (kiểm thử / chỉnh độ khó cho bé) — không cần build lại.
// Nguồn: public/config/overrides.json (sửa bằng trình soạn thảo) rồi tới localStorage (bảng cấu hình trong game).
// Quy tắc gộp: xem Docs/engineering/CONFIG.md.
//  - Mảng mà mọi phần tử là object có `id` → gộp theo id (chỉ cần ghi {id, ...trường đổi}); id mới → thêm cuối;
//    `"_remove": true` → xóa phần tử (bị chặn nếu id còn được nơi khác tham chiếu).
//  - Mảng khác (không có id) → THAY toàn bộ.
//  - Object thường → gộp sâu từng khóa. Số/chuỗi/bool/null → thay.
//  - Khóa cấp cao bắt đầu bằng "_" (vd _huong_dan, _vi_du) bị bỏ qua.
import type { Content, RawContent } from './index';

export type ContentOverrides = Partial<Record<keyof RawContent, unknown>>;

export const OVERRIDES_STORAGE_KEY = 'mca.contentOverrides.v1';
/** Tương đối với trang (vite base './' → chạy được cả khi đặt game trong thư mục con). */
export const OVERRIDES_FILE_URL = 'config/overrides.json';
/** File tên gọi (kỹ năng, biến thể, NPC, pet, Ấn) — lớp ghi đè đầu tiên, sửa tên không cần đụng tới dữ liệu khác. */
export const NAMES_FILE_URL = 'config/ten-goi.json';

export class OverrideError extends Error {}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const hasId = (v: unknown): v is Record<string, unknown> & { id: string } => isObj(v) && typeof v['id'] === 'string';

/** Bỏ khóa "_remove" (chỉ dùng cho lệnh xóa). */
function stripRemove(v: Record<string, unknown>): Record<string, unknown> {
  const { _remove: _, ...rest } = v;
  return rest;
}

/** Gộp một giá trị ghi đè vào giá trị gốc (không sửa gốc). `path` để báo lỗi. */
export function mergeValue(base: unknown, ov: unknown, path: string, removed: { path: string; id: string }[] = []): unknown {
  if (ov === undefined) return base;
  if (Array.isArray(base) && Array.isArray(ov)) {
    const byId = (base.length === 0 || base.every(hasId)) && ov.length > 0 && ov.every(hasId);
    if (!byId) {
      if (ov.some((x) => isObj(x) && '_remove' in x))
        throw new OverrideError(`${path}: "_remove" chỉ dùng được trong mảng có "id" — mảng này phải ghi lại TOÀN BỘ.`);
      return structuredClone(ov);
    }
    const out = (base as Record<string, unknown>[]).map((x) => x);
    for (const entry of ov as (Record<string, unknown> & { id: string })[]) {
      const i = out.findIndex((x) => x['id'] === entry.id);
      if (entry['_remove'] === true) {
        if (i >= 0) {
          out.splice(i, 1);
          removed.push({ path, id: entry.id });
        }
        continue;
      }
      if (i >= 0) out[i] = mergeValue(out[i], stripRemove(entry), `${path}[id=${entry.id}]`, removed) as Record<string, unknown>;
      else out.push(structuredClone(stripRemove(entry)));
    }
    return out;
  }
  if (isObj(base) && isObj(ov)) {
    const out: Record<string, unknown> = { ...base };
    for (const [k, v] of Object.entries(ov)) out[k] = mergeValue(base[k], v, path ? `${path}.${k}` : k, removed);
    return out;
  }
  return structuredClone(ov);
}

/** Tìm chỗ còn nhắc tới `id` (giá trị chuỗi trùng khớp) trong toàn bộ dữ liệu. */
function findRefs(raw: RawContent, id: string, limit = 3): string[] {
  const hits: string[] = [];
  const walk = (v: unknown, path: string) => {
    if (hits.length >= limit) return;
    if (v === id) hits.push(path);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${hasId(x) ? `id=${x.id}` : i}]`));
    else if (isObj(v)) for (const [k, x] of Object.entries(v)) if (!k.startsWith('_')) walk(x, `${path}.${k}`);
  };
  for (const [file, v] of Object.entries(raw)) walk(v, file);
  return hits;
}

/** Áp một lớp ghi đè lên dữ liệu thô. Ném OverrideError nếu tên file sai hoặc xóa thứ còn được dùng. */
export function applyOverrides(raw: RawContent, ov: ContentOverrides | Record<string, unknown>): RawContent {
  if (!isObj(ov)) throw new OverrideError('Ghi đè phải là một object JSON { "tên_file": ... }.');
  const out = { ...raw } as Record<string, unknown>;
  const removed: { path: string; id: string }[] = [];
  for (const [key, v] of Object.entries(ov)) {
    if (key.startsWith('_')) continue;
    if (!(key in raw)) throw new OverrideError(`Không có file dữ liệu "${key}". Tên hợp lệ: ${Object.keys(raw).join(', ')}.`);
    out[key] = mergeValue(out[key], v, key, removed);
  }
  const merged = out as unknown as RawContent;
  for (const r of removed) {
    const refs = findRefs(merged, r.id);
    if (refs.length) throw new OverrideError(`${r.path}: không xóa được "${r.id}" vì còn được dùng ở ${refs.join(', ')}.`);
  }
  return merged;
}

/** Thêm id vào lỗi zod dạng "→ at [3].manaCost" / "→ at quests[5].title" để dễ tìm. */
export function annotateError(message: string, merged: RawContent): string {
  const file = /Dữ liệu "(\w+)"/.exec(message)?.[1] as keyof RawContent | undefined;
  if (!file) return message;
  const data = merged[file];
  return message.replace(/→ at (\w*)\[(\d+)\]/g, (m, prop: string, idx: string) => {
    const list = prop ? (isObj(data) ? data[prop] : undefined) : data;
    const it = Array.isArray(list) ? list[Number(idx)] : undefined;
    return hasId(it) ? `${m} (id "${it.id}")` : m;
  });
}

export interface OverrideResult {
  content: Content;
  /** null = áp thành công (hoặc không có ghi đè). */
  error: string | null;
  /** Tên các file dữ liệu đã bị ghi đè. */
  files: string[];
  /** Dữ liệu thô đang dùng (đã gộp; lỗi → dữ liệu gốc) — bảng cấu hình hiện JSON này. */
  raw: RawContent;
}

/** Áp lần lượt các lớp ghi đè rồi kiểm toàn bộ; lỗi → dùng dữ liệu gốc + trả thông báo lỗi. */
export function buildWithOverrides(raw: RawContent, layers: readonly unknown[], build: (r: RawContent) => Content): OverrideResult {
  const active = layers.filter((l) => isObj(l) && Object.keys(l).some((k) => !k.startsWith('_'))) as Record<string, unknown>[];
  if (!active.length) return { content: build(raw), error: null, files: [], raw };
  let merged = raw;
  try {
    for (const l of active) merged = applyOverrides(merged, l);
    const files = [...new Set(active.flatMap((l) => Object.keys(l).filter((k) => !k.startsWith('_'))))];
    return { content: build(merged), error: null, files, raw: merged };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { content: build(raw), error: `Ghi đè dữ liệu lỗi — đang dùng dữ liệu mặc định.\n${annotateError(msg, merged)}`, files: [], raw };
  }
}

// ───────────────────────── Nguồn ghi đè (trình duyệt) ─────────────────────────

/** Đọc ghi đè trong localStorage (bảng cấu hình trong game). Lỗi/không có → {}. */
export function readLocalOverrides(): Record<string, unknown> {
  try {
    const t = globalThis.localStorage?.getItem(OVERRIDES_STORAGE_KEY);
    if (!t) return {};
    const v: unknown = JSON.parse(t);
    return isObj(v) ? v : {};
  } catch {
    return {};
  }
}

export function writeLocalOverrides(ov: Record<string, unknown>) {
  const clean = Object.fromEntries(Object.entries(ov).filter(([, v]) => v !== undefined));
  if (Object.keys(clean).length) globalThis.localStorage?.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(clean));
  else globalThis.localStorage?.removeItem(OVERRIDES_STORAGE_KEY);
}

/** Tải một file ghi đè trong public/ (không cache). Không có file → {}; JSON sai → ném lỗi. */
export async function fetchFileOverrides(url = OVERRIDES_FILE_URL, timeoutMs = 2000): Promise<Record<string, unknown>> {
  if (typeof fetch !== 'function') return {};
  const ctl = typeof AbortController === 'function' ? new AbortController() : undefined;
  const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs) : undefined;
  try {
    const res = await fetch(url, { cache: 'no-store', signal: ctl?.signal });
    if (!res.ok) return {};
    // Vite dev trả index.html cho đường dẫn không có → bỏ qua.
    if (!(res.headers.get('content-type') ?? '').includes('json')) return {};
    const text = await res.text();
    let v: unknown;
    try {
      v = JSON.parse(text);
    } catch (e) {
      throw new OverrideError(`${url} không phải JSON hợp lệ: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (!isObj(v)) throw new OverrideError(`${url} phải là một object { ... }.`);
    return v;
  } catch (e) {
    if (e instanceof OverrideError) throw e;
    return {}; // mạng lỗi / hết giờ → coi như không có file
  } finally {
    if (timer) clearTimeout(timer);
  }
}
