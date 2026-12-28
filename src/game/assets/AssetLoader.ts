// Nạp manifest + atlas theo bundle, tạo animation Phaser từ clip. Thiếu ảnh thì dùng hình tạm
// (game vẫn chạy được trước khi art xong).
import Phaser from 'phaser';
import type { AnimClip, AssetManifest } from '@/assets/types';
import { RES } from '../config';

const MANIFEST_KEY = 'asset-manifest';
const loadedBundles = new Set<string>();

export function getManifest(scene: Phaser.Scene): AssetManifest | undefined {
  return scene.cache.json.get(MANIFEST_KEY) as AssetManifest | undefined;
}

export function preloadManifest(scene: Phaser.Scene) {
  scene.load.json(MANIFEST_KEY, 'assets/manifest.json');
}

/** B-278: atlas anh hùng 3 nghề × 2 giới (+ hiệu ứng riêng Cung thủ) nặng ~160 MB @2x nên KHÔNG nạp cùng core; MazeScene nạp đúng nghề đang chơi. */
const isHeroGroup = (g: string) => /^(guardian|mage|ranger)_[mf]$/.test(g) || g === 'fx_skills_ranger';

/** Trả texture + xoá clip dùng nó (AnimationFrame giữ Frame cũ; nạp lại thì createAnimations dựng clip mới). */
function dropTextures(scene: Phaser.Scene, m: AssetManifest, keys: readonly string[]) {
  const gone = new Set(keys.filter((k) => scene.textures.exists(k)));
  for (const k of gone) scene.textures.remove(k);
  for (const c of m.clips) if (gone.has(c.atlas)) scene.anims.remove(c.key);
}

/** Xếp hàng tải các atlas của một bundle (gọi trong preload hoặc trước load.start()). Rời vùng cũ → trả texture vùng cũ (iOS hết bộ nhớ). */
export function queueBundle(scene: Phaser.Scene, bundle: string): boolean {
  const m = getManifest(scene);
  if (!m || loadedBundles.has(bundle)) return false;
  if (bundle !== 'core') {
    for (const old of [...loadedBundles]) {
      if (old === 'core' || old === bundle) continue;
      dropTextures(scene, m, m.bundles[old] ?? []);
      loadedBundles.delete(old);
    }
  }
  const scale = String(RES) as '1' | '2';
  for (const key of m.bundles[bundle] ?? []) {
    const a = m.atlases.find((x) => x.key === key);
    if (!a || scene.textures.exists(key)) continue;
    if (bundle === 'core' && isHeroGroup(a.group ?? a.key)) continue;
    scene.load.atlas(key, `assets/${a.png[scale]}`, `assets/${a.json[scale]}`);
  }
  loadedBundles.add(bundle);
  return true;
}

/** Nạp atlas anh hùng theo nghề_giới cần dùng (vd "ranger_f"); `all` (chơi chung: bạn vào giữa ván) = đủ 6. Nghề không cần mà đang nạp → trả lại. */
export function queueHeroAtlases(scene: Phaser.Scene, want: readonly string[] | 'all') {
  const m = getManifest(scene);
  if (!m) return;
  const scale = String(RES) as '1' | '2';
  const need = (g: string) => want === 'all' || want.includes(g) || (g === 'fx_skills_ranger' && want.some((w) => w.startsWith('ranger_')));
  const drop: string[] = [];
  for (const key of m.bundles['core'] ?? []) {
    const a = m.atlases.find((x) => x.key === key);
    const g = a?.group ?? a?.key ?? '';
    if (!a || !isHeroGroup(g)) continue;
    if (!need(g)) drop.push(key);
    else if (!scene.textures.exists(key)) scene.load.atlas(key, `assets/${a.png[scale]}`, `assets/${a.json[scale]}`);
  }
  dropTextures(scene, m, drop);
}

/** Tạo animation cho mọi clip có atlas đã nạp. Gọi lại an toàn. */
export function createAnimations(scene: Phaser.Scene) {
  const m = getManifest(scene);
  if (!m) return;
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
