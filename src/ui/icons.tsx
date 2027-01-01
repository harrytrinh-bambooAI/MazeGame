// Icon trong giao diện DOM lấy thẳng từ atlas của game (manifest) — không nhân đôi ảnh.
import { useEffect, useState } from 'preact/hooks';
import { iconFrames as frames, iconStyle, loadIconFrames, loadPairPortraits, onIconsLoaded } from '@/assets/iconFrames';
import type { Content, RarityId } from '@/content';
import type { ItemRecord } from '@/domain/records';
import { AtlasSprite } from './atlasSprite';
import { baseAtlas } from '@/assets/pairs';
import { heroAtlas } from '@/domain/character/look';

export function Icon({ atlas, frame, size = 40, title }: { atlas: string; frame: string; size?: number; title?: string }) {
  const [, force] = useState(0);
  useEffect(() => {
    const off = onIconsLoaded(() => force((n) => n + 1));
    void loadIconFrames();
    return off;
  }, []);
  // HP-5: khung chân dung của bé đổi nghề chưa tải / chưa xuất → chân dung nghề.
  const kid = atlas === 'icons_portraits' && /_(bo|sua|kem)$/.test(frame);
  useEffect(() => {
    if (kid) void loadPairPortraits();
  }, [kid]);
  const f = frames.get(`${atlas}/${frame}`) ?? (kid ? frames.get(`${atlas}/${baseAtlas(frame)}`) : undefined);
  const px = `${size}px`;
  if (frame.endsWith('.svg')) return <img class="icon" src={`${import.meta.env.BASE_URL}${frame}`} alt="" title={title} style={{ width: px, height: px }} />; // icon tab Trấn Phái (chiêu phụ)
  // K-596: icons_portraits chưa có khung Sát Thủ → lấy đầu từ atlas assassin_m/f (Dom), không để ô trống / hình nghề khác
  if (!f && atlas === 'icons_portraits' && frame.startsWith('assassin_')) {
    const g = /female|_f$/.test(frame) ? 'f' : 'm';
    return (
      <span class="icon" title={title} style={{ width: px, height: px, position: 'relative', overflow: 'hidden', display: 'inline-block', borderRadius: '50%' }}>
        <span style={{ position: 'absolute', left: `${-1.033 * size}px`, top: `${-0.417 * size}px` }}>
          <AtlasSprite group={heroAtlas('assassin', g)} names={['idle_down']} size={Math.round(size * 3)} />
        </span>
      </span>
    );
  }
  // Chiêu lớn T4 của Lối (`tal_<lối>_t4`) chưa có khung trong atlas → dùng hình tầng 4 của Lối, không để ô trống.
  const lane = !f && atlas === 'icons_skills' ? /^tal_(.+)_t4$/.exec(frame)?.[1] : undefined;
  if (lane) return <img class="icon" title={title} src={`icons/talent/${lane}_t4.svg`} alt="" style={{ width: px, height: px }} />;
  if (!f) return <span class="icon ph" style={{ width: px, height: px }} title={title} />;
  return <span class="icon" title={title} style={{ width: px, height: px, ...iconStyle(f, size) }} />;
}

/** Atlas icons_skills đã có khung này chưa (cho kitIconFrame: ưu tiên icon riêng của chiêu). */
export const hasSkillIcon = (frame: string): boolean => frames.has(`icons_skills/${frame}`);

export function itemIconFrame(content: Content, item: Pick<ItemRecord, 'templateId' | 'slot'>): string {
  const t = content.itemTemplates.get(item.templateId);
  return t?.icon ?? t?.weaponType ?? item.slot;
}

/** Hình của một Ô trống / nút lọc: atlas không có khung `weapon` và `ring2`, nên dùng vũ khí đầu của nghề và hình nhẫn. */
export function slotIconFrame(content: Content, slot: string, classId?: string): string {
  if (slot === 'weapon') return content.classes.get(classId as never)?.starterWeapon ?? 'sword';
  return slot === 'ring2' ? 'ring' : slot;
}

const CONSUMABLE_ICON: Record<string, string> = { hp_potion: 'potion_hp', mana_potion: 'potion_mana' };

export function stackIconFrame(content: Content, key: string): string {
  const [kind, id = ''] = key.split(':');
  if (kind === 'use') return CONSUMABLE_ICON[id] ?? id;
  if (kind === 'mat') {
    const m = content.materials.get(id);
    return m ? `mat_${m.regionId}_${m.kind}` : 'mat_forest_shard';
  }
  if (kind === 'rune') return `rune_${id}`;
  if (kind === 'book') return 'skill_book';
  if (kind === 'page') return 'book_page';
  return 'recipe_scroll';
}

export function RarityBadge({ content, rarity }: { content: Content; rarity: RarityId }) {
  const r = content.rarityById.get(rarity)!;
  return (
    <span class="rarity" style={{ color: r.color }}>
      <Icon atlas="icons_core" frame={`rarity_${rarity}`} size={16} />
      {r.name}
    </span>
  );
}

/** Icon "Chơi cùng" (DES-BAG-01 §3.1): 3 bé anh hùng cạnh nhau + sóng Wi-Fi. `portrait` = bản chân dung 256 (sảnh), mặc định glyph 96. */
export function CoopIcon({ size = 32, portrait = false }: { size?: number; portrait?: boolean }) {
  if (!portrait) return <Icon atlas="icons_ui" frame="coop" size={size} />; // ICON-01: frame mới; sảnh (portrait) giữ PNG 256 tới khi có bản lớn (DQ-IC-2)
  return <img class="coop-icon" src="icons/icon-choi-cung-256.png" width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}
