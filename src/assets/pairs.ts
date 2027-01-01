// Hình cặp "bé + nghề khác" (HP-2, TECH-100-PAIR-LOAD mục 3): sổ riêng atlases/hero_pairs.json, tải khi cần.
// Không ghi gì vào manifest.json nên phần tải trước của offline.ts không đụng tới; service worker tự lưu tệp đã tải.
import { ATLAS_RES } from './atlasRes';
import { hashedUrl } from './assetUrl';
import type { AssetManifest } from './types';

const SHEET = 'atlases/hero_pairs.json';
const RETRIES = 2;
const RETRY_MS = 3000;
const PAIR_NAME = /_[mf]_(bo|sua|kem)$/;
/** Tờ chân dung của các cặp: tải cùng cặp đầu tiên, để bé đã đổi nghề chơi không mạng vẫn có mặt mình. */
export const PAIR_PORTRAITS = 'icons_portraits_pairs';
/** Hình Bệ Đổi Nghề + bù nhìn Phòng Thử: chỉ tải khi tới nơi cần (K-260101-117). */
export const CLASS_PROPS = 'props_class';
const inSheet = (name: string): boolean => PAIR_NAME.test(name) || name === PAIR_PORTRAITS || name === CLASS_PROPS;

type Sheet = { files: Record<string, string> | undefined; list: AssetManifest };

/** Độ nét đang dùng: main.ts đưa RES của bộ nạp cảnh vào (?res=… ép khác ATLAS_RES). */
let scale: '1' | '2' = ATLAS_RES;
export const setPairScale = (res: 1 | 2): void => void (scale = res === 2 ? '2' : '1');

let sheet: Promise<Sheet> | undefined;
let loaded: Sheet | undefined;
const jobs = new Map<string, Promise<boolean>>();
const ready = new Set<string>();

async function get(url: string): Promise<Response> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r;
}

async function fetchSheet(): Promise<Sheet> {
  // Bản dev không có sổ mã băm (giống preloadManifest).
  const files = import.meta.env.PROD
    ? await get('assets/asset-manifest.json')
        .then((r) => r.json() as Promise<{ files: Record<string, string> }>)
        .then((j) => j.files)
        .catch(() => undefined)
    : undefined;
  // Bản chưa xuất cặp nào: không có sổ (404; dev server trả trang HTML). Đó là «không có cặp», không phải lỗi mạng: khỏi thử lại, cảnh khỏi chờ.
  const res = await fetch(hashedUrl(files, SHEET));
  if (res.status === 404 || res.headers.get('content-type')?.includes('text/html')) return (loaded = { files, list: { atlases: [], clips: [], bundles: {} } as unknown as AssetManifest });
  if (!res.ok) throw new Error(`${SHEET} ${res.status}`);
  return (loaded = { files, list: (await res.json()) as AssetManifest });
}

/** true = đã tải đủ; false = sổ chưa có cặp này (chưa xuất hình). */
async function loadOnce(name: string): Promise<boolean> {
  sheet ??= fetchSheet().catch((e) => {
    sheet = undefined;
    throw e;
  });
  const { files, list } = await sheet;
  const pages = list.atlases.filter((a) => (a.group ?? a.key) === name);
  // Đọc hết thân phản hồi để tệp nằm trọn trong bộ lưu.
  await Promise.all(pages.flatMap((a) => [a.png[scale], a.json[scale]]).map(async (rel) => (await get(hashedUrl(files, rel))).blob()));
  return pages.length > 0;
}

async function load(name: string): Promise<boolean> {
  for (let tries = 0; ; tries++) {
    try {
      const ok = await loadOnce(name);
      if (ok) ready.add(name);
      return ok;
    } catch (e) {
      if (tries >= RETRIES) {
        console.warn(`[hình cặp] không tải được ${name}, để cảnh sau`, e);
        jobs.delete(name); // lần gọi sau thử lại
        return false;
      }
      await new Promise((ok) => setTimeout(ok, RETRY_MS));
    }
  }
}

/** Tải một tờ hình trong sổ riêng: atlas anh hùng (tên theo `heroAtlas`) hoặc tờ tải khi cần. Cặp gốc: không làm gì. Gọi bao nhiêu lần cũng tải một lần. Không ném lỗi. */
export function ensurePair(name: string): Promise<boolean> {
  if (!inSheet(name)) return Promise.resolve(true);
  if (PAIR_NAME.test(name)) void ensurePair(PAIR_PORTRAITS);
  let job = jobs.get(name);
  if (!job) jobs.set(name, (job = load(name)));
  return job;
}

export const pairReady = (name: string): boolean => !inSheet(name) || ready.has(name);
export const isPair = (name: string): boolean => PAIR_NAME.test(name);
/** Hình gốc đúng nghề + giới của một cặp (tên thường giữ nguyên): hình lùi khi cặp chưa có. */
export const baseAtlas = (name: string): string => name.replace(/_(bo|sua|kem)$/, '');

/** Đường dẫn của một tệp cặp, đúng như lúc tải (sau khi cặp sẵn sàng). */
export const pairUrl = (rel: string): string => hashedUrl(loaded?.files, rel);

/** Chờ cặp tải xong, tối đa `ms` (mục 3.3: cảnh không bao giờ chờ mạng lâu hơn thế). */
export const waitPair = (name: string, ms: number): Promise<void> =>
  new Promise((ok) => {
    const t = setTimeout(ok, ms);
    void ensurePair(name).then(() => {
      clearTimeout(t);
      ok();
    });
  });

/** Gộp atlas + clip của các cặp đã sẵn sàng vào sổ đang dùng (sửa tại chỗ, gọi lại không nhân đôi). */
export function withPairs(m: AssetManifest): AssetManifest {
  for (const a of loaded?.list.atlases ?? []) {
    const group = a.group ?? a.key;
    if (!ready.has(group) || m.atlases.some((x) => x.key === a.key)) continue;
    m.atlases.push(a);
    m.clips.push(...loaded!.list.clips.filter((c) => c.atlas === a.key));
    const bundle = Object.entries(loaded!.list.bundles).find(([, keys]) => keys.includes(a.key))?.[0] ?? 'hero_pairs';
    (m.bundles[bundle] ??= []).push(a.key);
  }
  return m;
}
