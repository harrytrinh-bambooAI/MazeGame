// Nạp manifest + atlas theo bundle, tạo animation Phaser từ clip. Thiếu ảnh thì dùng hình tạm
// (game vẫn chạy được trước khi art xong).
import Phaser from 'phaser';
import { hashedUrl } from '@/assets/assetUrl';
import { baseAtlas, ensurePair, isLateHero, isPair, PAIR_PORTRAITS, pairReady, withPairs } from '@/assets/pairs';
import { guardianLike } from '@/domain/character/look';
import type { AnimClip, AssetManifest } from '@/assets/types';
import { ClassId } from '@/content/schemas';
import { RES } from '../config';

const MANIFEST_KEY = 'asset-manifest';
const loadedBundles = new Set<string>();

export function getManifest(scene: Phaser.Scene): AssetManifest | undefined {
  const m = scene.cache.json.get(MANIFEST_KEY) as AssetManifest | undefined;
  return m && withPairs(m); // HP-2: cặp tải xong thì có mặt trong sổ đang dùng
}

const REGISTRY_KEY = 'asset-registry';
interface RegistrySet {
  key: string;
  png: Record<string, { path: string; hash: string }>;
  json: Record<string, { path: string; hash: string }>;
  frames: Record<string, number>;
}
interface Registry {
  version: string;
  sets: RegistrySet[];
  files: Record<string, string>;
}
const getRegistry = (scene: Phaser.Scene) => scene.cache.json.get(REGISTRY_KEY) as Registry | undefined;
const assetUrl = (scene: Phaser.Scene, rel: string, retry = false) => hashedUrl(getRegistry(scene)?.files, rel, retry);

/** Tải manifest clip + sổ tài nguyên (bản build; network-first nhờ sw). `onReady` gọi khi cả hai xong (sổ lỗi/không có thì vẫn chạy, không kiểm). */
export function preloadManifest(scene: Phaser.Scene, onReady: () => void) {
  const need = import.meta.env.PROD ? 2 : 1;
  let n = 0;
  const done = () => ++n === need && onReady();
  scene.load.json(MANIFEST_KEY, 'assets/manifest.json');
  scene.load.once(`filecomplete-json-${MANIFEST_KEY}`, done);
  if (!import.meta.env.PROD) return;
  scene.load.json(REGISTRY_KEY, 'assets/asset-manifest.json');
  scene.load.once(`filecomplete-json-${REGISTRY_KEY}`, done);
  scene.load.on('loaderror', (f: Phaser.Loader.File) => f.key === REGISTRY_KEY && done());
}

/** B-293: đếm frame từng bộ atlas đã nạp; lệch sổ → xoá bộ đó khỏi cache trình duyệt, ghi 1 dòng cảnh báo, tải lại đúng bộ (1 lần). */
const retried = new Set<string>();
function verifyAtlases(scene: Phaser.Scene) {
  const reg = getRegistry(scene);
  const m = getManifest(scene);
  if (!reg || !m) return;
  const scale = String(RES) as '1' | '2';
  const bad = reg.sets.filter((a) => scene.textures.exists(a.key) && scene.textures.get(a.key).getFrameNames().length !== a.frames[scale] && !retried.has(a.key));
  if (!bad.length) return;
  for (const a of bad) {
    retried.add(a.key);
    console.warn(`[asset-manifest] ${a.key}: ${scene.textures.get(a.key).getFrameNames().length} frame ≠ ${a.frames[scale]} theo sổ ${reg.version} → xoá cache và tải lại`);
  }
  void (async () => {
    const base = new URL('.', location.href).pathname; // đường dẫn cache so theo gốc phát hành, không theo gốc máy chủ
    const paths = new Set(bad.flatMap((a) => [a.png[scale]!.path, a.json[scale]!.path]));
    try {
      if ('caches' in self)
        for (const k of await caches.keys()) {
          const c = await caches.open(k);
          for (const r of await c.keys()) if (paths.has(new URL(r.url).pathname.slice(base.length))) await c.delete(r);
        }
    } catch {
      /* xoá cache lỗi: vẫn tải lại bằng đường dẫn có retry */
    }
    dropTextures(scene, m, bad.map((a) => a.key)); // bỏ texture sau khi cache đã xoá xong (lỗi cũng đi tiếp)
    for (const a of bad) scene.load.atlas(a.key, assetUrl(scene, m.atlases.find((x) => x.key === a.key)!.png[scale], true), assetUrl(scene, m.atlases.find((x) => x.key === a.key)!.json[scale], true));
    scene.load.once('complete', () => createAnimations(scene));
    scene.load.start();
  })();
}

/** S99-05: hình chỉ bé Người Gọi Thú dùng (fx_beastmaster, icons_skills_beastmaster, icons_items_beastmaster) — bé nghề khác không tải. */
const isBeastOnly = (g: string) => /^(fx|icons_skills|icons_items)_beastmaster$/.test(g);
/** Nhóm để quyết định nạp: atlas riêng của nghề nằm chung nhóm tên khung (icons_skills…) thì xét theo khoá của nó. */
const lazyGroup = (a: { key: string; group?: string }) => (isBeastOnly(a.key) ? a.key : (a.group ?? a.key));

/** K-831: cả nghề ẩn (assassin, alchemist, beastmaster + hình thú `beasts`) — chỉ nạp khi trong màn có bé cần.
 * B-278: atlas anh hùng 3 nghề × 2 giới (+ hiệu ứng riêng Cung thủ) nặng ~160 MB @2x nên KHÔNG nạp cùng core; MazeScene nạp đúng nghề đang chơi.
 * K-396: các trang `fx_skills` (~90 MB @2x) và 4 atlas pet (~7 MB mỗi con) cũng thế: chỉ nạp phần của nghề / pet đang dùng (xem queueHeroAtlases). */
// K-869: tên nghề sinh từ ClassId, thêm nghề mới không phải sửa ở đây.
const CLASSES = ClassId.options.join('|');
// Cả cặp bé + nghề (`mage_f_sua`, bundle hero_pairs).
const HERO_ATLAS = new RegExp(`^(${CLASSES})_[mf](_(bo|sua|kem))?$`);
const KIT_CLIP = new RegExp(`\\.kit_(${CLASSES})_`);
const isHeroGroup = (g: string) => HERO_ATLAS.test(g) || g === 'beasts' || isBeastOnly(g) || g === 'fx_skills_ranger' || g === 'fx_skills' || (g.startsWith('pet_') && g !== 'pet_skins');

/** Trả texture + xoá clip dùng nó (AnimationFrame giữ Frame cũ; nạp lại thì createAnimations dựng clip mới). */
function dropTextures(scene: Phaser.Scene, m: AssetManifest, keys: readonly string[]) {
  const gone = new Set(keys.filter((k) => scene.textures.exists(k)));
  for (const k of gone) scene.textures.remove(k);
  for (const c of m.clips) if (gone.has(c.atlas)) scene.anims.remove(c.key);
}

/** Xếp hàng tải các atlas của một bundle (gọi trong preload hoặc trước load.start()). Rời vùng cũ → trả texture vùng cũ (iOS hết bộ nhớ).
 * US-090: `skinAtlas` = atlas tile của bộ map đang dùng (bundle riêng `neon_<vùng>`); nạp thêm cạnh bundle vùng (vẫn giữ Gốc để thiếu khung thì lấy khung Gốc), chỉ bộ này, bộ khác bị trả.
 * K-396: `withBoss` = false (mê cung sinh tự động / chạy nhanh / đua: không có boss) → không nạp atlas `boss_*` của vùng (~40–55 MB @2x), đang nạp thì trả. */
export function queueBundle(scene: Phaser.Scene, bundle: string, skinAtlas?: string, withBoss = true): boolean {
  const m = getManifest(scene);
  if (!m) return false;
  const skinBundle = skinAtlas ? Object.keys(m.bundles).find((b) => b !== 'core' && m.bundles[b]!.includes(skinAtlas)) : undefined;
  if (bundle !== 'core') {
    for (const old of [...loadedBundles]) {
      if (old === 'core' || old === bundle || old === skinBundle) continue;
      dropTextures(scene, m, m.bundles[old] ?? []);
      loadedBundles.delete(old);
    }
  }
  const scale = String(RES) as '1' | '2';
  let queued = false;
  for (const b of [bundle, ...(skinBundle ? [skinBundle] : [])]) {
    for (const key of m.bundles[b] ?? []) {
      const a = m.atlases.find((x) => x.key === key);
      if (!a) continue;
      if (b === 'core' && isHeroGroup(lazyGroup(a))) continue;
      if (!withBoss && (a.group ?? a.key).startsWith('boss_')) {
        dropTextures(scene, m, [key]);
        continue;
      }
      if (scene.textures.exists(key)) continue;
      scene.load.atlas(key, assetUrl(scene, a.png[scale]), assetUrl(scene, a.json[scale]));
      queued = true;
    }
    loadedBundles.add(b);
  }
  return queued;
}

/** Nạp atlas anh hùng theo nghề_giới cần dùng (vd "ranger_f"); `all` (chơi chung: bạn vào giữa ván) = đủ 6 + mọi pet. Nghề / pet không cần mà đang nạp → trả lại (`keep` = nạp bù giữa ván: không trả gì). `petId` = pet đang theo (rỗng = không pet). */
export function queueHeroAtlases(scene: Phaser.Scene, want: readonly string[] | 'all', petId?: string | null | readonly (string | null | undefined)[], keep = false, queue: (p: AtlasFile) => unknown = (p) => scene.load.atlas(p.key, p.png, p.json)) {
  const m = getManifest(scene);
  if (!m) return;
  const scale = String(RES) as '1' | '2';
  // Có bé đã đổi nghề trong màn → kèm tờ chân dung cặp (HUD); chưa tải xong thì HeroArt gắn sau.
  const pairFaces = want !== 'all' && want.some(isPair) && pairReady(PAIR_PORTRAITS);
  // HP-3: cặp chưa tải xong → cảnh nạp hình gốc đúng nghề, cặp tải ở nền (HeroArt thay sau). Cảnh không chờ mạng.
  if (want !== 'all') want = [...new Set(want.map((w) => (!isPair(w) || pairReady(w) ? w : (void ensurePair(w), baseAtlas(w)))))];
  // K-260101-168: hình nghề thêm sau có thể chưa tải được (tạo bé lúc mất mạng) → kèm Hộ Vệ (luôn có sẵn) làm hình lùi, không vẽ khối màu.
  if (want !== 'all') want = [...new Set(want.flatMap((w) => (isLateHero(baseAtlas(w)) && !pairReady(w) && !pairReady(baseAtlas(w)) ? [w, guardianLike(baseAtlas(w))] : [w])))];
  const need = (g: string) => want === 'all' || want.includes(g) || (g === 'fx_skills_ranger' && want.some((w) => w.startsWith('ranger_'))) || ((isBeastOnly(g) || g === 'beasts') && want.some((w) => w.startsWith('beastmaster_'))) || (typeof petId === 'object' && petId ? petId.some((p) => g === `pet_${p}`) : g === `pet_${petId}`);
  // Trang fx_skills: có chiêu chung (không `kit_<nghề>_`) → luôn nạp; chỉ có chiêu riêng → nạp khi một nghề trong đó đang chơi.
  const pageNeeded = (key: string) => {
    if (want === 'all') return true;
    for (const c of m.clips) {
      if (c.atlas !== key) continue;
      const cls = KIT_CLIP.exec(c.key)?.[1];
      if (!cls || want.some((w) => w.startsWith(`${cls}_`))) return true;
    }
    return false;
  };
  const drop: string[] = [];
  const pairs = m.bundles['hero_pairs'] ?? [];
  for (const key of [...(m.bundles['core'] ?? []), ...pairs]) {
    const a = m.atlases.find((x) => x.key === key);
    const g = a ? lazyGroup(a) : '';
    if (!a || !isHeroGroup(g)) continue;
    // `all` = đủ hình gốc; cặp chỉ nạp khi có bé cần.
    if (g === 'fx_skills' ? !pageNeeded(key) : !need(g) || (want === 'all' && pairs.includes(key))) drop.push(key);
    else if (!scene.textures.exists(key)) queue({ key, png: assetUrl(scene, a.png[scale]), json: assetUrl(scene, a.json[scale]) });
  }
  if (pairFaces)
    for (const a of m.atlases) if ((a.group ?? a.key) === PAIR_PORTRAITS && !scene.textures.exists(a.key)) queue({ key: a.key, png: assetUrl(scene, a.png[scale]), json: assetUrl(scene, a.json[scale]) });
  if (!keep) dropTextures(scene, m, drop);
}

/** Cặp bé + nghề đang nằm trong bộ nhớ (tên nhóm). */
export function loadedPairs(scene: Phaser.Scene): string[] {
  const m = getManifest(scene);
  const pages = (m?.bundles['hero_pairs'] ?? []).filter((k) => scene.textures.exists(k));
  return [...new Set(pages.map((k) => m!.atlases.find((a) => a.key === k)!.group ?? k))];
}

/** Trả texture + clip của các hình anh hùng (tên nhóm). Người gọi bảo đảm không còn sprite nào đang vẽ chúng. */
export function dropHeroGroups(scene: Phaser.Scene, groups: readonly string[]) {
  const m = getManifest(scene);
  if (m) dropTextures(scene, m, m.atlases.filter((a) => groups.includes(a.group ?? a.key)).map((a) => a.key));
}

/** K-260101-189: preload của cảnh. Tờ của nghề thêm sau chưa tải xong thì KHÔNG xếp vào hàng đợi (cảnh khỏi đứng chờ mạng); `queueHeroAtlases` đã kèm Hộ Vệ làm hình lùi và vẫn xét trang chiêu theo nghề thật. */
export function queueSceneHeroes(scene: Phaser.Scene, want: readonly string[] | 'all', petId: Parameters<typeof queueHeroAtlases>[2]) {
  queueHeroAtlases(scene, want, petId, false, (p) => {
    const g = p.key.replace(/-\d+$/, '');
    const waiting = g === 'beasts' || g === 'fx_beastmaster' ? !pairReady('beastmaster_m') && !pairReady('beastmaster_f') : isLateHero(g) && !pairReady(g);
    if (!waiting) scene.load.atlas(p.key, p.png, p.json);
  });
}

export interface AtlasFile {
  key: string;
  png: string;
  json: string;
}

/** Nạp atlas GIỮA ván: tải và giải nén xong (ngoài luồng vẽ) mới gắn vào game, không qua hàng đợi của cảnh (TECH-100-PAIR-LOAD 2.3).
 * `wanted` hỏi lại ngay trước khi gắn: đổi cảnh, đổi ý hay bé đã rời thì thôi. Ném lỗi khi tệp không tải được. */
export async function attachAtlases(scene: Phaser.Scene, files: readonly AtlasFile[], wanted: () => boolean): Promise<boolean> {
  const pages = await Promise.all(
    files.map(async (a) => {
      const img = new Image();
      img.src = a.png;
      const [json] = await Promise.all([fetch(a.json).then((r) => r.json() as Promise<object>), img.decode()]);
      return { key: a.key, img, json };
    }),
  );
  if (!wanted()) return false;
  for (const p of pages) if (!scene.textures.exists(p.key)) scene.textures.addAtlas(p.key, p.img, p.json);
  createAnimations(scene);
  return true;
}

/** Nạp một cặp bé + nghề giữa ván; không có trong sổ thì false. */
export async function attachPair(scene: Phaser.Scene, name: string, wanted: () => boolean): Promise<boolean> {
  const scale = String(RES) as '1' | '2';
  const files = (getManifest(scene)?.atlases ?? [])
    .filter((a) => (a.group ?? a.key) === name)
    .map((a) => ({ key: a.key, png: assetUrl(scene, a.png[scale]), json: assetUrl(scene, a.json[scale]) }));
  return files.length > 0 && attachAtlases(scene, files, wanted);
}

/** K-260101-189: gắn hình một nghề thêm sau (kèm hình thú) GIỮA ván, sau khi `ensurePair` xong. */
export async function attachLateHero(scene: Phaser.Scene, name: string, wanted: () => boolean): Promise<boolean> {
  const scale = String(RES) as '1' | '2';
  const groups = name.startsWith('beastmaster_') ? [name, 'beasts', 'fx_beastmaster'] : [name];
  const files = (getManifest(scene)?.atlases ?? [])
    .filter((a) => groups.includes(a.group ?? a.key) && !scene.textures.exists(a.key))
    .map((a) => ({ key: a.key, png: assetUrl(scene, a.png[scale]), json: assetUrl(scene, a.json[scale]) }));
  return files.length > 0 && attachAtlases(scene, files, wanted);
}

/** Tờ tải khi cần (Bệ, bù nhìn): tải ở nền rồi gắn vào cảnh đang mở, xong thì gọi `done`. Không chặn, mất mạng thì thôi. */
export function whenLazy(scene: Phaser.Scene, name: string, done: () => void) {
  if (scene.textures.exists(name)) return done();
  let gone = false;
  const leave = () => void (gone = true);
  scene.events.once('shutdown', leave);
  ensurePair(name)
    .then((ok) => ok && !gone && attachPair(scene, name, () => !gone))
    .then((ok) => ok && !gone && done())
    .catch((e) => console.warn(`[hình] không gắn được ${name}`, e))
    .finally(() => scene.events.off('shutdown', leave));
}

/** Tạo animation cho mọi clip có atlas đã nạp. Gọi lại an toàn. */
export function createAnimations(scene: Phaser.Scene) {
  const m = getManifest(scene);
  if (!m) return;
  verifyAtlases(scene);
  for (const clip of m.clips) {
    if (scene.anims.exists(clip.key) || !scene.textures.exists(clip.atlas)) continue;
    scene.anims.create({
      key: clip.key,
      frames: clip.frames.map((frame) => ({ key: clip.atlas, frame })),
      frameRate: clip.fps,
      repeat: clip.loop ? -1 : 0,
    });
  }
}

export function clip(scene: Phaser.Scene, key: string): AnimClip | undefined {
  return getManifest(scene)?.clips.find((c) => c.key === key);
}

/** Tìm atlas chứa khung tile/icon theo nhóm (atlas có thể bị chia trang). */
export function frameSource(scene: Phaser.Scene, group: string, frame: string): { key: string; frame: string } | null {
  const m = getManifest(scene);
  for (const a of m?.atlases ?? []) {
    if ((a.group ?? a.key) !== group || !scene.textures.exists(a.key)) continue;
    if (scene.textures.get(a.key).has(frame)) return { key: a.key, frame };
  }
  return null;
}

/** Hình tạm vẽ bằng Graphics — dùng khi chưa có atlas. Kích thước ở 1×, vẽ theo RES. */
export function makePlaceholders(scene: Phaser.Scene) {
  const tex = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({}, false);
    g.setScale(RES);
    draw(g);
    g.generateTexture(key, w * RES, h * RES);
    g.destroy();
  };
  tex('ph_actor', 48, 64, (g) => {
    g.fillStyle(0x2f6bff).fillRoundedRect(8, 8, 32, 48, 10);
    g.fillStyle(0x2de2ff).fillRect(14, 18, 20, 6);
  });
  tex('ph_enemy', 48, 48, (g) => {
    g.fillStyle(0x4a6b3a).fillRoundedRect(4, 8, 40, 32, 10);
    g.fillStyle(0xff3b3b).fillCircle(16, 20, 4).fillCircle(32, 20, 4);
  });
  tex('ph_dot', 16, 16, (g) => g.fillStyle(0xffffff).fillCircle(8, 8, 8));
  tex('ph_spark', 8, 8, (g) => g.fillStyle(0xffffff).fillRect(0, 0, 8, 8));
  tex('ph_shadow', 48, 16, (g) => g.fillStyle(0x000000, 0.35).fillEllipse(24, 8, 44, 14));
}
