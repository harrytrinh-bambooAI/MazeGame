// Balo búp bê giấy (DES-BAG-01 §2): hình nhân vật tĩnh + 12 ô trang bị (6 mỗi bên) nối dây tới bộ phận. Chỉ dùng ở điện thoại ngang.
// Toạ độ ô tính bằng công thức (không chép số cứng): gap = (khungCao − 8 − 6·S) / 5, y_i = 8 + i·(S + gap).
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import type { SlotId } from '@/content';
import { itemName } from '@/domain/items/items';
import { AtlasSprite } from './atlasSprite';
import { useStore } from './hooks';
import { Icon, itemIconFrame } from './icons';
import { Sparkle } from './forgeGame';
import { SetBenefits, SetChip } from './setBenefits';
import type { SetStatus } from '@/domain/items/equipment';
import './paperDoll.css';

/** Trái trên→dưới, phải trên→dưới; điểm neo (x, y) theo phân số hộp hình nhân vật. */
export const DOLL_LEFT: SlotId[] = ['helmet', 'armor', 'cloak', 'shield', 'pants', 'boots'];
export const DOLL_RIGHT: SlotId[] = ['necklace', 'gloves', 'weapon', 'ring', 'ring2', 'belt'];
const ANCHOR: Record<string, [number, number]> = {
  helmet: [0.5, 0.1], armor: [0.5, 0.4], shield: [0.22, 0.52], pants: [0.4, 0.76], boots: [0.38, 0.95],
  necklace: [0.5, 0.27], gloves: [0.8, 0.5], weapon: [0.86, 0.42], ring: [0.8, 0.56], ring2: [0.74, 0.64], belt: [0.55, 0.6], cloak: [0.28, 0.36],
};

export interface DollSlot { slot: SlotId; x: number; y: number; side: 'l' | 'r'; ax: number; ay: number }

/** Thuần: vị trí 10 ô trong khung W×H (ô cỡ S). */
export function dollLayout(W: number, H: number, S: number): { slots: DollSlot[]; box: number; boxX: number } {
  const gap = (H - 8 - 6 * S) / 5; // 6 ô mỗi cột (12 ô); khung thấp quá thì ô chạm nhau (gap âm nhỏ) chứ không nhỏ hơn 44 px
  const box = Math.max(60, Math.min(H - 40, W)); // D11: khung cao-hẹp (iPad 4:3) — búp bê không rộng hơn khung
  const boxX = (W - box) / 2;
  // B-266: khung thấp (< 6 ô + khe 2 px, vd 812×375, 640×360): mỗi bên xếp 2 cột × 3 hàng thay vì 1 cột × 6 để ô không chồng nhau.
  const m = Math.min(10, Math.floor((W - 4 * S - 10) / 2)); // lề: 10, hẹp hơn thì co (tối thiểu 2)
  const two = gap < 2 && m >= 2;
  const gap3 = (H - 8 - 3 * S) / 2;
  const mk = (list: SlotId[], side: 'l' | 'r'): DollSlot[] =>
    list.map((slot, i) => {
      const [fx, fy] = ANCHOR[slot]!;
      const col = two ? Math.floor(i / 3) : 0;
      const dx = col * (S + 4);
      return { slot, side, x: two ? (side === 'l' ? m + dx : W - m - S - dx) : side === 'l' ? 10 : W - 10 - S, y: two ? 4 + (i % 3) * (S + gap3) : 4 + i * (S + gap), ax: boxX + fx * box, ay: 12 + fy * box };
    });
  return { slots: [...mk(DOLL_LEFT, 'l'), ...mk(DOLL_RIGHT, 'r')], box, boxX };
}

export interface PaperDollProps {
  app: App;
  c: CharacterRecord;
  worn: ReadonlyMap<SlotId, Readonly<ItemRecord>>;
  shieldLocked: boolean;
  selItemId: string | null;
  filterSlot: SlotId | undefined;
  recSlots: ReadonlySet<SlotId>;
  stats: { hp: number; mana: number; atk: number; def: number; speed: number };
  /** Chiến lực (IN-12). */
  power: number;
  /** Chiến đấu của nghề mới (cờ classKit): chí mạng + giảm hồi chiêu; null = cờ tắt. */
  kit?: { critRate: number; cdr: number } | null;
  setPieces: string;
  /** IN-25: trạng thái các bộ đang mặc (lợi ích từng mốc). */
  setInfo?: SetStatus[];
  onWorn: (it: Readonly<ItemRecord>) => void;
  onEmpty: (slot: SlotId) => void;
}

const fmt = (n: number) => n.toLocaleString('vi-VN');

export function PaperDoll(p: PaperDollProps) {
  const { app, c } = p;
  const frameRef = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 300, h: 290 });
  const [setOpen, setSetOpen] = useState(false);
  const [bubble, setBubble] = useState(false);
  const rm = useStore(app.store, (st) => st.settings.reduceMotion);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const read = () => setDim({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => setBubble(false), 1500);
    return () => clearTimeout(t);
  }, [bubble]);
  // BUG-041-01: ≥ 932 (khung rộng ≥ 280) ô 56 theo DES-BAG-01 §2.1; màn nhỏ giữ 48 co lại (tối thiểu 44) cho vừa chiều cao.
  const wide = dim.w >= 280;
  const S = Math.max(44, Math.min(wide ? 56 : 48, Math.floor((dim.h - 8) / 6)));
  const { slots, box, boxX } = dollLayout(dim.w, dim.h, S);
  const cls = app.content.classes.get(c.classId);
  const color = cls?.color ?? '#2de2ff';
  const g = c.gender === 'female' ? 'f' : 'm';
  return (
    <section class="col doll-col">
      <div class={`doll-frame${rm ? ' rm' : ''}`} ref={frameRef} role="group" aria-label={`Trang bị của ${c.name}`} data-testid="bag-doll" style={{ '--cls': color } as never}>
        <span class="doll-glow" aria-hidden="true" />
        <span class="doll-floor" aria-hidden="true" style={{ left: `${boxX + box * 0.15}px`, width: `${box * 0.7}px`, top: `${12 + box * 0.94}px` }} />
        <span class="doll-hero" aria-hidden="true" style={{ left: `${boxX}px`, top: '12px' }}>
          <AtlasSprite group={`${c.classId}_${g}`} names={['idle_down']} size={box} loop={false} testid="doll-hero" />
        </span>
        {p.setPieces && (
          <button class="doll-set" data-nav data-testid="doll-set" aria-expanded={setOpen} aria-label="Lợi ích bộ trang bị" onClick={() => setSetOpen(!setOpen)}>
            {p.setInfo?.some((s) => s.tiers) ? p.setInfo.map((s) => <SetChip key={s.setId} app={app} s={s} dots />) : p.setPieces}
          </button>
        )}
        {p.setPieces && setOpen && p.setInfo && <div class="doll-set-pop" data-testid="doll-set-pop"><SetBenefits app={app} sets={p.setInfo} /></div>}
        <svg class="doll-wires" width={dim.w} height={dim.h} aria-hidden="true">
          {slots.map((s) => {
            const has = !!p.worn.get(s.slot);
            const ex = s.side === 'l' ? s.x + S : s.x;
            const ey = s.y + S / 2;
            const hx = s.side === 'l' ? ex + 12 : ex - 12;
            return (
              <g key={s.slot} class={has ? 'on' : ''}>
                <polyline points={`${ex},${ey} ${hx},${ey} ${s.ax},${s.ay}`} />
                <circle cx={s.ax} cy={s.ay} r="4" />
              </g>
            );
          })}
        </svg>
        {slots.map((s) => {
          const it = p.worn.get(s.slot);
          const locked = s.slot === 'shield' && p.shieldLocked;
          const def = app.content.slots.find((d) => d.id === s.slot)!;
          const rar = it ? app.content.rarityById.get(it.rarity)!.color : undefined;
          const chosen = (it && it.id === p.selItemId) || p.filterSlot === s.slot;
          const label = locked ? `${def.name}: khoá` : `${def.name}: ${it ? itemName(app.content, it) : 'trống'}`;
          return (
            <button
              key={s.slot}
              class={`doll-slot${it ? ' has' : ' empty'}${locked ? ' locked' : ''}${chosen ? ' chosen' : ''}${p.recSlots.has(s.slot) ? ' rec' : ''}`}
              style={{ left: `${s.x}px`, top: `${s.y}px`, width: `${S}px`, height: `${S}px`, ...(rar ? { '--rc': rar } : {}) } as never}
              data-nav
              data-testid={`doll-slot-${s.slot}`}
              aria-label={label}
              aria-pressed={chosen ? true : undefined}
              onClick={() => (locked ? setBubble(true) : it ? p.onWorn(it) : p.onEmpty(s.slot))}
            >
              {it ? (
                <Sparkle on={it.sparkle}>
                  <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={Math.round(S * 0.78)} />
                </Sparkle>
              ) : (
                <span class="doll-ghost"><Icon atlas="icons_items" frame={s.slot} size={Math.round(S * 0.6)} /></span>
              )}
              {!it && !locked && <i class="doll-plus" aria-hidden="true">+</i>}
              {locked && <i class="doll-lock" aria-hidden="true">🔒</i>}
              {it && <i class="doll-lv" aria-hidden="true">{it.level}</i>}
              {p.recSlots.has(s.slot) && <i class="doll-up" aria-hidden="true">▲</i>}
            </button>
          );
        })}
        {bubble && <span class="doll-bubble" role="status" aria-label="Cung hai tay: không dùng khiên được">🏹🚫🛡️</span>}
      </div>
      <ul class="doll-stats" aria-label="Chỉ số">
        <li class="doll-power" title="Chiến lực" data-testid="power"><span aria-hidden="true">⚡</span><b>{fmt(p.power)}</b></li>
        <li title="HP"><Icon atlas="icons_core" frame="heart" size={16} /><b>{fmt(p.stats.hp)}</b></li>
        <li title="Mana"><Icon atlas="icons_core" frame="mana" size={16} /><b>{fmt(p.stats.mana)}</b></li>
        <li><small>ATK</small><b>{fmt(p.stats.atk)}</b></li>
        <li><small>DEF</small><b>{fmt(p.stats.def)}</b></li>
        <li><small>SPD</small><b>{Math.round(p.stats.speed)}</b></li>
        {p.kit && p.kit.critRate > 0 && <li class="kit-x" title="Chí mạng" data-testid="kit-crit"><small>💥</small><b>{Math.round(p.kit.critRate * 100)}%</b></li>}
        {p.kit && p.kit.cdr > 0 && <li class="kit-x" title="Giảm hồi chiêu" data-testid="kit-cdr"><small>⏱</small><b>−{Math.round(p.kit.cdr * 100)}%</b></li>}
      </ul>
    </section>
  );
}
