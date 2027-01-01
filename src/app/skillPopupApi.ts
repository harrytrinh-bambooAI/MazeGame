// Nội dung + cổng gọi pop-up mô tả chiêu (DES-SKILL-01). Lớp app: không Preact/Phaser — HUD (game) và màn hình (ui) dùng chung;
// phần vẽ nằm ở ui/skillPopup.tsx và tự đăng ký qua setSkillPopupImpl khi giao diện được nạp.
import type { Content, SkillDef } from '@/content';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';

export interface PopupInfo {
  /** id chiêu, hoặc `atk_<vũ khí>` cho đòn J, hoặc `locked_<phím>`. */
  id: string;
  /** Khung trong atlas icons_skills. */
  frame: string;
  name: string;
  desc: string;
  /** Màu viền (màu lớp; khoá = xám). */
  color: string;
  mana?: number;
  cdSec?: number;
  /** Số giây hồi chiêu còn lại (>0 → thay số gốc). */
  cdLeftSec?: number;
  manaLow?: boolean;
  /** Khoá: cấp mở. */
  lockLevel?: number;
  variant?: boolean;
  /** Cấp mở chiêu (progression / chiêu mốc) và bậc sách (1–3), nếu biết. */
  lvl?: number;
  tier?: number;
  /** Hệ (chiêu mốc nghề): tên + màu. */
  elem?: { name: string; color: string };
  /** Kiểu chiêu: biểu tượng + chữ ngắn (Bắn xa, Vùng, Khiên…). */
  kind?: string;
  /** Dòng chi tiết dựng từ params: sát thương (số thực theo Công), hiệu ứng + thời gian… Icon đứng đầu mỗi dòng. */
  lines?: string[];
  /** Mẹo một câu ngắn. */
  tip?: string;
}

export type PopupPlace =
  | { kind: 'above'; rect: { x: number; y: number; w: number; h: number } }
  | { kind: 'corner'; rest: Rect; cluster: Rect; lefty: boolean };
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const HOVER_MS = 400;
export const HOLD_MS = 500;
export const GRACE_MS = 300;
export const HIDE_AFTER_HOLD_MS = 1500;
const CLASS_COLOR: Record<string, string> = { guardian: '#2de2ff', ranger: '#9bff3c', mage: '#ffd23f', assassin: '#b9a7ff', alchemist: '#FF4F9A', beastmaster: '#E8A43A' };
export const LOCK_COLOR = '#8C97AD';

/** Công của nhân vật theo đồ đang mặc (cho số sát thương trong pop-up ở màn kỹ năng / balo). */
export function popupAtk(content: Content, character: Parameters<typeof characterStats>[1], items: Parameters<typeof characterStats>[2]): number {
  return characterStats(content, { ...character, classKit: CLASS_KIT_LIVE }, items).atk;
}

/** Mô tả ngắn: `descShort` (≤ 12 từ) nếu có, thiếu thì dùng câu dài. */
const short = (s: { descShort?: string; desc?: string }) => s.descShort ?? s.desc ?? '';

/** Khung icon của chiêu mốc nghề mới (CLASS-KIT-ICONS DQ-CK-01): chiêu MỚI (`kitOnly`) = khung cùng id; chiêu GIỮ dùng icon cũ theo trường `from`. */
/** Có khung icon riêng `icons_skills/<id chiêu>` (hỏi qua `has`) thì dùng trước; chưa có thì giữ luật cũ: chiêu theo vũ khí (counterpart) dùng chung hình với chiêu gốc. */
export const kitIconFrame = (sk: { id: string; kitOnly?: boolean; from?: string; counterpart?: string; art?: string }, has?: (frame: string) => boolean, lane?: string): string => {
  if (has?.(sk.id)) return sk.id;
  if (sk.art) return sk.art;
  // Chiêu phụ Trấn Phái (`tal_…`): nút có hình riêng `tp_…` (cây không có Lối); nút chỉ có emoji → icon tab Lối đang chọn (đường dẫn `.svg` dưới BASE_URL).
  if (sk.id.startsWith('tal_')) return lane ? `icons/talent/${lane}_loi.svg` : sk.id.replace('tal_', 'tp_');
  return sk.kitOnly === false && sk.from ? sk.from : (sk.counterpart ?? sk.id).replace('kit_alchemist_yduoc_', 'kit_alchemist_y_');
};


const LINE_COLOR: Record<string, string> = { kim: '#C9D3E6', tho: '#D9A45B', lua: '#FF7A3D', bang: '#5CC8FF', set: '#FFE04D', thucvat: '#7ED957', gio: '#B9F0E0', am: '#8E8BFF', doc: '#B6F03C', yduoc: '#FF4F9A', sinhvat: '#E8A43A' };
const KIND: Record<string, string> = {
  power_shot: '🏹 Bắn xa', bounce_shot: '🏹 Bắn nảy', slam: '💥 Vùng quanh mình', shield_slam: '💥 Vùng quanh mình', slow_zone: '🎯 Vùng', root_zone: '🎯 Vùng',
  rain: '🎯 Vùng', ice_wall: '🛡️ Tường', anchor_shield: '🛡️ Tường', shield: '🛡️ Khiên', dash: '💨 Lao',
};
const TIP: Record<string, string> = {
  power_shot: 'Nhắm kỹ rồi bắn, đừng để quái áp sát.', bounce_shot: 'Bắn vào chỗ quái đứng gần nhau.', slam: 'Chờ quái vây quanh rồi nện.', shield_slam: 'Che chắn xong nện mạnh quanh mình.',
  slow_zone: 'Đặt vùng chậm trên đường quái đi tới.', root_zone: 'Đặt bẫy trước mặt rồi lùi lại bắn.', rain: 'Đặt vào chỗ quái tụ lại.', ice_wall: 'Dựng tường để chặn quái và đạn.',
  anchor_shield: 'Cắm khiên trước mặt để bạn đứng sau.', shield: 'Bật khiên đúng lúc quái sắp đánh.', dash: 'Lao qua để thoát vây hoặc đẩy quái.',
};
const sec = (ms: number) => `${Math.round(ms / 100) / 10}`.replace('.', ',');
const pct = (m: number) => Math.round(m * 100);
const tiles = (px: number) => `${Math.round((px / 64) * 10) / 10}`.replace('.', ',');

/** Dòng chi tiết + kiểu + mẹo, dựng hoàn toàn từ `params` của chiêu; `atk` có thì số sát thương tính thật (Công × hệ số, làm tròn như sim). */
export function skillPopupLines(sk: Pick<SkillDef, 'behavior' | 'params'>, atk?: number): { kind?: string; lines: string[]; tip?: string } {
  const p = sk.params;
  const n = (k: string) => (typeof p[k] === 'number' ? (p[k] as number) : 0);
  const out: string[] = [];
  const dmg = (label: string, mul: number, extra = '') => out.push(`${label} ${pct(mul)}% Công${atk != null ? ` = ${Math.round(atk * mul)}` : ''}${extra}`);
  const b = sk.behavior;
  if (b === 'power_shot') {
    const c = Math.max(1, Math.round(n('count')));
    dmg('⚔️', n('damageMul'), c > 1 ? ` × ${c} mũi` : '');
    if (n('pierce') > 0) out.push(`➰ Xuyên ${n('pierce')} quái`);
    if (n('aoeMul') > 0) dmg('💥 Nổ vùng', n('aoeMul'), ` · ${tiles(n('aoeRadius'))} ô`);
  } else if (b === 'bounce_shot') {
    dmg('⚔️', n('damageMul'));
    out.push(`🔁 Nảy ${n('bounces')} lần, mỗi lần ${pct(n('bounceMul'))}%${atk != null ? ` = ${Math.round(atk * n('damageMul') * n('bounceMul'))}` : ''}`);
  } else if (b === 'slam' || b === 'shield_slam') {
    if (n('damageMul') > 0) dmg('⚔️', n('damageMul'), ` · ${tiles(n('radius'))} ô`);
    if (b === 'shield_slam' && n('durationMs') > 0) out.push(`🛡️ Chặn mọi đòn ${sec(n('durationMs'))} giây`);
  } else if (b === 'slow_zone') {
    if (n('damageMul') > 0) dmg('⚔️', n('damageMul'));
    const slow = 100 - pct(n('slowMul')); // vùng độc / hồi máu không làm chậm (slowMul 1): không ghi "Làm chậm 0%"
    out.push(`${slow > 0 ? `🐌 Làm chậm ${slow}% · ` : ''}${sec(n('durationMs'))} giây · ${tiles(n('radius'))} ô`);
  } else if (b === 'root_zone') {
    if (n('damageMul') > 0) dmg('⚔️', n('damageMul'));
    out.push(`🌿 Trói ${sec(n('rootMs'))} giây · bẫy ${sec(n('durationMs'))} giây`);
  } else if (b === 'rain') {
    dmg('⚔️', n('damageMul'), ` × ${n('waves')} đợt`);
    out.push(`🎯 Vùng ${tiles(n('radius'))} ô · cách ${sec(n('intervalMs'))} giây/đợt`);
  } else if (b === 'ice_wall' || b === 'anchor_shield') {
    if (n('damageMul') > 0) dmg('⚔️', n('damageMul'));
    out.push(`🧱 Tường ${tiles(n('widthTiles') * 64)} ô · ${sec(n('durationMs'))} giây`);
  } else if (b === 'dash') {
    if (n('damageMul') > 0) dmg('⚔️', n('damageMul'));
    out.push(`💨 Lao ${tiles(n('tiles') * 64)} ô · đẩy quái sang bên`);
  } else if (b === 'shield') {
    out.push(`🛡️ Chặn đòn phía trước ${sec(n('durationMs'))} giây (${Math.round(n('frontArcDeg'))}°)`);
    if (n('counterMul') > 0) dmg('⚔️ Phản đòn', n('counterMul'));
    if (n('healTeamPct') > 0) out.push(`🌿 Hồi cả đội ${pct(n('healTeamPct'))}% máu`);
  }
  if (n('stunMs') > 0) out.push(`😵 Choáng ${sec(n('stunMs'))} giây`);
  if (n('healPct') > 0) out.push(`🌿 Hồi ${pct(n('healPct'))}% máu khi trúng`);
  // K-744: `slow_zone` không chậm (Vạc Độc, Vùng Hồi, Màn Đêm) thì không khuyên "đặt vùng chậm": độc dùng mẹo vùng quái tụ, còn lại ẩn.
  const tip = b === 'slow_zone' && n('slowMul') >= 1 ? (n('poisonStacks') > 0 ? TIP['rain'] : undefined) : TIP[b];
  return { kind: KIND[b], lines: out, tip };
}

export function skillPopupInfo(sk: SkillDef, o: { frame?: string; manaLow?: boolean; cdLeftMs?: number; atk?: number; tier?: number; content?: Content } = {}): PopupInfo {
  const kit = sk as SkillDef & { line?: string; level?: number };
  const lineDef = kit.line && o.content ? o.content.classKit.classes.find((c) => c.id === sk.classId)?.lines.find((l) => l.id === kit.line) : undefined;
  const unlockLvl = kit.level ?? o.content?.progression.skillUnlocks.find((u) => u.unlock === sk.unlock)?.level;
  const d = skillPopupLines(sk, o.atk);
  return {
    id: sk.id,
    frame: o.frame ?? kitIconFrame(sk),
    name: sk.name.split(' ·')[0]!,
    desc: short(sk),
    color: CLASS_COLOR[sk.classId] ?? '#2de2ff',
    mana: sk.manaCost,
    cdSec: Math.round(sk.cooldownMs / 100) / 10,
    cdLeftSec: o.cdLeftMs && o.cdLeftMs > 0 ? Math.ceil(o.cdLeftMs / 100) / 10 : undefined,
    manaLow: o.manaLow,
    variant: !!sk.variantOf,
    lvl: unlockLvl,
    tier: o.tier,
    elem: lineDef ? { name: lineDef.name, color: LINE_COLOR[lineDef.id] ?? '#fff' } : undefined,
    kind: d.kind,
    lines: d.lines,
    tip: d.tip,
  };
}

/** Khung icon đòn thường của Sát Thủ trong atlas icons_skills (Heather): tên khung không theo `atk_<vũ khí>`. */
export const ATK_FRAME: Record<string, string> = { dagger: 'atk_twin_dagger', shuriken: 'atk_shadow_star', claw: 'atk_shadow_claw' };
const ALCH_ATK_FRAME: Record<string, string> = { flask: 'atk_potion_flask', bubbler: 'atk_bubble_blaster' };
/** Khung icon đòn thường theo vũ khí (Vạc Thuốc trùng tên `atk_cauldron`). */
export const atkFrame = (weapon: string) => ATK_FRAME[weapon] ?? ALCH_ATK_FRAME[weapon] ?? `atk_${weapon}`;

export function attackPopupInfo(content: Content, weapon: string, classId?: string): PopupInfo {
  const w = [...content.weaponTypes.values()].find((x) => x.id === weapon);
  return { id: `atk_${weapon}`, frame: atkFrame(weapon), name: w?.name ?? 'Đánh', desc: w ? short(w) : '', color: CLASS_COLOR[classId ?? ''] ?? '#ff9a3d' };
}

/** Chiêu còn khoá: cho bé thấy sẽ có gì (chiêu nhập môn / gói đầu của phím) + cấp mở. */
export function lockedPopupInfo(content: Content, key: SkillDef['key'], classId: string, fallbackLevel: number): PopupInfo | null {
  const P = content.progression.skillUnlocks;
  const rank = (s: SkillDef) => P.findIndex((u) => u.unlock === s.unlock);
  const sk = [...content.skills.values()].filter((s) => s.classId === classId && s.key === key && !s.variantOf).sort((a, b) => rank(a) - rank(b))[0];
  if (!sk) return null;
  const lvl = P[rank(sk)]?.level ?? fallbackLevel;
  return { ...skillPopupInfo(sk, { content }), color: LOCK_COLOR, lockLevel: lvl };
}

export interface SkillPopupImpl {
  show(info: PopupInfo, where: PopupPlace, o?: { hold?: boolean }): void;
  hide(): void;
  hideSoon(): void;
  /** Rời ô chiêu (chuột): ẩn sau một nhịp ngắn, trừ khi chuột kịp vào thẻ (để bấm 🔊). */
  hideGrace(): void;
}
let impl: SkillPopupImpl | null = null;
export const setSkillPopupImpl = (i: SkillPopupImpl) => void (impl = i);
export const showSkillPopup = (info: PopupInfo, where: PopupPlace, o?: { hold?: boolean }) => impl?.show(info, where, o);
export const hideSkillPopup = () => impl?.hide();
export const hideSkillPopupSoon = () => impl?.hideSoon();
export const hideSkillPopupGrace = () => impl?.hideGrace();
