// Bộ sưu tập (B13): phần thưởng không có chỉ số — Sổ Tem Đường Về, kỷ vật, danh hiệu, ngoại hình pet, trang trí làng.
// Tất cả lưu bằng cờ nhân vật (story.json `grants.flags`): `item:*`, `title:*`, `outfit:*`, `pet_skin:*`, `deco:*`. Hàm thuần.
import type { Content } from '@/content';
import { HOLD_TITLE_FLAGS } from '../race';
import type { CharacterRecord } from '../records';
import type { StatModifier } from './stats';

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
  /** Thành tựu: mở khoá được thì cộng thuộc tính nhỏ (IN-17). */
  bonus: { stat: 'hp' | 'mana' | 'atk' | 'def'; value: number };
}

/** Bảng cộng thuộc tính khi mở khoá (IN-17), mỗi món một lần, cộng dồn: Tem +1 Phòng thủ · Kỷ vật +1 Tấn công · Ngoại hình pet +8 HP · Trang trí +4 Mana. */
export const ACHIEVEMENT_BONUS = {
  stamp: { stat: 'def', value: 1 },
  keep: { stat: 'atk', value: 1 },
  skin: { stat: 'hp', value: 8 },
  deco: { stat: 'mana', value: 4 },
} as const;
export const STAT_LABEL = { hp: 'HP', mana: 'Mana', atk: 'Tấn công', def: 'Phòng thủ' } as const;
export const bonusText = (b: Collectible['bonus']): string => `+${b.value} ${STAT_LABEL[b.stat]}`;

/** Tem mỗi vùng: có khi đã có Sổ Tem và thanh tẩy boss vùng đó (hoặc cờ tem riêng, vd tem Pha Lê của SQ-THU-02). */
export function stamps(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  const book = !!c.flags['item:stamp_book'];
  return content.regions
    .filter((r) => r.bossId)
    .map((r) => {
      const short = r.id === 'crystal_mine' ? 'crystal' : r.id === 'mist_swamp' ? 'mist' : r.id === 'gear_citadel' ? 'gear' : r.id === 'sun_moon_castle' ? 'sunmoon' : r.id;
      const owned = book && (!!c.flags[`boss:${r.bossId}`] || !!c.flags[`item:stamp_${short}`]);
      return { id: `stamp_${short}`, name: `Tem ${r.name}`, icon: `stamp_${short}`, owned, bonus: ACHIEVEMENT_BONUS.stamp, how: book ? `Thanh tẩy ${r.bossName ?? 'boss vùng'}` : 'Cần Sổ Tem Đường Về trước' };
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
  return KEEPSAKES.map((k) => ({ id: k.flag, name: k.name, icon: k.icon, owned: !!c.flags[k.flag], bonus: ACHIEVEMENT_BONUS.keep, how: sourceOf(content, k.flag, k.how) }));
}

const DECOS: { id: string; name: string; how: string }[] = [
  { id: 'loi_ve', name: 'Tranh "Lối Về"', how: 'Nhiệm vụ phụ Sổ Tem (Thành Cổ)' },
  { id: 'mailbox', name: 'Hòm thư làng', how: 'Nhiệm vụ phụ Sổ Tem (Lâu Đài)' },
  { id: 'lamp_nest', name: 'Tổ đèn', how: 'Nhiệm vụ pet cuối' },
];

export function decos(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  return DECOS.map((d) => ({ id: d.id, name: d.name, icon: `deco_${d.id}`, owned: !!c.flags[`deco:${d.id}`], bonus: ACHIEVEMENT_BONUS.deco, how: sourceOf(content, `deco:${d.id}`, d.how) }));
}

export function petSkins(content: Content, c: Pick<CharacterRecord, 'flags'>): Collectible[] {
  return content.pets.skins.map((s) => ({ id: s.id, name: s.name, icon: `skin_${s.id}`, owned: !!c.flags[s.flag], bonus: ACHIEVEMENT_BONUS.skin, how: sourceOf(content, s.flag, 'Nhiệm vụ của bạn đồng hành') }));
}

/** Cờ danh hiệu của năm nhiệm vụ đội (PD-1067), theo mã nhiệm vụ; dữ liệu nhiệm vụ phải cấp đúng cờ này. */
export const COOP_TITLE_FLAGS = {
  coop_forest: 'title:giu_den',
  coop_mine: 'title:dan_xe',
  coop_swamp: 'title:noi_cau',
  coop_citadel: 'title:neo_tuong',
  coop_castle: 'title:xoay_guong',
} as const;
const COOP_TITLES: readonly (readonly [flag: string, name: string])[] = [
  [COOP_TITLE_FLAGS.coop_forest, 'Người Thắp Hai Đèn'],
  [COOP_TITLE_FLAGS.coop_mine, 'Người Dẫn Xe'],
  [COOP_TITLE_FLAGS.coop_swamp, 'Người Nối Cầu'],
  [COOP_TITLE_FLAGS.coop_citadel, 'Người Neo Tường'],
  [COOP_TITLE_FLAGS.coop_castle, 'Người Xoay Gương'],
];

/** Danh hiệu ngoài bảng kỷ vật (không cộng chỉ số). Mục tiêu là hiện khi đã có; chưa có thì không nhắc (trò chưa mở không lộ trước). */
const TITLES: readonly (readonly [flag: string, name: string])[] = [
  ['title:nguoi_chuyen_thu', 'Người Đưa Thư'],
  [HOLD_TITLE_FLAGS.gate, 'Người Giữ Cổng'],
  [HOLD_TITLE_FLAGS.lamp, 'Người Giữ Đèn'],
  ...COOP_TITLES,
];
export const earnedTitles = (c: Pick<CharacterRecord, 'flags'>): { id: string; name: string; icon: string }[] => TITLES.filter(([f]) => c.flags[f]).map(([id, name]) => ({ id, name, icon: 'title_badge' }));

/** Danh hiệu đang có (hiện dưới tên ở màn chọn người chơi). */
export function titleOf(c: Pick<CharacterRecord, 'flags'>): string | null {
  if (c.flags['title:nguoi_mo_loi']) return 'Người Mở Lối';
  if (c.flags['title:nguoi_chuyen_thu']) return 'Người Đưa Thư'; // US-090-10 (PD-486): quà L5, không phải kỷ vật nên không cộng chỉ số
  if (c.flags[HOLD_TITLE_FLAGS.gate]) return 'Người Giữ Cổng'; // US-102 (PD-934): xếp cuối, cũng không cộng chỉ số
  if (c.flags[HOLD_TITLE_FLAGS.lamp]) return 'Người Giữ Đèn'; // US-102D: sau Giữ Cổng (AC-102D-6-1)
  return COOP_TITLES.find(([f]) => c.flags[f])?.[1] ?? null; // thẻ 277: nhiệm vụ đội xếp sau cùng
}

/** Thuộc tính cộng từ thành tựu đã mở (IN-17) — đưa vào `characterStats` (⚡ Chiến lực). Chưa có cờ nào → rỗng, nên n=1 golden không đổi. */
export function achievementMods(content: Content, c: Pick<CharacterRecord, 'flags'>): StatModifier[] {
  return [...stamps(content, c), ...keepsakes(content, c), ...petSkins(content, c), ...decos(content, c)]
    .filter((x) => x.owned)
    .map((x) => ({ stat: x.bonus.stat, kind: 'flat' as const, value: x.bonus.value, source: `ach:${x.id}` }));
}
