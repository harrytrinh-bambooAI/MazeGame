// Sprite hoạt họa từ atlas nhân vật/quái (không phải icon): lặp một clip bằng cách đổi khung (CSS background trên atlas của game).
// Dùng cho Sổ Quái (tem) và các tranh nhỏ khác. Giảm chuyển động → đứng ở khung đầu.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { AssetManifest } from '@/assets/types';
import { ATLAS_RES } from '@/assets/atlasRes';
import type { App } from '@/app/App';
import { baseAtlas, ensurePair, isLateHero, isPair, pairUrl, withPairs } from '@/assets/pairs';
import { charAtlas, guardianLike } from '@/domain/character/look';
import { loadSettings } from '@/app/settings';

export interface SFrame {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
  ox: number;
  oy: number;
  sw: number;
  sh: number;
  sheetW: number;
  sheetH: number;
}
interface Json {
  frames: Record<string, { frame: { x: number; y: number; w: number; h: number }; spriteSourceSize: { x: number; y: number }; sourceSize: { w: number; h: number } }>;
  meta: { size: { w: number; h: number } };
}

const scale = ATLAS_RES; // cùng luật với atlas Phaser (IN-53)
/** group → clip → các khung theo thứ tự. */
const groups = new Map<string, Map<string, SFrame[]>>();
const pending = new Map<string, Promise<void>>();
let manifest: Promise<AssetManifest> | null = null;

export function loadGroup(group: string): Promise<void> {
  if (groups.has(group)) return Promise.resolve();
  let p = pending.get(group);
  if (!p) {
    p = (async () => {
      try {
        const m = await (manifest ??= fetch('assets/manifest.json').then((r) => r.json() as Promise<AssetManifest>));
        const clips = new Map<string, SFrame[]>();
        // HP-5: cặp đã tải xong nằm ở sổ riêng; lấy đúng đường dẫn đã tải (kèm ?h=).
        const url = (rel: string) => (isPair(group) ? pairUrl(rel) : `assets/${rel}`);
        // K-260101-171: mọi tờ json và ảnh của nhóm xin cùng lúc, không tờ nào đợi tờ trước.
        const pages = (isPair(group) ? withPairs(m) : m).atlases.filter((x) => (x.group ?? x.key) === group);
        for (const a of pages) void loadImage(url(a.png[scale])).catch(() => {}); // chỉ xin sớm; hỏng thì lúc vẽ xin lại
        const sheets = await Promise.all(pages.map(async (a) => ({ a, j: (await (await fetch(url(a.json[scale]))).json()) as Json })));
        for (const { a, j } of sheets) {
          for (const [name, f] of Object.entries(j.frames)) {
            // Sprite: "<clip>/<số khung>"; tranh cảnh/icon: tên trơn = một khung.
            const i = name.lastIndexOf('/');
            const clip = i < 0 ? name : name.slice(0, i);
            const list = clips.get(clip) ?? [];
            list[i < 0 ? 0 : Number(name.slice(i + 1))] = {
              url: url(a.png[scale]),
              ...f.frame,
              ox: f.spriteSourceSize.x,
              oy: f.spriteSourceSize.y,
              sw: f.sourceSize.w,
              sh: f.sourceSize.h,
              sheetW: j.meta.size.w,
              sheetH: j.meta.size.h,
            };
            clips.set(clip, list);
          }
        }
        groups.set(group, clips);
      } catch (e) {
        console.warn('Không tải được atlas', group, e);
        // Không nhớ lần hỏng (mất mạng giữa chừng): lần vẽ sau hoặc khi có mạng lại thì tải tiếp.
        pending.delete(group);
        manifest = null;
      }
    })();
    pending.set(group, p);
  }
  return p;
}

/** Khung đầu của một clip/tranh đã tải (chưa tải hoặc không có → undefined). */
export const firstFrame = (group: string, clip: string): SFrame | undefined => groups.get(group)?.get(clip)?.find(Boolean);

/** Clip đầu tiên có trong atlas (theo thứ tự ưu tiên); chưa tải → null. */
export function pickClip(group: string, names: string[]): string | null {
  const g = groups.get(group);
  return g ? (names.find((n) => g.has(n)) ?? null) : null;
}

/** Giá trị đang áp dụng: công tắc đã tự chọn, chưa chọn thì theo máy. */
export const reducedMotion = () => loadSettings().reduceMotion;

export function useGroup(group: string): boolean {
  // Nhớ TÊN nhóm đã tải, không nhớ cờ đúng/sai: đổi nhóm (đổi giới, đổi pet) mà tải xong vẫn phải vẽ lại (K-260101-167).
  const [, setLoaded] = useState(groups.has(group) ? group : '');
  useEffect(() => {
    let live = true;
    void loadGroup(group).then(() => live && setLoaded(group));
    return () => void (live = false);
  }, [group]);
  return groups.has(group);
}

/** K-260101-172: nhóm đã tải xong cả ảnh — có JSON thôi thì nền CSS còn trống. */
const painted = new Set<string>();
const painting = new Map<string, Promise<boolean>>();
const loadImage = (url: string) =>
  new Promise((ok, no) => {
    const img = new Image();
    img.onload = ok;
    img.onerror = no;
    img.src = url;
  });
function paint(group: string): Promise<boolean> {
  let job = painting.get(group);
  if (!job) {
    job = (async () => {
      // Nghề thêm sau: chỉ tải đúng tờ đang xem (không kéo hình thú như `ensurePair`).
      if (isPair(group) && !(await ensurePair(group))) return false;
      await loadGroup(group);
      const urls = new Set([...(groups.get(group)?.values() ?? [])].flat().map((f) => f.url));
      if (!urls.size) return false;
      await Promise.all([...urls].map(loadImage));
      painted.add(group);
      return true;
    })()
      .catch((e) => (console.warn('Không tải được ảnh', group, e), false))
      .finally(() => painting.delete(group));
    painting.set(group, job);
  }
  return job;
}

/** K-260101-171: vào chơi thì nạp sẵn hình bé đang chơi (đọc lại khi đổi màn / đổi bé), mở Balo lần đầu không phải chờ. */
export function warmPlayingHero(app: Pick<App, 'store' | 'character'>) {
  let seen = '';
  app.store.subscribe((s) => {
    const at = `${s.screen} ${s.charId}`;
    if (at === seen) return;
    seen = at;
    const c = s.screen === 'playing' ? app.character : undefined;
    const group = c && charAtlas(c);
    if (group && !painted.has(group)) void paint(group);
  });
}

/** HP-5 / K-260101-172: nhóm để vẽ ngay. Hình không tải sẵn (cặp, nghề thêm sau) chưa về → hình gốc đúng nghề, chưa có nữa thì Hộ Vệ cùng giới. */
function useHeroGroup(group: string): string {
  const [, force] = useState(0);
  const late = isPair(group) || isLateHero(group);
  const base = baseAtlas(group);
  useEffect(() => {
    if (!late) return;
    let live = true;
    const load = () => {
      for (const g of new Set(isLateHero(base) ? [base, group] : [group])) if (!painted.has(g)) void paint(g).then((ok) => ok && live && force((n) => n + 1));
    };
    load();
    window.addEventListener('online', load);
    return () => {
      live = false;
      window.removeEventListener('online', load);
    };
  }, [group]);
  if (!late || painted.has(group)) return group;
  return !isLateHero(base) || painted.has(base) ? base : guardianLike(base);
}

const HERO = /^(guardian|ranger|mage|assassin|alchemist|beastmaster)_[mf]/;

/**
 * Một clip lặp. `names` = tên clip theo thứ tự ưu tiên; `silhouette` = bóng đen (tem chưa mở).
 * Hộp vuông `size` px theo khung gốc (128) — chân sprite luôn ở cùng chỗ giữa các clip.
 */
export function AtlasSprite({ group, names, size = 96, fps = 6, silhouette = false, loop = true, still = false, at = 0, testid }: { group: string; names: string[]; size?: number; fps?: number; silhouette?: boolean; loop?: boolean; still?: boolean; /** khung đứng yên khi `still` */ at?: number; testid?: string }) {
  const shown = useHeroGroup(group);
  const ready = useGroup(shown);
  const [i, setI] = useState(0);
  // Đổi nhân vật mà nhóm mới chưa đọc xong: giữ hình đang vẽ, không nháy khối chờ.
  const last = useRef('');
  if (ready) last.current = shown;
  const draw = ready || !HERO.test(shown) ? shown : last.current;
  const clip = pickClip(draw, names);
  const frames = clip ? groups.get(draw)!.get(clip)!.filter(Boolean) : [];
  const n = frames.length;
  useEffect(() => {
    setI(still ? at : 0);
    if (n < 2 || still || reducedMotion()) return;
    const t = setInterval(() => setI((k) => (loop ? (k + 1) % n : Math.min(k + 1, n - 1))), 1000 / fps);
    return () => clearInterval(t);
  }, [draw, clip, n, fps, loop, still]);
  const f = frames[Math.min(still ? at : i, n - 1)];
  const style = { width: `${size}px`, height: `${size}px` };
  if (!f) return <span class="asprite ph" style={style} data-testid={testid} />;
  const k = size / f.sw;
  return (
    <span class={`asprite ${silhouette ? 'sil' : ''}`} style={style} data-testid={testid} data-group={draw} data-clip={clip ?? ''} data-frame={i} aria-hidden="true">
      <span
        style={{
          position: 'absolute',
          left: `${f.ox * k}px`,
          top: `${f.oy * k}px`,
          width: `${f.w * k}px`,
          height: `${f.h * k}px`,
          backgroundImage: `url(${f.url})`,
          backgroundPosition: `${-f.x * k}px ${-f.y * k}px`,
          backgroundSize: `${f.sheetW * k}px ${f.sheetH * k}px`,
          backgroundRepeat: 'no-repeat',
        }}
      />
    </span>
  );
}
