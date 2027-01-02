// Thẻ thông tin người chơi (US-SOC-2, SOC-4): dựng gói `iCard` từ nhân vật của MÌNH, trả lời `iAsk` theo yêu cầu (pull), và kiểm gói nhận về (zero-trust).
// Chỉ có: tên (nếu không ẩn), nghề, giới, cấp, ⚡ Chiến lực, chỉ số, đồ đang mặc. KHÔNG có vàng, balo, cờ cốt truyện, pet, tên thật.
import type { Content } from '@/content';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { characterPower } from '@/domain/character/power';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import { checkItemWire, itemToWire } from '@/domain/trade/trade';
import { InfoCard, INFO_CARD_MAX_EQ, type AppMsg, type ItemWire } from '@/net/protocol';

/** Thứ tự 12 ô đồ trên thẻ: đủ mọi ô mặc được (không có pet). `ring` phải đứng trước `ring2` (xem `cardCells`). */
const CARD_SLOTS = ['weapon', 'shield', 'helmet', 'armor', 'pants', 'gloves', 'boots', 'belt', 'ring', 'ring2', 'necklace', 'cloak'] as const;
/** Tối thiểu 2 s giữa hai lần trả lời cho cùng một bạn (FC-SOC-2-9). */
export const INFO_ASK_GAP_MS = 2000;

/** Dựng thẻ từ nhân vật của chính mình (cùng công thức bảng nhân vật `charPanel`). `hideName` = công tắc 🙈. */
export function buildInfoCard(content: Content, char: CharacterRecord, items: ReadonlyMap<string, ItemRecord>, hideName: boolean): InfoCard {
  const kc = { ...char, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE };
  const stats = characterStats(content, kc, items);
  const st = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, Number.isFinite(v) ? v : 0]));
  const eq = CARD_SLOTS.flatMap((slot) => {
    const id = char.equipment[slot];
    const it = id ? items.get(id) : undefined;
    return it && it.state === 'OWNED' ? [itemToWire(it)] : [];
  }).slice(0, INFO_CARD_MAX_EQ);
  const card = {
    ...(hideName ? {} : { n: char.name.slice(0, 12) }),
    cls: char.classId,
    g: char.gender === 'female' ? 'f' : 'm',
    lv: Math.max(1, Math.min(999, char.level)),
    pw: characterPower(content, kc, items),
    st,
    eq,
  };
  return InfoCard.parse(card); // lỗi lập trình thì ném sớm ở máy gửi
}

/** Món trong gói xếp vào từng ô của thẻ. Nhẫn 2 dùng mẫu Nhẫn nên chiếc nhẫn thứ hai vào ô `ring2`. */
export function cardCells(content: Content, eq: readonly ItemWire[]): (ItemWire | undefined)[] {
  const by = new Map<string, ItemWire>();
  for (const w of eq) {
    const slot = content.itemTemplates.get(w.id)?.slot;
    if (slot) by.set(slot === 'ring' && by.has('ring') ? 'ring2' : slot, w);
  }
  return CARD_SLOTS.map((s) => by.get(s));
}

/** Máy nhận kiểm gói `iCard`: sai dạng hoặc có món sai khoản → null (UI hiện ❓, không ném lỗi, không ghi nội dung). */
export function acceptInfoCard(content: Content, d: unknown): InfoCard | null {
  const r = InfoCard.safeParse(d);
  if (!r.success) return null;
  return r.data.eq.every((w) => checkItemWire(content, w).ok) ? r.data : null;
}

/** Nghe `iAsk` và trả `iCard` riêng cho người hỏi; hỏi dồn (< 2 s) thì bỏ qua. Trả hàm hủy. `card()` = null (chưa có nhân vật) → không trả lời. */
export function serveInfoCards(
  s: { onApp(fn: (from: number, d: AppMsg) => void): () => void; sendApp(d: AppMsg, to?: number | '*' | 'all'): boolean },
  card: () => InfoCard | null,
  now: () => number = () => Date.now(),
): () => void {
  const last = new Map<number, number>();
  return s.onApp((from, d) => {
    if (d.k !== 'iAsk') return;
    const t = now();
    const prev = last.get(from);
    if (prev !== undefined && t - prev < INFO_ASK_GAP_MS) return;
    const c = card();
    if (!c) return;
    last.set(from, t);
    s.sendApp({ k: 'iCard', c }, from);
  });
}
