// Bộ sưu tập (B13): phần thưởng không có chỉ số — Sổ Tem Đường Về, kỷ vật, danh hiệu, ngoại hình pet, trang trí làng.
// Tất cả lưu bằng cờ nhân vật (story.json `grants.flags`): `item:*`, `title:*`, `outfit:*`, `pet_skin:*`, `deco:*`. Hàm thuần.
import type { Content } from '@/content';
import type { CharacterRecord } from '../records';

/** Nhiệm vụ cốt truyện trao cờ này (để gợi ý "làm nhiệm vụ X"); không có → `fallback`. */
export function sourceOf(content: Content, flag: string, fallback: string): string {
  const q = content.story.quests.find((x) => x.grants.flags?.includes(flag));
  return q ? `Nhiệm vụ "${q.title}"` : fallback;
}

export interface Collectible {
  id: string;
  name: string;
  /** Khung icon trong atlas icons_items. */
  icon: string;
  owned: boolean;
  /** Cách có (gợi ý khi chưa có). */
  how: string;
}

/** Tem mỗi vùng: có khi đã có Sổ Tem và thanh tẩy boss vùng đó (hoặc cờ tem riêng, vd tem Pha Lê của SQ-THU-02). */
export function stamps(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  const book = !!c.flags['item:stamp_book'];
  return content.regions
    .filter((r) => r.bossId)
    .map((r) => {
      const short = r.id === 'crystal_mine' ? 'crystal' : r.id === 'mist_swamp' ? 'mist' : r.id === 'gear_citadel' ? 'gear' : r.id === 'sun_moon_castle' ? 'sunmoon' : r.id;
      const owned = book && (!!c.flags[`boss:${r.bossId}`] || !!c.flags[`item:stamp_${short}`]);
      return { id: `stamp_${short}`, name: `Tem ${r.name}`, icon: `stamp_${short}`, owned, how: book ? `Thanh tẩy ${r.bossName ?? 'boss vùng'}` : 'Cần Sổ Tem Đường Về trước' };
    });
}

const KEEPSAKES: { flag: string; name: string; icon: string; how: string }[] = [
  { flag: 'item:stamp_book', name: 'Sổ Tem Đường Về', icon: 'stamp_book', how: 'Nhiệm vụ phụ "Sổ Tem" (Rừng)' },
  { flag: 'item:compass', name: 'La Bàn Năm Nhịp', icon: 'compass', how: 'Nhiệm vụ chính đầu tiên' },
  { flag: 'item:souvenir_map', name: 'Mảnh bản đồ lưu niệm', icon: 'souvenir_map', how: 'Nhiệm vụ phụ bản đồ' },
  { flag: 'item:cart_tag', name: 'Thẻ tên xe hàng', icon: 'cart_tag', how: 'Nhiệm vụ buôn của Cô Bông' },
  { flag: 'title:nguoi_mo_loi', name: 'Danh hiệu Người Mở Lối', icon: 'title_badge', how: 'Hoàn tất chiến dịch (EP01)' },
  { flag: 'outfit:festival', name: 'Trang phục lễ hội', icon: 'outfit_festival', how: 'Hoàn tất chiến dịch (EP01)' },
];

export function keepsakes(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  return KEEPSAKES.map((k) => ({ id: k.flag, name: k.name, icon: k.icon, owned: !!c.flags[k.flag], how: sourceOf(content, k.flag, k.how) }));
}

const DECOS: { id: string; name: string; how: string }[] = [
  { id: 'loi_ve', name: 'Tranh "Lối Về"', how: 'Nhiệm vụ phụ Sổ Tem (Thành Cổ)' },
  { id: 'mailbox', name: 'Hòm thư làng', how: 'Nhiệm vụ phụ Sổ Tem (Lâu Đài)' },
  { id: 'lamp_nest', name: 'Tổ đèn', how: 'Nhiệm vụ pet cuối' },
];

export function decos(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  return DECOS.map((d) => ({ id: d.id, name: d.name, icon: `deco_${d.id}`, owned: !!c.flags[`deco:${d.id}`], how: sourceOf(content, `deco:${d.id}`, d.how) }));
}

export function petSkins(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  return content.pets.skins.map((s) => ({ id: s.id, name: s.name, icon: `skin_${s.id}`, owned: !!c.flags[s.flag], how: sourceOf(content, s.flag, 'Nhiệm vụ của bạn đồng hành') }));
}

/** Danh hiệu đang có (hiện dưới tên ở màn chọn người chơi). */
export function titleOf(c: Pick<CharacterRecord, 'flags'>): string | null {
  return c.flags['title:nguoi_mo_loi'] ? 'Người Mở Lối' : null;
}
